import React from 'react';
import { PageScaffold } from '../../components/common';

export const DriverSettings: React.FC = () => (
  <PageScaffold
    title="Settings"
    portal="Driver Portal"
    route="/driver/settings"
    description="Configure GPS permission preferences, notification alerts, and account settings."
  />
);
export default DriverSettings;
