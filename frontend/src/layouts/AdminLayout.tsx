import React from 'react';
import { adminNavigation } from '../config/adminNavigation';
import { PortalLayout } from './PortalLayout';

export const AdminLayout: React.FC = () => {
  return <PortalLayout navigation={adminNavigation} />;
};
