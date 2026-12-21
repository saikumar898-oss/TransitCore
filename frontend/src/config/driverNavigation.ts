import {
  Bell,
  Bus,
  ClipboardCheck,
  LayoutDashboard,
  Map,
  Navigation,
  Route,
  Settings,
  User,
  Wrench,
} from 'lucide-react';
import type { PortalNavigationConfig } from '../types/navigation';

export const driverNavigation: PortalNavigationConfig = {
  role: 'driver',
  portalTitle: 'Driver Portal',
  sections: [
    {
      category: 'Overview',
      items: [
        { label: 'Dashboard', to: '/driver/dashboard', icon: LayoutDashboard, end: true },
      ],
    },
    {
      category: 'Trip Management',
      items: [
        { label: 'Assigned Vehicle', to: '/driver/assigned-vehicle', icon: Bus },
        { label: 'Routes & Schedule', to: '/driver/routes-schedule', icon: Map },
        { label: 'Trip Management', to: '/driver/trips', icon: Route },
        { label: 'GPS Sharing', to: '/driver/gps-sharing', icon: Navigation },
      ],
    },
    {
      category: 'Vehicle Management',
      items: [
        { label: 'Vehicle Inspection', to: '/driver/vehicle-inspection', icon: ClipboardCheck },
        { label: 'Maintenance & Breakdown', to: '/driver/maintenance', icon: Wrench },
      ],
    },
    {
      category: 'Account',
      items: [
        { label: 'Notifications', to: '/driver/notifications', icon: Bell },
        { label: 'My Profile', to: '/driver/profile', icon: User },
        { label: 'Settings', to: '/driver/settings', icon: Settings },
      ],
    },
  ],
};
