import React from 'react';
import { PageScaffold } from '../../components/common';

export const AccessDenied: React.FC = () => (
  <PageScaffold
    title="Access Denied"
    portal="Shared Utility"
    route="/access-denied"
    description="Your current role does not have permission to view the requested portal or resource."
  />
);
export default AccessDenied;
