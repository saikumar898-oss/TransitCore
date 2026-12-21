import { Navigate, Route } from 'react-router-dom';
import { StudentLayout } from '../layouts/StudentLayout';
import StudentDashboard from '../pages/student/Dashboard';
import FeedbackComplaints from '../pages/student/FeedbackComplaints';
import StudentLiveTracking from '../pages/student/LiveTracking';
import MyAttendance from '../pages/student/MyAttendance';
import MyBus from '../pages/student/MyBus';
import StudentProfile from '../pages/student/MyProfile';
import MyQRCode from '../pages/student/MyQRCode';
import StudentNotifications from '../pages/student/Notifications';
import StudentRoutesSchedule from '../pages/student/RoutesSchedule';
import StudentSettings from '../pages/student/Settings';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export const StudentRoutes = (
  <Route path="/student" element={<ProtectedRoute />}>
    <Route element={<RoleRoute allowedRoles={['student']} />}>
      <Route element={<StudentLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="my-bus" element={<MyBus />} />
        <Route path="live-tracking" element={<StudentLiveTracking />} />
        <Route path="routes-schedule" element={<StudentRoutesSchedule />} />
        <Route path="attendance" element={<MyAttendance />} />
        <Route path="qr-code" element={<MyQRCode />} />
        <Route path="notifications" element={<StudentNotifications />} />
        <Route path="feedback" element={<FeedbackComplaints />} />
        <Route path="profile" element={<StudentProfile />} />
        <Route path="settings" element={<StudentSettings />} />
      </Route>
    </Route>
  </Route>
);
