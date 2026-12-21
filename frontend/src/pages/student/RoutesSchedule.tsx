import React from 'react';
import { PageScaffold } from '../../components/common';

export const StudentRoutesSchedule: React.FC = () => (
  <PageScaffold
    title="Routes & Schedule"
    portal="Student Portal"
    route="/student/routes-schedule"
    description="Complete campus bus routes, ordered stop list, and morning/evening departure schedules."
    sections={[
      { title: 'Assigned Route Stops', summary: 'Ordered pickup and drop-off stops with scheduled arrival offsets.' },
      { title: 'Daily Timings', summary: 'Morning and return trip schedules for your route.' },
    ]}
  />
);
export default StudentRoutesSchedule;
