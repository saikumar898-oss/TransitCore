import React from 'react';
import { PageScaffold } from '../../components/common';

export const StudentLiveTracking: React.FC = () => (
  <PageScaffold
    title="Live Tracking"
    portal="Student Portal"
    route="/student/live-tracking"
    description="Real-time Dual GPS verified bus location, upcoming stops, and last-known coordinates if offline."
    sections={[
      { title: 'Verified Bus Marker', summary: 'Displays Dual GPS Verified, Single Source, Unverified, or Offline tracking state.' },
      { title: 'Upcoming Stops & ETA', summary: 'Remaining route stops with updated arrival estimates.' },
    ]}
  />
);
export default StudentLiveTracking;
