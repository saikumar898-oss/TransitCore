import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Wifi, WifiOff } from 'lucide-react';
import { IconButton } from '../ui';
import { NotificationDropdown } from './NotificationDropdown';
import { ProfileDropdown } from './ProfileDropdown';
import { useAuth } from '../../context/AuthContext';
import { useDemoState } from '../../context/DemoStateContext';
import type { PortalNavigationConfig } from '../../types/navigation';

export interface TopHeaderProps {
  navigation: PortalNavigationConfig;
  activeTitle: string;
  onOpenMobile: () => void;
}

const NOTIFICATIONS_ROUTE: Record<string, string> = {
  student: '/student/notifications',
  driver: '/driver/notifications',
  incharge: '/incharge/notifications',
  admin: '/admin/notifications',
};

const ACCOUNT_ROUTES_BY_ROLE: Record<string, { profileTo: string; settingsTo: string }> = {
  student: { profileTo: '/student/profile', settingsTo: '/student/settings' },
  driver: { profileTo: '/driver/profile', settingsTo: '/driver/settings' },
  incharge: { profileTo: '/incharge/profile-settings', settingsTo: '/incharge/profile-settings' },
  admin: { profileTo: '/admin/settings', settingsTo: '/admin/settings' },
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  navigation,
  activeTitle,
  onOpenMobile,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { notifications, markNotificationRead } = useDemoState();

  const [openPanel, setOpenPanel] = useState<'notifications' | 'profile' | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const headerRef = useRef<HTMLDivElement>(null);

  const roleNotifications = useMemo(
    () => notifications.filter((n) => n.targetRoles.includes(navigation.role)),
    [notifications, navigation.role]
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const accountRoutes = ACCOUNT_ROUTES_BY_ROLE[navigation.role];
  const displayName = user?.displayName ?? navigation.portalTitle;
  const institutionalId = user?.institutionalId ?? '';

  useEffect(() => {
    setOpenPanel(null);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenPanel(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenPanel(null);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLogout = async () => {
    setOpenPanel(null);
    await signOut();
    navigate('/login');
  };

  const handleAccountNavigate = (target: 'profile' | 'settings') => {
    setOpenPanel(null);
    navigate(target === 'profile' ? accountRoutes.profileTo : accountRoutes.settingsTo);
  };

  return (
    <header className="tc-topbar">
      <div className="tc-topbar__left">
        <IconButton
          className="tc-topbar__mobile-btn"
          variant="secondary"
          size="sm"
          label="Open navigation menu"
          aria-controls="portal-sidebar"
          icon={<Menu size={18} />}
          onClick={onOpenMobile}
        />
        <h1 className="tc-topbar__title">{activeTitle}</h1>
      </div>

      <div className="tc-topbar__right" ref={headerRef}>
        <span
          className={`tc-conn-status ${isOnline ? 'tc-conn-status--online' : 'tc-conn-status--offline'}`}
          role="status"
          aria-live="polite"
          title={isOnline ? 'Browser network connection is online' : 'Browser network connection is offline'}
        >
          {isOnline ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
          <span className="tc-conn-status__label">{isOnline ? 'Online' : 'Offline'}</span>
        </span>

        <NotificationDropdown
          notifications={roleNotifications}
          unreadCount={unreadCount}
          open={openPanel === 'notifications'}
          onToggle={() =>
            setOpenPanel((prev) => (prev === 'notifications' ? null : 'notifications'))
          }
          onClose={() => setOpenPanel(null)}
          onMarkRead={markNotificationRead}
          notificationsTo={NOTIFICATIONS_ROUTE[navigation.role] ?? '/'}
        />

        <ProfileDropdown
          displayName={displayName}
          institutionalId={institutionalId}
          role={navigation.role}
          open={openPanel === 'profile'}
          onToggle={() =>
            setOpenPanel((prev) => (prev === 'profile' ? null : 'profile'))
          }
          onNavigate={handleAccountNavigate}
          onLogout={handleLogout}
        />
      </div>
    </header>
  );
};
