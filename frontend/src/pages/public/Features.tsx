import React from 'react';
import { PageScaffold } from '../../components/common';

export const Features: React.FC = () => (
  <PageScaffold
    title="Platform Features"
    portal="Public Website"
    route="/features"
    description="Core capabilities across passenger safety, fleet monitoring, attendance, and emergency recovery."
    sections={[
      { title: 'Dual GPS Verification', summary: 'Cross-checks driver and bus incharge GPS streams for reliable live location state.' },
      { title: 'QR & Manual Attendance', summary: 'Instant boarding validation with configurable vehicle seat capacity enforcement.' },
      { title: 'Maintenance & Recovery', summary: 'Safety-gated pre-trip checklists and automated replacement bus recommendations.' },
    ]}
  />
);
export default Features;
