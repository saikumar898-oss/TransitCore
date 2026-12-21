import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BusFront,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import { Avatar, IconButton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useDemoState } from '../context/DemoStateContext';
import type { UserRole } from '../types/auth';
import type { PortalNavigationConfig } from '../types/navigation';
import { cn } from '../utils/cn';
import { readStorageItem, writeStorageItem } from '../utils/storage';

export interface PortalLayoutProps {
  navigation: PortalNavigationConfig;
}

const ACCOUNT_ROUTES_BY_ROLE: Record<UserRole, { profileTo: string; settingsTo: string }> = {
  student: { profileTo: '/student/profile', settingsTo: '/student/settings' },
  driver: { profileTo: '/driver/profile', settingsTo: '/driver/settings' },
  incharge: { profileTo: '/incharge/profile-settings', settingsTo: '/incharge/profile-settings' },
  admin: { profileTo: '/admin/settings', settingsTo: '/admin/settings' },
};

const EXTRA_PAGE_TITLES: Record<string, string> = {
  '/student/profile': 'My Profile',
  '/student/settings': 'Settings',
  '/driver/profile': 'My Profile',
  '/driver/settings': 'Settings',
  '/incharge/profile-settings': 'My Profile & Settings',
};

const SIDEBAR_STORAGE_KEY = 'transitcore_sidebar_collapsed';

function readInitialSidebarCollapsed(): boolean {
  const saved = readStorageItem(SIDEBAR_STORAGE_KEY);
  return saved === 'true';
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({ navigation }) => {
  const [collapsed, setCollapsed] = useState<boolean>(readInitialSidebarCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, isDevPreview, signOut } = useAuth();
  const { notifications, markNotificationRead } = useDemoState();

  const topbarDropdownRef = useRef<HTMLDivElement>(null);

  const roleNotifications = useMemo(
    () => notifications.filter((n) => n.targetRoles.includes(navigation.role)),
    [notifications, navigation.role]
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const activeTitle = useMemo(() => {
    if (EXTRA_PAGE_TITLES[location.pathname]) {
      return EXTRA_PAGE_TITLES[location.pathname];
    }
    for (const section of navigation.sections) {
      const match = section.items.find((item) =>
        item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
      );
      if (match) return match.label;
    }
    return navigation.portalTitle;
  }, [navigation, location.pathname]);

  const accountRoutes = ACCOUNT_ROUTES_BY_ROLE[navigation.role];
  const displayName = user?.displayName ?? navigation.portalTitle;
  const institutionalId = user?.institutionalId ?? '';

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        topbarDropdownRef.current &&
        !topbarDropdownRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const handleAccountNavigate = (to: string) => {
    setProfileOpen(false);
    navigate(to);
  };

  return (
    <div className="tc-portal-shell" data-portal-role={navigation.role}>
      {mobileOpen && (
        <div
          className="tc-mobile-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Floating Sidebar */}
      <aside
        aria-label={`${navigation.portalTitle} navigation`}
        className={cn(
          'tc-sidebar',
          collapsed && 'tc-sidebar--collapsed',
          mobileOpen && 'tc-sidebar--mobile-open'
        )}
      >
        <div className="tc-sidebar__brand">
          <div className="tc-sidebar__logo-group">
            <span className="tc-sidebar__logo-mark" aria-hidden="true">
              <BusFront size={18} />
            </span>
            {!collapsed && <span className="tc-sidebar__brand-name">TransitCore</span>}
          </div>

          {mobileOpen && (
            <IconButton
              className="tc-topbar__mobile-btn"
              label="Close navigation"
              size="sm"
              variant="ghost"
              icon={<X size={18} />}
              onClick={() => setMobileOpen(false)}
            />
          )}
        </div>

        <button
          type="button"
          className="tc-sidebar__boundary-toggle"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() =>
            setCollapsed((prev) => {
              const next = !prev;
              writeStorageItem(SIDEBAR_STORAGE_KEY, String(next));
              return next;
            })
          }
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>

        <nav className="tc-sidebar__scroll" aria-label="Portal pages">
          {navigation.sections.map((section, sectionIdx) => (
            <React.Fragment key={section.category}>
              {sectionIdx > 0 && navigation.sections.length > 3 && (
                <hr className="tc-sidebar__sep" aria-hidden="true" />
              )}
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      cn('tc-sidebar__item', isActive && 'tc-sidebar__item--active')
                    }
                  >
                    <Icon size={18} strokeWidth={1.85} style={{ flexShrink: 0 }} aria-hidden="true" />
                    {!collapsed && <span>{item.label}</span>}
                  </NavLink>
                );
              })}
            </React.Fragment>
          ))}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className={cn('tc-portal-main', collapsed && 'tc-portal-main--collapsed')}>
        <header className="tc-topbar">
          <div className="tc-topbar__left">
            <IconButton
              className="tc-topbar__mobile-btn"
              variant="secondary"
              size="sm"
              label="Open navigation menu"
              icon={<Menu size={18} />}
              onClick={() => setMobileOpen(true)}
            />
            <h1 className="tc-topbar__title">{activeTitle}</h1>
          </div>

          <div className="tc-topbar__right" ref={topbarDropdownRef}>
            {import.meta.env.DEV && isDevPreview && (
              <span className="tc-dev-pill">Dev Preview</span>
            )}

            <div style={{ position: 'relative' }}>
              <IconButton
                variant="ghost"
                size="sm"
                label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                icon={<Bell size={18} />}
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
              />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    top: '4px',
                    right: '4px',
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-status-danger)',
                  }}
                />
              )}

              {notifOpen && (
                <div className="tc-dropdown-panel" role="region" aria-label="Notifications">
                  <div
                    style={{
                      padding: '10px 14px',
                      borderBottom: '1px solid var(--color-border-default)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '13.5px' }}>Notifications</span>
                    <span className="tc-supporting-text">{unreadCount} unread</span>
                  </div>
                  <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {roleNotifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => markNotificationRead(item.id)}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '10px 14px',
                          border: 0,
                          borderBottom: '1px solid var(--color-border-subtle)',
                          backgroundColor: item.read ? 'var(--color-white)' : 'var(--color-soft-blue)',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--color-text-primary)' }}>
                          {item.title}
                        </div>
                        <div className="tc-supporting-text" style={{ marginTop: '2px' }}>
                          {item.message}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                          {item.timestamp}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Single Top-Right Account Dropdown */}
            <button
              type="button"
              aria-expanded={profileOpen}
              aria-label="Account menu"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 10px 4px 4px',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border-default)',
                backgroundColor: 'var(--color-white)',
                cursor: 'pointer',
              }}
            >
              <Avatar name={displayName} size="sm" />
              <span
                style={{
                  fontSize: '13.5px',
                  fontWeight: 500,
                  color: 'var(--color-text-primary)',
                  maxWidth: '140px',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {displayName}
              </span>
              <ChevronDown size={14} color="var(--color-text-secondary)" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div className="tc-dropdown-panel" style={{ width: '236px', padding: '6px' }} role="menu" aria-label="Account options">
                <div
                  style={{
                    padding: '10px 10px',
                    borderBottom: '1px solid var(--color-border-subtle)',
                    marginBottom: '4px',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13.5px', color: 'var(--color-text-primary)' }}>
                    {displayName}
                  </div>
                  {institutionalId && (
                    <div className="tc-supporting-text" style={{ fontSize: '12px', marginTop: '2px' }}>
                      {institutionalId}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  role="menuitem"
                  className="tc-account-menu-item"
                  onClick={() => handleAccountNavigate(accountRoutes.profileTo)}
                >
                  <User size={15} aria-hidden="true" />
                  <span>My Profile</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="tc-account-menu-item"
                  onClick={() => handleAccountNavigate(accountRoutes.settingsTo)}
                >
                  <Settings size={15} aria-hidden="true" />
                  <span>Settings</span>
                </button>
                <hr className="tc-sidebar__sep" aria-hidden="true" />
                <button
                  type="button"
                  role="menuitem"
                  className="tc-account-menu-item tc-account-menu-item--danger"
                  onClick={handleLogout}
                >
                  <LogOut size={15} aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="tc-portal-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
