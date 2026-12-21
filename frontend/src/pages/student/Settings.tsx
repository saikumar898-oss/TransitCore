import React from 'react';
import { PageScaffold } from '../../components/common';

export const StudentSettings: React.FC = () => (
  <PageScaffold
    title="Settings"
    portal="Student Portal"
    route="/student/settings"
    description="Manage notification preferences, alert channels, and account security settings."
  />
);
export default StudentSettings;
