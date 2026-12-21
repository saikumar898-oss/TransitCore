import React from 'react';
import { PageScaffold } from '../../components/common';

export const DriverProfile: React.FC = () => (
  <PageScaffold
    title="My Profile"
    portal="Driver Portal"
    route="/driver/profile"
    description="Driver license details, contact information, and current vehicle assignment."
  />
);
export default DriverProfile;
