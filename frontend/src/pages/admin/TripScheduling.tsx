import React from 'react';
import { PageScaffold } from '../../components/common';

export const TripScheduling: React.FC = () => (
  <PageScaffold
    title="Trip Scheduling"
    portal="Transport Admin Portal"
    route="/admin/trip-scheduling"
    description="Create daily assignments linking vehicles, drivers, bus incharges, and routes."
  />
);
export default TripScheduling;
