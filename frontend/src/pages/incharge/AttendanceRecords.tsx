import React from 'react';
import { PageScaffold } from '../../components/common';

export const AttendanceRecords: React.FC = () => (
  <PageScaffold
    title="Attendance Records"
    portal="Bus Incharge Portal"
    route="/incharge/attendance"
    description="Verified boarding logs, manual fallback reasons, and faculty passenger attendance for your bus."
  />
);
export default AttendanceRecords;
