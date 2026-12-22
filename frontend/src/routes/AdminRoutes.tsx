import { Navigate, Route } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout';
import AllUsers from '../pages/admin/AllUsers';
import AttendanceManagement from '../pages/admin/AttendanceManagement';
import BusIncharges from '../pages/admin/BusIncharges';
import AdminDashboard from '../pages/admin/Dashboard';
import Drivers from '../pages/admin/Drivers';
import DualGPSVerification from '../pages/admin/DualGPSVerification';
import FleetManagement from '../pages/admin/FleetManagement';
import IncidentsEmergency from '../pages/admin/IncidentsEmergency';
import IntelligentRecovery from '../pages/admin/IntelligentRecovery';
import LiveFleetTracking from '../pages/admin/LiveFleetTracking';
import AdminNotifications from '../pages/admin/Notifications';
import ReportsAnalytics from '../pages/admin/ReportsAnalytics';
import FleetIntelligence from '../pages/admin/FleetIntelligence';
import RoutesStops from '../pages/admin/RoutesStops';
import AdminSeatOccupancy from '../pages/admin/SeatOccupancy';
import StudentsFaculty from '../pages/admin/StudentsFaculty';
import SystemSettings from '../pages/admin/SystemSettings';
import TripScheduling from '../pages/admin/TripScheduling';
import VehicleMaintenance from '../pages/admin/VehicleMaintenance';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export const AdminRoutes = (
  <Route path="/admin" element={<ProtectedRoute />}>
    <Route element={<RoleRoute allowedRoles={['admin']} />}>
      <Route element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AllUsers />} />
        <Route path="passengers" element={<StudentsFaculty />} />
        <Route path="drivers" element={<Drivers />} />
        <Route path="incharges" element={<BusIncharges />} />
        <Route path="fleet" element={<FleetManagement />} />
        <Route path="routes" element={<RoutesStops />} />
        <Route path="trip-scheduling" element={<TripScheduling />} />
        <Route path="live-tracking" element={<LiveFleetTracking />} />
        <Route path="gps-verification" element={<DualGPSVerification />} />
        <Route path="attendance" element={<AttendanceManagement />} />
        <Route path="seat-occupancy" element={<AdminSeatOccupancy />} />
        <Route path="maintenance" element={<VehicleMaintenance />} />
        <Route path="incidents" element={<IncidentsEmergency />} />
        <Route path="recovery" element={<IntelligentRecovery />} />
        <Route path="reports" element={<ReportsAnalytics />} />
        <Route path="intelligence" element={<FleetIntelligence />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="settings" element={<SystemSettings />} />
      </Route>
    </Route>
  </Route>
);
