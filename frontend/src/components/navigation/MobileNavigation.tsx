import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { LOGIN_PORTAL_ROUTE, PUBLIC_NAV_ITEMS, type PublicSectionItem } from '../../config/publicNavigation';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import { Divider } from '../ui/Divider';

export interface MobileNavigationProps {
  isOpen: boolean;
  activeSection: PublicSectionItem['id'] | null;
  onSelectSection: (id: PublicSectionItem['id']) => void;
  onClose: () => void;
  toggleButtonRef: React.RefObject<HTMLButtonElement | null>;
}

export const MobileNavigation: React.FC<MobileNavigationProps> = ({
  isOpen,
  activeSection,
  onSelectSection,
  onClose,
  toggleButtonRef,
}) => {
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const firstLink = panelRef.current?.querySelector<HTMLElement>('a, button');
    firstLink?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        toggleButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, toggleButtonRef]);

  const handleLoginClick = () => {
    onClose();
    navigate(LOGIN_PORTAL_ROUTE);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={panelRef}
          id="public-mobile-navigation"
          role="dialog"
          aria-label="Mobile navigation menu"
          className="tc-mobile-nav-panel"
          initial={prefersReduced ? false : { opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >
          <nav aria-label="Mobile primary navigation" className="tc-mobile-nav-list">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`/#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectSection(item.id);
                  }}
                  className={cn(
                    'tc-mobile-nav-link',
                    isActive && 'tc-mobile-nav-link--active'
                  )}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
          <Divider />
          <Button
            variant="primary"
            fullWidth
            className="tc-navbar-login-btn"
            rightIcon={<ArrowUpRight size={16} />}
            onClick={handleLoginClick}
          >
            Login Portal
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
