import { Navigate, Route } from 'react-router-dom';
import { InchargeLayout } from '../layouts/InchargeLayout';
import AssignedBus from '../pages/incharge/AssignedBus';
import AttendanceRecords from '../pages/incharge/AttendanceRecords';
import InchargeDashboard from '../pages/incharge/Dashboard';
import IncidentDelayReporting from '../pages/incharge/IncidentDelayReporting';
import LiveTrackingVerification from '../pages/incharge/LiveTrackingVerification';
import InchargeNotifications from '../pages/incharge/Notifications';
import OfflineSync from '../pages/incharge/OfflineSync';
import PassengerList from '../pages/incharge/PassengerList';
import ProfileSettings from '../pages/incharge/ProfileSettings';
import QRAttendance from '../pages/incharge/QRAttendance';
import InchargeSeatOccupancy from '../pages/incharge/SeatOccupancy';
import InchargeTripManagement from '../pages/incharge/TripManagement';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export const InchargeRoutes = (
  <Route path="/incharge" element={<ProtectedRoute />}>
    <Route element={<RoleRoute allowedRoles={['incharge']} />}>
      <Route element={<InchargeLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<InchargeDashboard />} />
        <Route path="assigned-bus" element={<AssignedBus />} />
        <Route path="trips" element={<InchargeTripManagement />} />
        <Route path="live-tracking" element={<LiveTrackingVerification />} />
        <Route path="passengers" element={<PassengerList />} />
        <Route path="qr-attendance" element={<QRAttendance />} />
        <Route path="attendance" element={<AttendanceRecords />} />
        <Route path="seat-occupancy" element={<InchargeSeatOccupancy />} />
        <Route path="incidents" element={<IncidentDelayReporting />} />
        <Route path="offline-sync" element={<OfflineSync />} />
        <Route path="notifications" element={<InchargeNotifications />} />
        <Route path="profile-settings" element={<ProfileSettings />} />
      </Route>
    </Route>
  </Route>
);
