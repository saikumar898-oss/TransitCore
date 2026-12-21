import React from 'react';
import { PageScaffold } from '../../components/common';

export const MaintenanceBreakdown: React.FC = () => (
  <PageScaffold
    title="Maintenance & Breakdown"
    portal="Driver Portal"
    route="/driver/maintenance"
    description="Submit vehicle breakdown reports, technical issues, and view scheduled maintenance notices."
  />
);
export default MaintenanceBreakdown;
