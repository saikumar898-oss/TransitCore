import React from 'react';
import { PageScaffold } from '../../components/common';

export const QRAttendance: React.FC = () => (
  <PageScaffold
    title="QR Attendance"
    portal="Bus Incharge Portal"
    route="/incharge/qr-attendance"
    description="ZXing QR scanner for student ID boarding validation, duplicate prevention, and manual fallback."
  />
);
export default QRAttendance;
