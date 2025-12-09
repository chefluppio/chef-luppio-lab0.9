export interface Recipe {
  id: string;
  userId?: string; // Security field: Owner ID
  title: string;
  description: string;
  tags: string[];
  imageUrl?: string;
  // New detailed fields
  prepTime?: string;
  cookTime?: string;
  difficulty?: string;
  servings?: number;
  ingredients?: string[];
  steps?: string[];
  // Chef Professional Fields
  category?: string; // Antipasto, Primo, Secondo, etc.
  season?: string; // Estate, Inverno, etc.
  serviceNotes?: string; // Note per l'impiattamento o servizio
}

export interface MockFile {
  id: string;
  name: string;
  date: string;
  size: string;
  type: 'pdf' | 'doc' | 'img';
  content?: string; // Text content preview
  imageUrl?: string; // Image URL for preview
}

export type ViewState = 'landing' | 'dashboard' | 'recipe-detail' | 'my-recipes';

export interface User {
  name: string;
  email: string;
}