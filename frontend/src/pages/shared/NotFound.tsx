import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { Container } from '../../components/common';
import { Card } from '../../components/data-display';
import { Button } from '../../components/ui';

export const NotFound: React.FC = () => {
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
                backgroundColor: 'var(--color-soft-blue)',
                color: 'var(--color-primary-navy)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileQuestion size={22} />
            </div>
            <div>
              <h1 className="tc-page-heading">Page Not Found</h1>
              <p className="tc-supporting-text" style={{ marginTop: '6px' }}>
                The requested TransitCore route does not exist or may have moved.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <Link to="/">
                <Button variant="primary">Return Home</Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary">Login Portal</Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </Container>
  );
};

export default NotFound;
