import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  BusFront,
  ChevronDown,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { Breadcrumb } from '../components/common';
import { Avatar, Badge, IconButton } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useDemoState } from '../context/DemoStateContext';
import type { PortalNavigationConfig } from '../types/navigation';
import { cn } from '../utils/cn';

export interface PortalLayoutProps {
  navigation: PortalNavigationConfig;
}

const ROLE_LABELS: Record<PortalNavigationConfig['role'], string> = {
  student: 'Student',
  driver: 'Driver',
  incharge: 'Bus Incharge',
  admin: 'Transport Admin',
};

export const PortalLayout: React.FC<PortalLayoutProps> = ({ navigation }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, isDevPreview, signOut } = useAuth();
  const { notifications, markNotificationRead } = useDemoState();
  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  const roleNotifications = useMemo(
    () => notifications.filter((n) => n.targetRoles.includes(navigation.role)),
    [notifications, navigation.role]
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const activeItem = useMemo(() => {
    for (const section of navigation.sections) {
      const match = section.items.find((item) =>
        item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
      );
      if (match) return { section: section.category, label: match.label };
    }
    return { section: 'Overview', label: navigation.portalTitle };
  }, [navigation, location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(event.target as Node)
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
        aria-label={`${navigation.portalTitle} sidebar`}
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
            {!collapsed && (
              <div className="tc-sidebar__brand-text">
                <span className="tc-sidebar__brand-name">TransitCore</span>
                <span className="tc-sidebar__portal-label">{navigation.portalTitle}</span>
              </div>
            )}
          </div>
          <IconButton
            className="tc-sidebar__collapse-btn"
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            size="sm"
            icon={collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
            onClick={() => setCollapsed((prev) => !prev)}
          />
          {mobileOpen && (
            <IconButton
              className="tc-topbar__mobile-btn"
              label="Close sidebar"
              size="sm"
              icon={<X size={18} />}
              onClick={() => setMobileOpen(false)}
            />
          )}
        </div>

        <nav className="tc-sidebar__scroll" aria-label="Portal navigation">
          {navigation.sections.map((section) => (
            <div key={section.category}>
              {!collapsed && (
                <div className="tc-sidebar-category tc-sidebar__category">{section.category}</div>
              )}
              <div className="tc-sidebar__nav-list">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn('tc-sidebar__item', isActive && 'tc-sidebar__item--active')
                      }
                    >
                      <Icon size={18} strokeWidth={1.8} style={{ flexShrink: 0 }} aria-hidden="true" />
                      {!collapsed && <span>{item.label}</span>}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="tc-sidebar__footer">
          <button
            type="button"
            onClick={handleLogout}
            className="tc-sidebar__logout"
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={18} strokeWidth={1.8} style={{ flexShrink: 0 }} aria-hidden="true" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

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
            <div>
              <Breadcrumb
                items={[
                  { label: navigation.portalTitle },
                  { label: activeItem.section },
                  { label: activeItem.label },
                ]}
              />
              <h1 className="tc-card-heading" style={{ marginTop: '-6px' }}>
                {activeItem.label}
              </h1>
            </div>
          </div>

          <div className="tc-topbar__right" ref={dropdownContainerRef}>
            {isDevPreview && <Badge variant="warning">Dev Preview</Badge>}
            <Badge variant="info">{ROLE_LABELS[navigation.role]}</Badge>

            <div style={{ position: 'relative' }}>
              <IconButton
                variant="secondary"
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
                    top: '-2px',
                    right: '-2px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-status-danger)',
                  }}
                />
              )}

              {notifOpen && (
                <div className="tc-dropdown-panel" role="region" aria-label="Recent notifications">
                  <div
                    style={{
                      padding: '12px 16px',
                      borderBottom: '1px solid var(--color-border-default)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '14px' }}>Notifications (Demo)</span>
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
                          padding: '12px 16px',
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
              aria-expanded={profileOpen}
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 8px',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border-default)',
                backgroundColor: 'var(--color-white)',
                cursor: 'pointer',
              }}
            >
              <Avatar name={user?.displayName ?? ROLE_LABELS[navigation.role]} size="sm" />
              <ChevronDown size={14} color="var(--color-text-secondary)" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div className="tc-dropdown-panel" style={{ width: '240px' }}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border-default)' }}>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>
                    {user?.displayName ?? ROLE_LABELS[navigation.role]}
                  </div>
                  <div className="tc-supporting-text">{user?.email}</div>
                </div>
                <div style={{ padding: '8px' }}>
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-control)',
                      border: 0,
                      backgroundColor: 'var(--color-soft-rose)',
                      color: 'var(--color-status-danger)',
                      fontWeight: 600,
                      fontSize: '13px',
                      textAlign: 'left',
                      cursor: 'pointer',
                    }}
                  >
                    Exit Portal / Logout
                  </button>
                </div>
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
