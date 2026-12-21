import React from 'react';
import { PageScaffold } from '../../components/common';

export const DualGPSVerification: React.FC = () => (
  <PageScaffold
    title="Dual GPS Verification"
    portal="Transport Admin Portal"
    route="/admin/gps-verification"
    description="Audit driver vs. bus incharge GPS stream comparison, discrepancies, and verification states."
  />
);
export default DualGPSVerification;
