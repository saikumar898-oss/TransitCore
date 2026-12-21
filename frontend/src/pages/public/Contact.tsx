import React from 'react';
import { PageScaffold } from '../../components/common';

export const Contact: React.FC = () => (
  <PageScaffold
    title="Contact Transport Office"
    portal="Public Website"
    route="/contact"
    description="Institutional transport desk contact information, operating hours, and inquiry channels."
    sections={[
      { title: 'Campus Transport Desk', summary: 'Administrative office hours, emergency helpline, and fleet coordination desk details.' },
      { title: 'Institutional Onboarding', summary: 'Support for student, faculty, driver, and bus incharge account provisioning.' },
      { title: 'Technical Support', summary: 'Assistance with QR IDs, offline sync, and portal access issues.' },
    ]}
  />
);
export default Contact;
