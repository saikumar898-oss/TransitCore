import React from 'react';
import { PageScaffold } from '../../components/common';

export const DriverTripManagement: React.FC = () => (
  <PageScaffold
    title="Trip Management"
    portal="Driver Portal"
    route="/driver/trips"
    description="Start and complete assigned trips under safe stationary conditions after inspection confirmation."
  />
);
export default DriverTripManagement;
