export interface PublicSectionItem {
  id: 'home' | 'about' | 'features' | 'how-it-works' | 'contact';
  label: string;
}

export const PUBLIC_NAV_ITEMS: PublicSectionItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'contact', label: 'Contact' },
];

export const LOGIN_PORTAL_ROUTE = '/login';
