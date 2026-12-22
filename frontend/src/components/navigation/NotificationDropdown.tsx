import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IconButton } from '../ui';
import { cn } from '../../utils/cn';
import type { DemoNotification } from '../../types/domain';

export interface NotificationDropdownProps {
  notifications: DemoNotification[];
  unreadCount: number;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  notificationsTo: string;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  notifications,
  unreadCount,
  open,
  onToggle,
  onClose,
  onMarkRead,
  notificationsTo,
}) => {
  const reduced = useReducedMotion();

  return (
    <div className="tc-topbar__actions-item">
      <div className="tc-topbar__bell-wrap">
        <IconButton
          variant="ghost"
          size="sm"
          label={`Notifications (${unreadCount} unread)`}
          aria-haspopup="menu"
          aria-expanded={open}
          icon={<Bell size={18} />}
          onClick={onToggle}
        />
        {unreadCount > 0 && (
          <span className="tc-notif-badge" aria-hidden="true">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="tc-dropdown-panel"
            role="menu"
            aria-label="Notifications"
            initial={reduced ? false : { opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -4, scale: 0.985 }}
            transition={reduced ? { duration: 0 } : { duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="tc-dropdown-panel__header">
              <span className="tc-dropdown-panel__title">Notifications</span>
              <span className="tc-supporting-text">
                {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
              </span>
            </div>
            <div className="tc-dropdown-panel__scroll">
              {notifications.length === 0 ? (
                <div className="tc-dropdown-empty">No notifications for this portal yet.</div>
              ) : (
                notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    className={cn(
                      'tc-notification-menu-item',
                      !item.read && 'tc-notification-menu-item--unread'
                    )}
                    onClick={() => onMarkRead(item.id)}
                  >
                    <div className="tc-notification-menu-item__top">
                      <span className="tc-notification-menu-item__title">{item.title}</span>
                      {!item.read && <span className="tc-unread-dot" aria-label="Unread" />}
                    </div>
                    <div className="tc-supporting-text" style={{ marginTop: '2px' }}>
                      {item.message}
                    </div>
                    <div className="tc-notification-menu-item__time">{item.timestamp}</div>
                  </button>
                ))
              )}
            </div>
            <div className="tc-dropdown-panel__footer">
              <Link
                to={notificationsTo}
                className="tc-dropdown-panel__link"
                onClick={onClose}
              >
                <CheckCheck size={14} aria-hidden="true" />
                <span>View all notifications</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
