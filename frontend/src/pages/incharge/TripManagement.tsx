import React from 'react';
import { PageScaffold } from '../../components/common';

export const InchargeTripManagement: React.FC = () => (
  <PageScaffold
    title="Trip Management"
    portal="Bus Incharge Portal"
    route="/incharge/trips"
    description="Active trip progress, stop-by-stop schedule, and passenger transfer coordination."
  />
);
export default InchargeTripManagement;
