import React from 'react';
import { PageScaffold } from '../../components/common';

export const AdminSeatOccupancy: React.FC = () => (
  <PageScaffold
    title="Seat Occupancy"
    portal="Transport Admin Portal"
    route="/admin/seat-occupancy"
    description="Fleet capacity utilization across student and faculty seat allocations per active trip."
  />
);
export default AdminSeatOccupancy;
