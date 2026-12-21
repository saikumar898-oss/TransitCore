import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Container } from '../../components/common';
import { Card } from '../../components/data-display';
import { Button } from '../../components/ui';

export const AccessDenied: React.FC = () => {
  return (
    <Container>
      <div style={{ maxWidth: '520px', margin: 'var(--space-12) auto' }}>
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-soft-rose)',
                color: 'var(--color-status-danger)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldAlert size={22} />
            </div>
            <div>
              <h1 className="tc-page-heading">Access Denied</h1>
              <p className="tc-supporting-text" style={{ marginTop: '6px' }}>
                Your active role does not have permission to access this portal route. Switch roles
                via the Login Portal or return to the public home page.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <Link to="/login">
                <Button variant="primary">Go to Login Portal</Button>
              </Link>
              <Link to="/">
                <Button variant="secondary">Public Home</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </Container>
  );
};

export default AccessDenied;
