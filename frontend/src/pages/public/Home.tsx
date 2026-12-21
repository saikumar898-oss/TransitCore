import React from 'react';
import { PageScaffold } from '../../components/common';

export const Home: React.FC = () => (
  <PageScaffold
    title="TransitCore — Verify. Predict. Recover."
    portal="Public Website"
    route="/"
    description="Centralized intelligent campus transportation, live Dual GPS verification, QR attendance, and emergency fleet recovery."
    sections={[
      { title: 'Live Campus Fleet Visibility', summary: 'Dual GPS verified bus tracking for students, drivers, incharges, and transport admins.' },
      { title: 'QR Boarding & Seat Occupancy', summary: 'Fast institutional ID QR attendance with real-time student and faculty capacity tracking.' },
      { title: 'Intelligent Breakdown Recovery', summary: 'Deterministic vehicle eligibility checks paired with Gemini AI operational explanations.' },
    ]}
  />
);
export default Home;
