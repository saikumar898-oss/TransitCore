import React from 'react';
import { PageScaffold } from '../../components/common';

export const Drivers: React.FC = () => (
  <PageScaffold
    title="Drivers"
    portal="Transport Admin Portal"
    route="/admin/drivers"
    description="Manage driver profiles, license validity, availability, and vehicle allocations."
  />
);
export default Drivers;
