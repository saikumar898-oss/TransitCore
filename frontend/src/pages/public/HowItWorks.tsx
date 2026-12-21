import React from 'react';
import { PageScaffold } from '../../components/common';

export const HowItWorks: React.FC = () => (
  <PageScaffold
    title="How TransitCore Works"
    portal="Public Website"
    route="/how-it-works"
    description="End-to-end daily campus transportation workflow from admin assignment to trip completion."
    sections={[
      { title: '1. Assign & Inspect', summary: 'Transport Admin assigns bus, driver, incharge, and route; driver completes readiness checklist.' },
      { title: '2. Track & Board', summary: 'Dual GPS sharing activates while the bus incharge records QR boarding and seat occupancy.' },
      { title: '3. Monitor & Recover', summary: 'Delays or breakdowns trigger incident reporting and deterministic recovery dispatch.' },
    ]}
  />
);
export default HowItWorks;
