import React from 'react';
import { PageScaffold } from '../../components/common';

export const ReportsAnalytics: React.FC = () => (
  <PageScaffold
    title="Reports & Analytics"
    portal="Transport Admin Portal"
    route="/admin/reports"
    description="Daily transport, attendance, fleet utilization, delay, maintenance, and transfer reports with CSV export."
  />
);
export default ReportsAnalytics;
