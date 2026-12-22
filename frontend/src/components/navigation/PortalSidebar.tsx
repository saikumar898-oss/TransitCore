import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { BusFront, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { IconButton } from '../ui';
import type { PortalNavigationConfig } from '../../types/navigation';
import { cn } from '../../utils/cn';

export interface PortalSidebarProps {
  navigation: PortalNavigationConfig;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
}

interface SidebarTooltipState {
  label: string;
  top: number;
  left: number;
}

/**
 * Shared sidebar for every portal role. The right edge carries a continuous
 * navy outline around the rounded top-right and bottom-right corners while the
 * left edge stays flush with the viewport.
 */
export const PortalSidebar: React.FC<PortalSidebarProps> = ({
  navigation,
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const prefersReduced = useReducedMotion();
  const [tooltip, setTooltip] = useState<SidebarTooltipState | null>(null);

  useEffect(() => {
    if (!collapsed) setTooltip(null);
  }, [collapsed]);

  useEffect(() => {
    if (mobileOpen) setTooltip(null);
  }, [mobileOpen]);

  const showTooltip = (event: React.SyntheticEvent<HTMLElement>, label: string) => {
    if (!collapsed) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  };

  const hideTooltip = () => setTooltip(null);

  return (
    <aside
      id="portal-sidebar"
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
          <span className="tc-sidebar__brand-name">TransitCore</span>
        </div>

        {mobileOpen && (
          <IconButton
            className="tc-sidebar__mobile-close"
            label="Close navigation"
            size="sm"
            variant="ghost"
            icon={<X size={18} />}
            onClick={onCloseMobile}
          />
        )}
      </div>

      <nav className="tc-sidebar__scroll" aria-label="Portal pages">
        {navigation.sections.map((section) => (
          <div className="tc-sidebar__group" key={section.category}>
            <div className="tc-sidebar__group-label">{section.category}</div>
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  aria-label={collapsed ? item.label : undefined}
                  onMouseEnter={(event) => showTooltip(event, item.label)}
                  onMouseLeave={hideTooltip}
                  onFocus={(event) => showTooltip(event, item.label)}
                  onBlur={hideTooltip}
                  className={({ isActive }) =>
                    cn('tc-sidebar__item', isActive && 'tc-sidebar__item--active')
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="tc-sidebar-active-bar"
                          className="tc-sidebar__active-bar"
                          transition={
                            prefersReduced
                              ? { duration: 0 }
                              : { type: 'spring', stiffness: 420, damping: 34 }
                          }
                          aria-hidden="true"
                        />
                      )}
                      <span className="tc-sidebar__icon" aria-hidden="true">
                        <Icon size={18} strokeWidth={1.85} />
                      </span>
                      <span className="tc-sidebar__label">{item.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <button
        type="button"
        className="tc-sidebar__collapse-btn"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        aria-controls="portal-sidebar"
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        onClick={onToggleCollapse}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      {collapsed &&
        tooltip &&
        createPortal(
          <div
            role="tooltip"
            className="tc-sidebar-tooltip"
            style={{ top: tooltip.top, left: tooltip.left }}
          >
            {tooltip.label}
          </div>,
          document.body
        )}
    </aside>
  );
};
