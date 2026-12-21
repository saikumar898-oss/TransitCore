import { Navigate, Route } from 'react-router-dom';
import { DriverLayout } from '../layouts/DriverLayout';
import AssignedVehicle from '../pages/driver/AssignedVehicle';
import DriverDashboard from '../pages/driver/Dashboard';
import GPSSharing from '../pages/driver/GPSSharing';
import MaintenanceBreakdown from '../pages/driver/MaintenanceBreakdown';
import DriverProfile from '../pages/driver/MyProfile';
import DriverNotifications from '../pages/driver/Notifications';
import DriverRoutesSchedule from '../pages/driver/RoutesSchedule';
import DriverSettings from '../pages/driver/Settings';
import DriverTripManagement from '../pages/driver/TripManagement';
import VehicleInspection from '../pages/driver/VehicleInspection';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export const DriverRoutes = (
  <Route path="/driver" element={<ProtectedRoute />}>
    <Route element={<RoleRoute allowedRoles={['driver']} />}>
      <Route element={<DriverLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DriverDashboard />} />
        <Route path="assigned-vehicle" element={<AssignedVehicle />} />
        <Route path="routes-schedule" element={<DriverRoutesSchedule />} />
        <Route path="trips" element={<DriverTripManagement />} />
        <Route path="gps-sharing" element={<GPSSharing />} />
        <Route path="vehicle-inspection" element={<VehicleInspection />} />
        <Route path="maintenance" element={<MaintenanceBreakdown />} />
        <Route path="notifications" element={<DriverNotifications />} />
        <Route path="profile" element={<DriverProfile />} />
        <Route path="settings" element={<DriverSettings />} />
      </Route>
    </Route>
  </Route>
);
