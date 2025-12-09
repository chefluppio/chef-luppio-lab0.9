import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Modal } from './components/Modal';
import { Input } from './components/Input';
import { Button } from './components/Button';
import { LandingPage } from './views/LandingPage';
import { DashboardPage } from './views/DashboardPage';
import { MyRecipesPage } from './views/MyRecipesPage';
import { ViewState, Recipe } from './types';
import { auth } from './firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { Users, Clock, Utensils, ChefHat, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('landing');
  
  // --- RECIPE MODAL STATE ---
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isRecipeModalOpen, setIsRecipeModalOpen] = useState(false);
  
  // Auth State
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [authError, setAuthError] = useState('');

  // Monitor Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // --- Navigation Helpers ---
  const handleNavigate = (view: ViewState) => {
    setCurrentView(view);
    window.scrollTo(0, 0);
  };

  // --- Centralized Logic for Opening Recipe Modal ---
  const handleRecipeClick = (recipe: Recipe) => {
    // 1. Set Data
    setSelectedRecipe(recipe);
    // 2. Open Modal explicitly
    setIsRecipeModalOpen(true);
  };

  const closeRecipeModal = () => {
    setIsRecipeModalOpen(false);
    // Optional: clear data after animation to avoid flicker
    setTimeout(() => setSelectedRecipe(null), 300);
  };

  // --- Auth Handlers (Real Firebase) ---
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('loginEmail') as HTMLInputElement).value;
    const password = (form.elements.namedItem('loginPassword') as HTMLInputElement).value;

    try {
      await signInWithEmailAndPassword(auth, email, password);
      setIsLoginOpen(false);
      if (currentView === 'landing') handleNavigate('dashboard');
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/invalid-credential') {
        setAuthError('Email o password non validi.');
      } else {
        setAuthError('Errore durante il login. Riprova.');
      }
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const form = e.target as HTMLFormElement;
    const email = (form.elements.namedItem('registerEmail') as HTMLInputElement).value;
    const pass = (form.elements.namedItem('registerPassword') as HTMLInputElement).value;
    const confirm = (form.elements.namedItem('registerConfirmPassword') as HTMLInputElement).value;

    if (pass !== confirm) {
      setAuthError("Le password non coincidono!");
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, pass);
      setIsRegisterOpen(false);
      handleNavigate('dashboard');
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/email-already-in-use') {
        setAuthError('Email già registrata.');
      } else if (error.code === 'auth/weak-password') {
        setAuthError('La password deve essere di almeno 6 caratteri.');
      } else {
        setAuthError('Errore durante la registrazione.');
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      handleNavigate('landing');
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  // --- Modal Openers ---
  const openLogin = () => {
    setAuthError('');
    setIsRegisterOpen(false);
    setIsLoginOpen(true);
  };

  const openRegister = () => {
    setAuthError('');
    setIsLoginOpen(false);
    setIsRegisterOpen(true);
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 text-emerald-600">Caricamento Lab...</div>;

  return (
    <div className="flex flex-col min-h-screen font-sans">
      <Navbar 
        currentView={currentView}
        onNavigate={handleNavigate}
        onLoginClick={openLogin}
        onRegisterClick={openRegister}
        onLogoutClick={handleLogout}
        user={user}
      />

      <main className="flex-grow">
        {currentView === 'landing' && (
          <LandingPage 
            onRegister={openRegister} 
            onLogin={openLogin} 
            onRecipeClick={handleRecipeClick}
          />
        )}
        {currentView === 'dashboard' && (
          <DashboardPage onRecipeClick={handleRecipeClick} />
        )}
        {currentView === 'my-recipes' && (
          <MyRecipesPage 
            onRecipeClick={handleRecipeClick} 
            user={user} 
            onLoginRequest={openLogin}
          />
        )}
      </main>

      <Footer />

      {/* --- MAIN RECIPE DETAILS MODAL --- */}
      <Modal 
        isOpen={isRecipeModalOpen} 
        onClose={closeRecipeModal} 
        title={selectedRecipe?.title || "Dettaglio Ricetta"}
      >
        {selectedRecipe ? (
          <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
            
            {/* Header Image & Tags */}
            <div className="relative h-48 rounded-xl overflow-hidden shrink-0">
               <img 
                 src={selectedRecipe.imageUrl || "https://picsum.photos/600/400"} 
                 alt={selectedRecipe.title} 
                 className="w-full h-full object-cover"
               />
               <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
                  <div className="flex gap-2">
                    {selectedRecipe.tags.map((tag, i) => (
                      <span key={i} className="text-xs font-bold bg-white/20 backdrop-blur text-white px-2 py-0.5 rounded">{tag}</span>
                    ))}
                  </div>
               </div>
            </div>

            {/* Meta Data */}
            <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-4">
              <div className="flex items-center gap-1.5 text-gray-700">
                <Users size={16} className="text-blue-500"/>
                <span className="font-semibold">{selectedRecipe.servings || 2} Pax</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-700">
                <Clock size={16} className="text-emerald-500"/>
                <span className="font-semibold">{selectedRecipe.prepTime || '30m'}</span>
              </div>
            </div>

            {/* Ingredients */}
            <div>
              <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
                <Utensils size={18} className="text-emerald-600"/> Ingredienti
              </h4>
              <ul className="space-y-2 text-sm text-gray-700">
                {selectedRecipe.ingredients && selectedRecipe.ingredients.length > 0 ? (
                  selectedRecipe.ingredients.map((ing, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 size={14} className="mt-0.5 text-emerald-400 shrink-0"/>
                      {ing}
                    </li>
                  ))
                ) : (
                  <li className="italic text-gray-400">Nessun ingrediente specificato</li>
                )}
              </ul>
            </div>

            {/* Steps */}
            <div>
              <h4 className="font-bold text-gray-900 flex items-center gap-2 mb-3">
                <ChefHat size={18} className="text-emerald-600"/> Procedimento
              </h4>
              <div className="space-y-4 text-sm text-gray-700">
                {selectedRecipe.steps && selectedRecipe.steps.length > 0 ? (
                  selectedRecipe.steps.map((step, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="font-bold text-emerald-600 shrink-0">{i + 1}.</span>
                      <p>{step}</p>
                    </div>
                  ))
                ) : (
                   <p className="italic text-gray-400">Nessun procedimento specificato</p>
                )}
              </div>
            </div>
            
            {/* Notes */}
            {selectedRecipe.serviceNotes && (
              <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-100 text-sm">
                <h5 className="font-bold text-yellow-800 flex items-center gap-1 mb-1">
                  <Info size={14}/> Note Chef
                </h5>
                <p className="text-yellow-900">{selectedRecipe.serviceNotes}</p>
              </div>
            )}

            <div className="pt-2">
              <Button fullWidth onClick={closeRecipeModal}>Chiudi</Button>
            </div>
          </div>
        ) : (
          /* FALLBACK UI IF RECIPE IS NULL BUT MODAL IS OPEN */
          <div className="py-8 text-center space-y-4">
             <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto">
                <AlertTriangle size={24} />
             </div>
             <div>
               <h4 className="font-bold text-gray-900">Ricetta non disponibile</h4>
               <p className="text-sm text-gray-500 mt-1">Impossibile caricare i dettagli richiesti.</p>
             </div>
             <Button variant="outline" onClick={closeRecipeModal}>Chiudi</Button>
          </div>
        )}
      </Modal>

      {/* Login Modal */}
      <Modal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} title="Accedi al Cloud Backup">
        <form id="loginForm" onSubmit={handleLoginSubmit} className="space-y-4">
          <Input id="loginEmail" label="Email" type="email" placeholder="nome@esempio.com" required />
          <Input id="loginPassword" label="Password" type="password" placeholder="••••••••" required />
          
          {authError && <p className="text-sm text-red-600 font-medium bg-red-50 p-2 rounded">{authError}</p>}
          
          <div className="pt-2">
            <Button type="submit" fullWidth>Accedi</Button>
          </div>
          <p className="text-center text-sm text-gray-500">
            Non hai un account? <button type="button" onClick={openRegister} className="text-emerald-600 hover:underline">Registrati</button>
          </p>
        </form>
      </Modal>

      {/* Register Modal */}
      <Modal isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} title="Crea Account Cloud">
        <form id="registerForm" onSubmit={handleRegisterSubmit} className="space-y-4">
          <Input id="registerName" label="Nome (Opzionale)" type="text" placeholder="Mario Rossi" />
          <Input id="registerEmail" label="Email" type="email" placeholder="nome@esempio.com" required />
          <Input id="registerPassword" label="Password" type="password" placeholder="••••••••" required />
          <Input id="registerConfirmPassword" label="Conferma Password" type="password" placeholder="••••••••" required />
          
          {authError && <p className="text-sm text-red-600 font-medium bg-red-50 p-2 rounded">{authError}</p>}

          <div className="pt-2">
            <Button type="submit" fullWidth>Registrati per il Backup</Button>
          </div>
          <p className="text-center text-sm text-gray-500">
            Hai già un account? <button type="button" onClick={openLogin} className="text-emerald-600 hover:underline">Accedi</button>
          </p>
        </form>
      </Modal>
    </div>
  );
}