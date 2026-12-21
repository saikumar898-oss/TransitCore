import React from 'react';
import { PageScaffold } from '../../components/common';

export const FleetManagement: React.FC = () => (
  <PageScaffold
    title="Fleet Management"
    portal="Transport Admin Portal"
    route="/admin/fleet"
    description="Register buses, configure student/faculty seat capacities, and manage vehicle availability."
  />
);
export default FleetManagement;
