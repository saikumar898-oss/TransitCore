import React from 'react';
import { PageScaffold } from '../../components/common';

export const ForgotPassword: React.FC = () => (
  <PageScaffold
    title="Forgot Password"
    portal="Shared Utility"
    route="/forgot-password"
    description="Request a password reset link for your registered TransitCore institutional email."
  />
);
export default ForgotPassword;
