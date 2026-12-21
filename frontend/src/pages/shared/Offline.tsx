import React from 'react';
import { Link } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { Container } from '../../components/common';
import { Card } from '../../components/data-display';
import { Button } from '../../components/ui';

export const Offline: React.FC = () => {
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
                backgroundColor: 'var(--color-soft-amber)',
                color: 'var(--color-status-warning)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <WifiOff size={22} />
            </div>
            <div>
              <h1 className="tc-page-heading">Offline Status</h1>
              <p className="tc-supporting-text" style={{ marginTop: '6px' }}>
                Network connectivity is unavailable. Live bus tracking cannot receive remote updates
                while both devices are offline; cached schedules and local queues remain available
                once IndexedDB synchronization is enabled.
              </p>
            </div>
            <Link to="/">
              <Button variant="primary">Retry Connection</Button>
            </Link>
          </div>
        </Card>
      </div>
    </Container>
  );
};

export default Offline;
