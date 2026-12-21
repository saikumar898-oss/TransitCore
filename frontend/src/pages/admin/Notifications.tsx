import React from 'react';
import { PageScaffold } from '../../components/common';

export const AdminNotifications: React.FC = () => (
  <PageScaffold
    title="Notifications"
    portal="Transport Admin Portal"
    route="/admin/notifications"
    description="Broadcast role-targeted operational announcements and review system-wide alerts."
  />
);
export default AdminNotifications;
