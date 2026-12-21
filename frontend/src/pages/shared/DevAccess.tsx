import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types/auth';

const DEV_PORTALS: { role: UserRole; label: string; to: string }[] = [
  { role: 'student', label: 'Student Portal', to: '/student/dashboard' },
  { role: 'driver', label: 'Driver Portal', to: '/driver/dashboard' },
  { role: 'incharge', label: 'Bus Incharge Portal', to: '/incharge/dashboard' },
  { role: 'admin', label: 'Transport Admin Portal', to: '/admin/dashboard' },
];

export const DevAccess: React.FC = () => {
  const navigate = useNavigate();
  const { setDevPreviewRole } = useAuth();

  if (!import.meta.env.DEV) {
    return null;
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-dashboard-bg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
          backgroundColor: 'var(--color-white)',
          border: '1px solid var(--color-border-default)',
          borderRadius: '16px',
          padding: '24px',
        }}
      >
        <h1 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>
          Development Portal Access (DEV Only)
        </h1>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {DEV_PORTALS.map((p) => (
            <Button
              key={p.role}
              variant="secondary"
              fullWidth
              onClick={() => {
                setDevPreviewRole(p.role);
                navigate(p.to);
              }}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </div>
    </main>
  );
};

export default DevAccess;
