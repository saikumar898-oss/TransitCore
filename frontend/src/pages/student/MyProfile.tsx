import React from 'react';
import { PageScaffold } from '../../components/common';

export const StudentProfile: React.FC = () => (
  <PageScaffold
    title="My Profile"
    portal="Student Portal"
    route="/student/profile"
    description="View your institutional student details, assigned bus, and registered boarding stop."
  />
);
export default StudentProfile;
