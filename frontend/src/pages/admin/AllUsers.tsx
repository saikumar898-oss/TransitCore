import React from 'react';
import { PageScaffold } from '../../components/common';

export const AllUsers: React.FC = () => (
  <PageScaffold
    title="All Users"
    portal="Transport Admin Portal"
    route="/admin/users"
    description="Register, search, and manage user accounts and verified roles across the TransitCore platform."
  />
);
export default AllUsers;
