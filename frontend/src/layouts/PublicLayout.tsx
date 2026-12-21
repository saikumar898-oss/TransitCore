import React from 'react';
import { Outlet } from 'react-router-dom';
import { PublicFooter } from '../components/navigation/PublicFooter';
import { PublicNavbar } from '../components/navigation/PublicNavbar';

export const PublicLayout: React.FC = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PublicNavbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
};
