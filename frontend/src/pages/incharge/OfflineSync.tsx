import React from 'react';
import { PageScaffold } from '../../components/common';

export const OfflineSync: React.FC = () => (
  <PageScaffold
    title="Offline Sync"
    portal="Bus Incharge Portal"
    route="/incharge/offline-sync"
    description="IndexedDB queue of offline attendance, GPS samples, and incident records awaiting synchronization."
  />
);
export default OfflineSync;
