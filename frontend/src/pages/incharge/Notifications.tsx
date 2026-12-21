import React from 'react';
import { PageScaffold } from '../../components/common';

export const InchargeNotifications: React.FC = () => (
  <PageScaffold
    title="Notifications"
    portal="Bus Incharge Portal"
    route="/incharge/notifications"
    description="Trip alerts, seat capacity warnings, recovery vehicle assignments, and admin updates."
  />
);
export default InchargeNotifications;
