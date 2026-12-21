import React from 'react';
import { WifiOff } from 'lucide-react';
import { StatusBadge } from '../data-display/StatusBadge';

export interface OfflineIndicatorProps {
  isOffline: boolean;
  pendingCount?: number;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  isOffline,
  pendingCount = 0,
}) => {
  if (!isOffline && pendingCount === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}
    >
      {isOffline ? (
        <StatusBadge
          tone="warning"
          showDot={false}
          label={
            pendingCount > 0
              ? `Offline — ${pendingCount} pending sync`
              : 'Offline Mode'
          }
        />
      ) : (
        <StatusBadge tone="info" label={`Syncing ${pendingCount} pending records`} />
      )}
      {isOffline && <WifiOff size={15} color="var(--color-status-warning)" aria-hidden="true" />}
    </div>
  );
};
