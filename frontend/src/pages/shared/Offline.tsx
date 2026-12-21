import React from 'react';
import { PageScaffold } from '../../components/common';

export const Offline: React.FC = () => (
  <PageScaffold
    title="Offline Status"
    portal="Shared Utility"
    route="/offline"
    description="Network connectivity is currently unavailable. Cached schedules and pending local records remain accessible."
  />
);
export default Offline;
