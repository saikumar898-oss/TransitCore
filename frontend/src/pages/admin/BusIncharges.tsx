import React from 'react';
import { PageScaffold } from '../../components/common';

export const BusIncharges: React.FC = () => (
  <PageScaffold
    title="Bus Incharges"
    portal="Transport Admin Portal"
    route="/admin/incharges"
    description="Manage bus incharge staff records, contact details, and bus/trip assignments."
  />
);
export default BusIncharges;
