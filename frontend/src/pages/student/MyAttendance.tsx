import React from 'react';
import { PageScaffold } from '../../components/common';

export const MyAttendance: React.FC = () => (
  <PageScaffold
    title="My Attendance"
    portal="Student Portal"
    route="/student/attendance"
    description="Your verified bus boarding history, timestamps, and attendance method (QR or manual fallback)."
    sections={[
      { title: 'Attendance Summary', summary: 'Monthly and semester boarding counts for your assigned trips.' },
      { title: 'Boarding Log', summary: 'Date, trip ID, boarding timestamp, and verification method.' },
    ]}
  />
);
export default MyAttendance;
