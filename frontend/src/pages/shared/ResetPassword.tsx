import React from 'react';
import { PageScaffold } from '../../components/common';

export const ResetPassword: React.FC = () => (
  <PageScaffold
    title="Reset Password"
    portal="Shared Utility"
    route="/reset-password"
    description="Set a new password for your TransitCore account using a verified reset token."
  />
);
export default ResetPassword;
