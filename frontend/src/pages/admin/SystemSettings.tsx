import React from 'react';
import { PageScaffold } from '../../components/common';

export const SystemSettings: React.FC = () => (
  <PageScaffold
    title="System Settings"
    portal="Transport Admin Portal"
    route="/admin/settings"
    description="Configure Dual GPS thresholds, default seat policies, notification rules, and audit log retention."
  />
);
export default SystemSettings;
