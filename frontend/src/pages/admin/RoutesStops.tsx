import React from 'react';
import { PageScaffold } from '../../components/common';

export const RoutesStops: React.FC = () => (
  <PageScaffold
    title="Routes & Stops"
    portal="Transport Admin Portal"
    route="/admin/routes"
    description="Create and maintain campus bus routes, ordered stops, coordinates, and scheduled offsets."
  />
);
export default RoutesStops;
