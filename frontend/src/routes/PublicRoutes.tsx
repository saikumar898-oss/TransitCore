import { Navigate, Route } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import Home from '../pages/public/Home';
import Login from '../pages/public/Login';
import DevAccess from '../pages/shared/DevAccess';

export const PublicRoutes = (
  <>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<Navigate to="/#about" replace />} />
      <Route path="/features" element={<Navigate to="/#features" replace />} />
      <Route path="/how-it-works" element={<Navigate to="/#how-it-works" replace />} />
      <Route path="/contact" element={<Navigate to="/#contact" replace />} />
    </Route>
    <Route path="/login" element={<Login />} />
    {import.meta.env.DEV && <Route path="/dev-access" element={<DevAccess />} />}
  </>
);
