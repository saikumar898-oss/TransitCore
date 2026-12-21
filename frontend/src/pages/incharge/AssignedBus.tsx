import React from 'react';
import { PageScaffold } from '../../components/common';

export const AssignedBus: React.FC = () => (
  <PageScaffold
    title="Assigned Bus"
    portal="Bus Incharge Portal"
    route="/incharge/assigned-bus"
    description="Vehicle registration, configured student/faculty capacity, and assigned driver information."
  />
);
export default AssignedBus;
