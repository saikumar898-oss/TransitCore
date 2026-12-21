import React from 'react';
import { PageScaffold } from '../../components/common';

export const LiveTrackingVerification: React.FC = () => (
  <PageScaffold
    title="Live Tracking & GPS Verification"
    portal="Bus Incharge Portal"
    route="/incharge/live-tracking"
    description="Independent Incharge GPS sharing paired with Driver GPS comparison and verification state."
  />
);
export default LiveTrackingVerification;
