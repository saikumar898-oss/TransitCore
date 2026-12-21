import React from 'react';
import { PageScaffold } from '../../components/common';

export const VehicleInspection: React.FC = () => (
  <PageScaffold
    title="Vehicle Inspection"
    portal="Driver Portal"
    route="/driver/vehicle-inspection"
    description="Mandatory pre-trip safety checklist covering engine, brakes, tyres, fuel, lights, and battery."
  />
);
export default VehicleInspection;
