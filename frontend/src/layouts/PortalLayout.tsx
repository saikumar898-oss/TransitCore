import React, { useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AnimatedPage } from '../components/visuals';
import { PortalSidebar } from '../components/navigation/PortalSidebar';
import { TopHeader } from '../components/navigation/TopHeader';
import type { PortalNavigationConfig } from '../types/navigation';
import { cn } from '../utils/cn';
import { readStorageItem, writeStorageItem } from '../utils/storage';

export interface PortalLayoutProps {
  navigation: PortalNavigationConfig;
}

const EXTRA_PAGE_TITLES: Record<string, string> = {
  '/student/profile': 'My Profile',
  '/student/settings': 'Settings',
  '/driver/profile': 'My Profile',
  '/driver/settings': 'Settings',
  '/incharge/profile-settings': 'My Profile & Settings',
};

const SIDEBAR_STORAGE_KEY = 'transitcore_sidebar_collapsed';

function readInitialSidebarCollapsed(): boolean {
  return readStorageItem(SIDEBAR_STORAGE_KEY) === 'true';
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({ navigation }) => {
  const prefersReduced = useReducedMotion();
  const [collapsed, setCollapsed] = useState<boolean>(readInitialSidebarCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();
  const effectiveCollapsed = collapsed && !mobileOpen;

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

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  const handleToggleCollapse = () => {
    // On tablet/mobile the sidebar is a drawer, so the edge control closes it.
    if (mobileOpen) {
      setMobileOpen(false);
      return;
    }
    setCollapsed((prev) => {
      const next = !prev;
      writeStorageItem(SIDEBAR_STORAGE_KEY, String(next));
      return next;
    });
  };

  return (
    <div className="tc-portal-shell" data-portal-role={navigation.role}>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="tc-mobile-backdrop"
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <PortalSidebar
        navigation={navigation}
        collapsed={effectiveCollapsed}
        mobileOpen={mobileOpen}
        onToggleCollapse={handleToggleCollapse}
        onCloseMobile={() => setMobileOpen(false)}
      />

      {/* Main Content Area */}
      <div className={cn('tc-portal-main', collapsed && 'tc-portal-main--collapsed')}>
        <TopHeader
          navigation={navigation}
          activeTitle={activeTitle}
          onOpenMobile={() => setMobileOpen(true)}
        />

        <main className="tc-portal-content">
          <AnimatedPage key={location.pathname}>
            <Outlet />
          </AnimatedPage>
        </main>
      </div>
    </div>
  );
};
