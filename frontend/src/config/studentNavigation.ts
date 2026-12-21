import {
  Bell,
  Bus,
  CalendarCheck,
  LayoutDashboard,
  Map,
  MapPin,
  MessageSquareWarning,
  QrCode,
  Settings,
  User,
} from 'lucide-react';
import type { PortalNavigationConfig } from '../types/navigation';

export const studentNavigation: PortalNavigationConfig = {
  role: 'student',
  portalTitle: 'Student Portal',
  sections: [
    {
      category: 'Overview',
      items: [
        { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard, end: true },
      ],
    },
    {
      category: 'Transportation',
      items: [
        { label: 'My Bus', to: '/student/my-bus', icon: Bus },
        { label: 'Live Tracking', to: '/student/live-tracking', icon: MapPin },
        { label: 'Routes & Schedule', to: '/student/routes-schedule', icon: Map },
      ],
    },
    {
      category: 'Attendance',
      items: [
        { label: 'My Attendance', to: '/student/attendance', icon: CalendarCheck },
        { label: 'My QR Code', to: '/student/qr-code', icon: QrCode },
      ],
    },
    {
      category: 'Communication',
      items: [
        { label: 'Notifications', to: '/student/notifications', icon: Bell },
        { label: 'Feedback & Complaints', to: '/student/feedback', icon: MessageSquareWarning },
      ],
    },
    {
      category: 'Account',
      items: [
        { label: 'My Profile', to: '/student/profile', icon: User },
        { label: 'Settings', to: '/student/settings', icon: Settings },
      ],
    },
  ],
};
