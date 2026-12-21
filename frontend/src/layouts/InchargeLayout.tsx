import React from 'react';
import { inchargeNavigation } from '../config/inchargeNavigation';
import { PortalLayout } from './PortalLayout';

export const InchargeLayout: React.FC = () => {
  return <PortalLayout navigation={inchargeNavigation} />;
};
