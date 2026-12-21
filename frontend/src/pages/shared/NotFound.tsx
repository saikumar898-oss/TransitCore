import React from 'react';
import { PageScaffold } from '../../components/common';

export const NotFound: React.FC = () => (
  <PageScaffold
    title="Page Not Found"
    portal="Shared Utility"
    route="*"
    description="The requested TransitCore page could not be found or has been moved."
  />
);
export default NotFound;
