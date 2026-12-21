import React from 'react';
import { driverNavigation } from '../config/driverNavigation';
import { PortalLayout } from './PortalLayout';

export const DriverLayout: React.FC = () => {
  return <PortalLayout navigation={driverNavigation} />;
};
