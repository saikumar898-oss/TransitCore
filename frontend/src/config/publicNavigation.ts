export interface PublicNavItem {
  label: string;
  to: string;
  end?: boolean;
}

export const PUBLIC_NAV_ITEMS: PublicNavItem[] = [
  { label: 'Home', to: '/', end: true },
  { label: 'About', to: '/about' },
  { label: 'Features', to: '/features' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Contact', to: '/contact' },
];

export const LOGIN_PORTAL_ROUTE = '/login';
