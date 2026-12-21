import React from 'react';
import { PageScaffold } from '../../components/common';

export const PassengerList: React.FC = () => (
  <PageScaffold
    title="Passenger List"
    portal="Bus Incharge Portal"
    route="/incharge/passengers"
    description="Assigned student and faculty passenger manifest for your current bus and trip."
  />
);
export default PassengerList;
