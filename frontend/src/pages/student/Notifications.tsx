import React from 'react';
import { PageScaffold } from '../../components/common';

export const StudentNotifications: React.FC = () => (
  <PageScaffold
    title="Notifications"
    portal="Student Portal"
    route="/student/notifications"
    description="Trip start alerts, traffic delay notices, route changes, and recovery bus updates."
  />
);
export default StudentNotifications;
