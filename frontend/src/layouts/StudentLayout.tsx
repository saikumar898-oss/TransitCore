import React from 'react';
import { studentNavigation } from '../config/studentNavigation';
import { PortalLayout } from './PortalLayout';

export const StudentLayout: React.FC = () => {
  return <PortalLayout navigation={studentNavigation} />;
};
