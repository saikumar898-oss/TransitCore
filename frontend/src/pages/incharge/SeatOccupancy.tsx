import React from 'react';
import { PageScaffold } from '../../components/common';

export const InchargeSeatOccupancy: React.FC = () => (
  <PageScaffold
    title="Seat Occupancy"
    portal="Bus Incharge Portal"
    route="/incharge/seat-occupancy"
    description="Live total, student, and faculty seat occupancy with over-capacity prevention alerts."
  />
);
export default InchargeSeatOccupancy;
