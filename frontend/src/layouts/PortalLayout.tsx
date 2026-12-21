import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BusFront,
  ChevronDown,
  ChevronUp,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  X,
} from 'lucide-react';
import { Avatar, IconButton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useDemoState } from '../context/DemoStateContext';
import type { UserRole } from '../types/auth';
import type { PortalNavigationConfig } from '../types/navigation';
import { cn } from '../utils/cn';

export interface PortalLayoutProps {
  navigation: PortalNavigationConfig;
}

const PROFILE_ROUTE_BY_ROLE: Record<UserRole, { label: string; to: string }> = {
  student: { label: 'My Profile', to: '/student/profile' },
  driver: { label: 'My Profile', to: '/driver/profile' },
  incharge: { label: 'My Profile & Settings', to: '/incharge/profile-settings' },
  admin: { label: 'System Settings', to: '/admin/settings' },
};

export const PortalLayout: React.FC<PortalLayoutProps> = ({ navigation }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [topbarProfileOpen, setTopbarProfileOpen] = useState(false);
  const [sidebarAccountOpen, setSidebarAccountOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, isDevPreview, signOut } = useAuth();
  const { notifications, markNotificationRead } = useDemoState();

  const topbarDropdownRef = useRef<HTMLDivElement>(null);
  const sidebarAccountRef = useRef<HTMLDivElement>(null);

  const roleNotifications = useMemo(
    () => notifications.filter((n) => n.targetRoles.includes(navigation.role)),
    [notifications, navigation.role]
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const activeTitle = useMemo(() => {
    for (const section of navigation.sections) {
      const match = section.items.find((item) =>
        item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
      );
      if (match) return match.label;
    }
    return navigation.portalTitle;
  }, [navigation, location.pathname]);

  const profileTarget = PROFILE_ROUTE_BY_ROLE[navigation.role];
  const displayName = user?.displayName ?? navigation.portalTitle;

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setTopbarProfileOpen(false);
    setSidebarAccountOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (topbarDropdownRef.current && !topbarDropdownRef.current.contains(target)) {
        setNotifOpen(false);
        setTopbarProfileOpen(false);
      }
      if (sidebarAccountRef.current && !sidebarAccountRef.current.contains(target)) {
        setSidebarAccountOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setTopbarProfileOpen(false);
        setSidebarAccountOpen(false);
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

  const handleProfileNavigate = () => {
    setSidebarAccountOpen(false);
    setTopbarProfileOpen(false);
    navigate(profileTarget.to);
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

      <aside
        aria-label={`${navigation.portalTitle} navigation`}
        className={cn(
          'tc-sidebar',
          collapsed && 'tc-sidebar--collapsed',
          mobileOpen && 'tc-sidebar--mobile-open'
        )}
      >
        {/* Sidebar Header & Collapse Toggle */}
        <div className="tc-sidebar__brand">
          {!collapsed && (
            <div className="tc-sidebar__logo-group">
              <span className="tc-sidebar__logo-mark" aria-hidden="true">
                <BusFront size={18} />
              </span>
              <span className="tc-sidebar__brand-name">TransitCore</span>
            </div>
          )}

          <IconButton
            className="tc-sidebar__collapse-btn"
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            size="sm"
            variant="ghost"
            icon={collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            onClick={() => setCollapsed((prev) => !prev)}
          />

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

        {/* Direct Flat Navigation List (No Category Headings) */}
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

        {/* Compact Bottom Account Menu */}
        <div className="tc-sidebar__footer" ref={sidebarAccountRef}>
          {sidebarAccountOpen && (
            <div className="tc-sidebar__account-popover" role="menu" aria-label="Account menu">
              <button
                type="button"
                role="menuitem"
                className="tc-account-menu-item"
                onClick={handleProfileNavigate}
              >
                <User size={15} aria-hidden="true" />
                <span>{profileTarget.label}</span>
              </button>
              {import.meta.env.DEV && isDevPreview && (
                <button
                  type="button"
                  role="menuitem"
                  className="tc-account-menu-item"
                  onClick={handleLogout}
                >
                  <span>Switch Role (Login)</span>
                </button>
              )}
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

          <button
            type="button"
            aria-expanded={sidebarAccountOpen}
            aria-label="Account menu"
            title={collapsed ? displayName : undefined}
            className="tc-sidebar__account-btn"
            onClick={() => setSidebarAccountOpen((prev) => !prev)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <Avatar name={displayName} size="sm" />
              {!collapsed && (
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 600,
                      color: 'var(--color-text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {displayName}
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)' }}>
                    {navigation.portalTitle}
                  </div>
                </div>
              )}
            </div>
            {!collapsed && <ChevronUp size={15} color="var(--color-text-secondary)" aria-hidden="true" />}
          </button>
        </div>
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
                  setTopbarProfileOpen(false);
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

            <button
              type="button"
              aria-expanded={topbarProfileOpen}
              aria-label="Profile menu"
              onClick={() => {
                setTopbarProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 6px',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border-default)',
                backgroundColor: 'var(--color-white)',
                cursor: 'pointer',
              }}
            >
              <Avatar name={displayName} size="sm" />
              <ChevronDown size={14} color="var(--color-text-secondary)" aria-hidden="true" />
            </button>

            {topbarProfileOpen && (
              <div className="tc-dropdown-panel" style={{ width: '220px', padding: '6px' }}>
                <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--color-border-subtle)', marginBottom: '4px' }}>
                  <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{displayName}</div>
                  <div className="tc-supporting-text" style={{ fontSize: '12px' }}>
                    {user?.email}
                  </div>
                </div>
                <button
                  type="button"
                  className="tc-account-menu-item"
                  onClick={handleProfileNavigate}
                >
                  <User size={15} aria-hidden="true" />
                  <span>{profileTarget.label}</span>
                </button>
                <button
                  type="button"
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
