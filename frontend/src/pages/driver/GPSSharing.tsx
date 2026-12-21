import React from 'react';
import { PageScaffold } from '../../components/common';

export const GPSSharing: React.FC = () => (
  <PageScaffold
    title="GPS Sharing"
    portal="Driver Portal"
    route="/driver/gps-sharing"
    description="Foreground browser geolocation stream status, accuracy, and connectivity state for active trips."
  />
);
export default GPSSharing;
