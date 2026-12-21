import React from 'react';
import { PageScaffold } from '../../components/common';

export const About: React.FC = () => (
  <PageScaffold
    title="About TransitCore"
    portal="Public Website"
    route="/about"
    description="Mission, institutional transportation challenges addressed, and stakeholder coordination model."
    sections={[
      { title: 'Institutional Mission', summary: 'Replace fragmented manual bus operations with a unified, verifiable campus transit platform.' },
      { title: 'Safety & Accountability', summary: 'Pre-trip vehicle inspections, Dual GPS verification, and full operational audit logs.' },
      { title: 'Offline-Resilient Design', summary: 'IndexedDB queueing ensures attendance and incident records survive connectivity drops.' },
    ]}
  />
);
export default About;
