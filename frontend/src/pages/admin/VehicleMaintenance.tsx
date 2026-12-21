import React from 'react';
import { PageScaffold } from '../../components/common';

export const VehicleMaintenance: React.FC = () => (
  <PageScaffold
    title="Vehicle Maintenance"
    portal="Transport Admin Portal"
    route="/admin/maintenance"
    description="Review pre-trip inspection failures, schedule vehicle servicing, and enforce safety dispatch gates."
  />
);
export default VehicleMaintenance;
