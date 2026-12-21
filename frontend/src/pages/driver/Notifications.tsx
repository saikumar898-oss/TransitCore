import React from 'react';
import { PageScaffold } from '../../components/common';

export const DriverNotifications: React.FC = () => (
  <PageScaffold
    title="Notifications"
    portal="Driver Portal"
    route="/driver/notifications"
    description="Trip assignments, route change approvals, maintenance alerts, and admin directives."
  />
);
export default DriverNotifications;
