import React from 'react';
import { PageScaffold } from '../../components/common';

export const AssignedVehicle: React.FC = () => (
  <PageScaffold
    title="Assigned Vehicle"
    portal="Driver Portal"
    route="/driver/assigned-vehicle"
    description="Registration details, seating configuration, readiness state, and assigned Bus Incharge."
  />
);
export default AssignedVehicle;
