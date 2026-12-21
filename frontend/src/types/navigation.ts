import type { LucideIcon } from 'lucide-react';
import type { UserRole } from './auth';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
}

export interface NavSection {
  category: string;
  items: NavItem[];
}

export interface PortalNavigationConfig {
  role: UserRole;
  portalTitle: string;
  sections: NavSection[];
}
