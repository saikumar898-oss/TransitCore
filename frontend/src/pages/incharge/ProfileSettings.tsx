import React from 'react';
import { PageScaffold } from '../../components/common';

export const ProfileSettings: React.FC = () => (
  <PageScaffold
    title="My Profile & Settings"
    portal="Bus Incharge Portal"
    route="/incharge/profile-settings"
    description="Staff profile details, assigned vehicle info, and offline/notification preferences."
  />
);
export default ProfileSettings;
