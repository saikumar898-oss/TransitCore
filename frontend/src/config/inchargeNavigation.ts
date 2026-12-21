import {
  AlertTriangle,
  Armchair,
  Bell,
  Bus,
  ClipboardList,
  LayoutDashboard,
  MapPin,
  QrCode,
  RefreshCw,
  Route,
  UserCog,
  Users,
} from 'lucide-react';
import type { PortalNavigationConfig } from '../types/navigation';

export const inchargeNavigation: PortalNavigationConfig = {
  role: 'incharge',
  portalTitle: 'Bus Incharge Portal',
  sections: [
    {
      category: 'Overview',
      items: [
        { label: 'Dashboard', to: '/incharge/dashboard', icon: LayoutDashboard, end: true },
      ],
    },
    {
      category: 'Trip Management',
      items: [
        { label: 'Assigned Bus', to: '/incharge/assigned-bus', icon: Bus },
        { label: 'Trip Management', to: '/incharge/trips', icon: Route },
        { label: 'Live Tracking & GPS', to: '/incharge/live-tracking', icon: MapPin },
      ],
    },
    {
      category: 'Passenger Management',
      items: [
        { label: 'Passenger List', to: '/incharge/passengers', icon: Users },
        { label: 'QR Attendance', to: '/incharge/qr-attendance', icon: QrCode },
        { label: 'Attendance Records', to: '/incharge/attendance', icon: ClipboardList },
        { label: 'Seat Occupancy', to: '/incharge/seat-occupancy', icon: Armchair },
      ],
    },
    {
      category: 'Safety & Sync',
      items: [
        { label: 'Incident & Delay Reporting', to: '/incharge/incidents', icon: AlertTriangle },
        { label: 'Offline Sync', to: '/incharge/offline-sync', icon: RefreshCw },
      ],
    },
    {
      category: 'Account',
      items: [
        { label: 'Notifications', to: '/incharge/notifications', icon: Bell },
        { label: 'My Profile & Settings', to: '/incharge/profile-settings', icon: UserCog },
      ],
    },
  ],
};
