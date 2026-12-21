import React from 'react';
import { PageScaffold } from '../../components/common';

export const MyBus: React.FC = () => (
  <PageScaffold
    title="My Bus"
    portal="Student Portal"
    route="/student/my-bus"
    description="Details of your assigned campus vehicle, route assignment, boarding stop, and onboard staff."
    sections={[
      { title: 'Vehicle Details', summary: 'Registration number, capacity configuration, and vehicle readiness status.' },
      { title: 'Assigned Staff', summary: 'Driver and Bus Incharge contact details for your assigned bus.' },
    ]}
  />
);
export default MyBus;
