import React from 'react';
import { PageScaffold } from '../../components/common';

export const LiveFleetTracking: React.FC = () => (
  <PageScaffold
    title="Live Fleet Tracking"
    portal="Transport Admin Portal"
    route="/admin/live-tracking"
    description="Monitor all active campus vehicles, live trip progress, delays, and last-known offline timestamps."
  />
);
export default LiveFleetTracking;
