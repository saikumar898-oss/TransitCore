import React from 'react';
import { PageScaffold } from '../../components/common';

export const AttendanceManagement: React.FC = () => (
  <PageScaffold
    title="Attendance Management"
    portal="Transport Admin Portal"
    route="/admin/attendance"
    description="Fleet-wide student and faculty boarding logs, QR vs. manual fallback records, and trip filters."
  />
);
export default AttendanceManagement;
