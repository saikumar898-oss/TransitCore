import React from 'react';
import { PageScaffold } from '../../components/common';

export const StudentsFaculty: React.FC = () => (
  <PageScaffold
    title="Students & Faculty"
    portal="Transport Admin Portal"
    route="/admin/passengers"
    description="Manage student and faculty passenger records, QR identifiers, and route/stop assignments."
  />
);
export default StudentsFaculty;
