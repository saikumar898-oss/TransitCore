import React from 'react';
import { PageScaffold } from '../../components/common';

export const IncidentDelayReporting: React.FC = () => (
  <PageScaffold
    title="Incident & Delay Reporting"
    portal="Bus Incharge Portal"
    route="/incharge/incidents"
    description="Report traffic delays, route deviations, vehicle breakdowns, and emergency recovery needs."
  />
);
export default IncidentDelayReporting;
