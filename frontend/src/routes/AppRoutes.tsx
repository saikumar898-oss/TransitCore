import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import AccessDenied from '../pages/shared/AccessDenied';
import ForgotPassword from '../pages/shared/ForgotPassword';
import NotFound from '../pages/shared/NotFound';
import Offline from '../pages/shared/Offline';
import ResetPassword from '../pages/shared/ResetPassword';
import { AdminRoutes } from './AdminRoutes';
import { DriverRoutes } from './DriverRoutes';
import { InchargeRoutes } from './InchargeRoutes';
import { PublicRoutes } from './PublicRoutes';
import { StudentRoutes } from './StudentRoutes';

export const AppRoutes: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {PublicRoutes}
        {StudentRoutes}
        {DriverRoutes}
        {InchargeRoutes}
        {AdminRoutes}

        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/access-denied" element={<AccessDenied />} />
        <Route path="/offline" element={<Offline />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};
