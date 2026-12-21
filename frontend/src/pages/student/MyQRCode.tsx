import React from 'react';
import { PageScaffold } from '../../components/common';

export const MyQRCode: React.FC = () => (
  <PageScaffold
    title="My QR Code"
    portal="Student Portal"
    route="/student/qr-code"
    description="Your unique institutional passenger QR identifier for Bus Incharge boarding scans."
    sections={[
      { title: 'Passenger QR Pass', summary: 'Unique student passenger ID linked to your institutional ID card.' },
      { title: 'Boarding Instructions', summary: 'Present your ID card or QR pass to the Bus Incharge when boarding.' },
    ]}
  />
);
export default MyQRCode;
