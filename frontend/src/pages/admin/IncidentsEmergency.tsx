import React from 'react';
import { PageScaffold } from '../../components/common';

export const IncidentsEmergency: React.FC = () => (
  <PageScaffold
    title="Incidents & Emergency Alerts"
    portal="Transport Admin Portal"
    route="/admin/incidents"
    description="Manage active breakdowns, traffic delays, route change approvals, and emergency alerts."
  />
);
export default IncidentsEmergency;
