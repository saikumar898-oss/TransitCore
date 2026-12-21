import React from 'react';
import { PageScaffold } from '../../components/common';

export const DriverRoutesSchedule: React.FC = () => (
  <PageScaffold
    title="Routes & Schedule"
    portal="Driver Portal"
    route="/driver/routes-schedule"
    description="Assigned route path, ordered bus stops, and daily trip departure/arrival timings."
  />
);
export default DriverRoutesSchedule;
