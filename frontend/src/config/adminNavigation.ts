import {
  AlertOctagon,
  Armchair,
  BarChart3,
  Bell,
  Bus,
  CalendarClock,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  Map,
  MapPin,
  Radar,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import type { PortalNavigationConfig } from '../types/navigation';

export const adminNavigation: PortalNavigationConfig = {
  role: 'admin',
  portalTitle: 'Transport Admin Portal',
  sections: [
    {
      category: 'Overview',
      items: [
        { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, end: true },
      ],
    },
    {
      category: 'User Management',
      items: [
        { label: 'All Users', to: '/admin/users', icon: Users },
        { label: 'Students & Faculty', to: '/admin/passengers', icon: GraduationCap },
        { label: 'Drivers', to: '/admin/drivers', icon: UserCheck },
        { label: 'Bus Incharges', to: '/admin/incharges', icon: ShieldCheck },
      ],
    },
    {
      category: 'Transportation Management',
      items: [
        { label: 'Fleet Management', to: '/admin/fleet', icon: Bus },
        { label: 'Routes & Stops', to: '/admin/routes', icon: Map },
        { label: 'Trip Scheduling', to: '/admin/trip-scheduling', icon: CalendarClock },
      ],
    },
    {
      category: 'Live Monitoring',
      items: [
        { label: 'Live Fleet Tracking', to: '/admin/live-tracking', icon: MapPin },
        { label: 'Dual GPS Verification', to: '/admin/gps-verification', icon: Radar },
      ],
    },
    {
      category: 'Passenger Management',
      items: [
        { label: 'Attendance Management', to: '/admin/attendance', icon: ClipboardCheck },
        { label: 'Seat Occupancy', to: '/admin/seat-occupancy', icon: Armchair },
      ],
    },
    {
      category: 'Safety & Maintenance',
      items: [
        { label: 'Vehicle Maintenance', to: '/admin/maintenance', icon: Wrench },
        { label: 'Incidents & Emergency', to: '/admin/incidents', icon: AlertOctagon },
        { label: 'Intelligent Recovery', to: '/admin/recovery', icon: Sparkles },
      ],
    },
    {
      category: 'Administration',
      items: [
        { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
        { label: 'AI Fleet Intelligence', to: '/admin/intelligence', icon: Sparkles },
        { label: 'Notifications', to: '/admin/notifications', icon: Bell },
        { label: 'System Settings', to: '/admin/settings', icon: Settings },
      ],
    },
  ],
};
