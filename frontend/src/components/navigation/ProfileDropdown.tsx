import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { Avatar } from '../ui';
import type { UserRole } from '../../types/auth';

export interface ProfileDropdownProps {
  displayName: string;
  institutionalId: string;
  role: UserRole;
  open: boolean;
  onToggle: () => void;
  onNavigate: (target: 'profile' | 'settings') => void;
  onLogout: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  student: 'Student',
  driver: 'Driver',
  incharge: 'Bus Incharge',
  admin: 'Transport Admin',
};

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  displayName,
  institutionalId,
  role,
  open,
  onToggle,
  onNavigate,
  onLogout,
}) => {
  const reduced = useReducedMotion();
  const roleLabel = ROLE_LABELS[role];

  return (
    <div className="tc-topbar__actions-item">
      <button
        type="button"
        className="tc-account-trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${displayName}, ${roleLabel}`}
        onClick={onToggle}
      >
        <Avatar name={displayName} size="sm" />
        <span className="tc-account-trigger__identity">
          <span className="tc-account-trigger__name">{displayName}</span>
          <span className="tc-account-trigger__role">{roleLabel}</span>
        </span>
        <ChevronDown
          size={14}
          color="var(--color-text-secondary)"
          aria-hidden="true"
          className="tc-account-trigger__chevron"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="tc-dropdown-panel"
            style={{ width: '244px', padding: '6px' }}
            role="menu"
            aria-label="Account options"
            initial={reduced ? false : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -4, scale: 0.985 }}
            transition={reduced ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="tc-account-menu__header">
              <div className="tc-account-menu__name">{displayName}</div>
              <div className="tc-account-menu__meta">
                {roleLabel}
                {institutionalId ? ` • ${institutionalId}` : ''}
              </div>
            </div>
            <button
              type="button"
              role="menuitem"
              className="tc-account-menu-item"
              onClick={() => onNavigate('profile')}
            >
              <User size={15} aria-hidden="true" />
              <span>My Profile</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="tc-account-menu-item"
              onClick={() => onNavigate('settings')}
            >
              <Settings size={15} aria-hidden="true" />
              <span>Settings</span>
            </button>
            <hr className="tc-sidebar__sep" aria-hidden="true" />
            <button
              type="button"
              role="menuitem"
              className="tc-account-menu-item tc-account-menu-item--danger"
              onClick={onLogout}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
