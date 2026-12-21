import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { LOGIN_PORTAL_ROUTE, PUBLIC_NAV_ITEMS } from '../../config/navigation';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';
import { BrandLogo } from './BrandLogo';
import { MobileNavigation } from './MobileNavigation';
import { NavigationLink } from './NavigationLink';

export const PublicNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className={cn('tc-navbar-header', scrolled && 'tc-navbar-header--scrolled')}>
      <div className="tc-navbar-inner">
        <BrandLogo onClick={() => setMobileOpen(false)} />

        <nav className="tc-navbar-links" aria-label="Primary navigation">
          {PUBLIC_NAV_ITEMS.map((item) => (
            <NavigationLink
              key={item.to}
              to={item.to}
              label={item.label}
              end={item.end}
            />
          ))}
        </nav>

        <div className="tc-navbar-actions">
          <Button
            variant="primary"
            className="tc-navbar-login-btn"
            rightIcon={<ArrowUpRight size={16} />}
            onClick={() => navigate(LOGIN_PORTAL_ROUTE)}
          >
            Login Portal
          </Button>
        </div>

        <IconButton
          ref={toggleButtonRef}
          className="tc-navbar-mobile-toggle"
          variant="secondary"
          size="md"
          label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-navigation"
          icon={mobileOpen ? <X size={20} /> : <Menu size={20} />}
          onClick={() => setMobileOpen((prev) => !prev)}
        />
      </div>

      <MobileNavigation
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        toggleButtonRef={toggleButtonRef}
      />
    </header>
  );
};
