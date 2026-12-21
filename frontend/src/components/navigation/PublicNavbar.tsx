import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { LOGIN_PORTAL_ROUTE, PUBLIC_NAV_ITEMS, type PublicSectionItem } from '../../config/publicNavigation';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';
import { BrandLogo } from './BrandLogo';
import { MobileNavigation } from './MobileNavigation';

function scrollToSectionId(id: PublicSectionItem['id']) {
  const target = document.getElementById(id);
  if (!target) return;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const topOffset = 80;
  const elementTop = target.getBoundingClientRect().top + window.scrollY - topOffset;
  window.scrollTo({
    top: Math.max(0, elementTop),
    behavior: prefersReduced ? 'auto' : 'smooth',
  });
}

export const PublicNavbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<PublicSectionItem['id']>('home');
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);

      if (location.pathname !== '/') return;
      const scrollPos = window.scrollY + 120;
      let current: PublicSectionItem['id'] = 'home';
      for (const item of PUBLIC_NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPos) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleSectionSelect = (id: PublicSectionItem['id']) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
      return;
    }
    setActiveSection(id);
    window.history.replaceState(null, '', id === 'home' ? '/' : `/#${id}`);
    scrollToSectionId(id);
  };

  return (
    <header className={cn('tc-navbar-header', scrolled && 'tc-navbar-header--scrolled')}>
      <div className="tc-navbar-inner">
        <BrandLogo onClick={() => handleSectionSelect('home')} />

        <nav className="tc-navbar-links" aria-label="Primary navigation">
          {PUBLIC_NAV_ITEMS.map((item) => {
            const isActive = location.pathname === '/' && activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleSectionSelect(item.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={cn('tc-nav-link', isActive && 'tc-nav-link--active')}
              >
                {item.label}
              </a>
            );
          })}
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
        activeSection={location.pathname === '/' ? activeSection : null}
        onSelectSection={handleSectionSelect}
        onClose={() => setMobileOpen(false)}
        toggleButtonRef={toggleButtonRef}
      />
    </header>
  );
};
