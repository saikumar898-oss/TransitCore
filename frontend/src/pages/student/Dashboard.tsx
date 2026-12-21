import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bus,
  CalendarCheck,
  Clock,
  MapPin,
  QrCode,
  Route,
  Users,
} from 'lucide-react';
import { ResponsiveGrid, SectionHeader } from '../../components/common';
import {
  Card,
  DualGPSBadge,
  ProgressBar,
  StatCard,
  StatusBadge,
} from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Badge, Button } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import {
  DEMO_PASSENGERS_BUS_07,
  DEMO_ROUTES,
  DEMO_USERS,
  DEMO_VEHICLES,
} from '../../data/demoData';

export const StudentDashboard: React.FC = () => {
  const { trips, gpsRecords, attendance, notifications } = useDemoState();

  const student = DEMO_PASSENGERS_BUS_07[0]; // Aarav Sharma (22CS104)
  const vehicle = DEMO_VEHICLES.find((v) => v.id === student.assignedVehicleId)!;
  const route = DEMO_ROUTES.find((r) => r.id === student.assignedRouteId)!;
  const activeTrip = trips.find((t) => t.vehicleId === vehicle.id && t.shift === 'Morning')!;
  const gps = gpsRecords.find((g) => g.vehicleId === vehicle.id)!;
  const driver = DEMO_USERS.driver;
  const incharge = DEMO_USERS.incharge;

  const nextStop = route.stops.find((s) => s.name === student.stopName) ?? route.stops[2];
  const availableStudentSeats = Math.max(0, vehicle.studentSeats - activeTrip.occupiedStudentSeats);
  const studentAttendanceCount = attendance.filter((a) => a.passengerId === student.id).length;
  const studentNotifications = notifications.filter((n) => n.targetRoles.includes('student'));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="info" title="Demonstration Journey Data">
        Displaying synthetic demonstration data for {student.name} ({student.institutionalId}) on{' '}
        {vehicle.busNumber}. Simulated GPS locations are not live hardware telemetry.
      </Alert>

      <ResponsiveGrid columns={4}>
        <StatCard
          label="Assigned Bus"
          value={vehicle.busNumber}
          meta={`${route.code} • ${vehicle.registrationNumber}`}
          tone="info"
          icon={<Bus size={20} />}
        />
        <StatCard
          label="Next Pickup Point"
          value={nextStop.name}
          meta={`Scheduled: ${nextStop.scheduledTime} • Est: ${nextStop.estimatedTime}`}
          tone="warning"
          icon={<Clock size={20} />}
        />
        <StatCard
          label="Student Seats Available"
          value={`${availableStudentSeats} / ${vehicle.studentSeats}`}
          meta={`${activeTrip.occupiedStudentSeats} occupied on ${activeTrip.shift} trip`}
          tone={availableStudentSeats > 5 ? 'success' : 'warning'}
          icon={<Users size={20} />}
        />
        <StatCard
          label="Boarding Status"
          value={studentAttendanceCount > 0 ? 'Boarded' : 'Awaiting Pickup'}
          meta={`QR ID: ${student.qrCodeToken}`}
          tone={studentAttendanceCount > 0 ? 'success' : 'neutral'}
          icon={<CalendarCheck size={20} />}
        />
      </ResponsiveGrid>

      <ResponsiveGrid columns={2}>
        <Card
          title="Journey & Location Summary"
          subtitle={`${route.name} (${route.origin} → ${route.destination})`}
          action={<DualGPSBadge state={gps.state} />}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div
              style={{
                padding: 'var(--space-3)',
                backgroundColor: 'var(--color-dashboard-bg)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border-default)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                <MapPin size={16} color="var(--color-primary-navy)" />
                <span>Last Known Location (Demo)</span>
              </div>
              <p className="tc-body-text" style={{ marginTop: '4px' }}>
                {gps.lastKnownLocationLabel}
              </p>
              <p className="tc-supporting-text" style={{ marginTop: '2px' }}>
                Recorded at {gps.lastKnownTimestamp} • Driver accuracy ±{gps.driverStream.accuracyMeters}m
              </p>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: 'var(--space-3)',
              }}
            >
              <div>
                <div className="tc-supporting-text">Driver</div>
                <div style={{ fontWeight: 600 }}>{driver.displayName}</div>
                <div className="tc-supporting-text">{driver.phone}</div>
              </div>
              <div>
                <div className="tc-supporting-text">Bus Incharge</div>
                <div style={{ fontWeight: 600 }}>{incharge.displayName}</div>
                <div className="tc-supporting-text">{incharge.phone}</div>
              </div>
            </div>

            <ProgressBar
              label="Student Seat Occupancy"
              value={activeTrip.occupiedStudentSeats}
              max={vehicle.studentSeats}
              tone={availableStudentSeats > 5 ? 'info' : 'warning'}
            />

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <Link to="/student/my-bus">
                <Button variant="secondary" size="sm" rightIcon={<ArrowRight size={14} />}>
                  My Bus
                </Button>
              </Link>
              <Link to="/student/live-tracking">
                <Button variant="primary" size="sm" rightIcon={<ArrowRight size={14} />}>
                  Live Tracking
                </Button>
              </Link>
              <Link to="/student/routes-schedule">
                <Button variant="outline" size="sm" rightIcon={<Route size={14} />}>
                  Routes &amp; Schedule
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        <Card
          title="Route Progress Timeline"
          subtitle={`Campus ETA: ${activeTrip.estimatedArrival} (Scheduled ${activeTrip.scheduledArrival})`}
          action={
            <StatusBadge
              label={activeTrip.delayMinutes > 0 ? `+${activeTrip.delayMinutes} min delay` : 'On Time'}
              tone={activeTrip.delayMinutes > 0 ? 'warning' : 'success'}
            />
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {route.stops.map((stop) => (
              <div
                key={stop.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-control)',
                  border: '1px solid var(--color-border-subtle)',
                  backgroundColor:
                    stop.status === 'next' ? 'var(--color-soft-blue)' : 'var(--color-white)',
                }}
              >
                <div>
                  <div style={{ fontWeight: stop.status === 'next' ? 600 : 500, fontSize: '14px' }}>
                    {stop.name}
                    {stop.name === student.stopName && (
                      <Badge variant="info" className="ml-2">
                        Your Stop
                      </Badge>
                    )}
                  </div>
                  <div className="tc-supporting-text">
                    Scheduled {stop.scheduledTime} • Est. {stop.estimatedTime}
                  </div>
                </div>
                <StatusBadge
                  label={
                    stop.status === 'completed'
                      ? 'Passed'
                      : stop.status === 'next'
                        ? 'Next Stop'
                        : 'Upcoming'
                  }
                  tone={
                    stop.status === 'completed'
                      ? 'success'
                      : stop.status === 'next'
                        ? 'info'
                        : 'neutral'
                  }
                />
              </div>
            ))}
          </div>
        </Card>
      </ResponsiveGrid>

      <ResponsiveGrid columns={2}>
        <Card
          title="Demo Student QR Identity"
          subtitle="Present institutional ID or QR pass to the Bus Incharge upon boarding."
          action={
            <Link to="/student/qr-code">
              <Button variant="secondary" size="sm" leftIcon={<QrCode size={14} />}>
                Open My QR Code
              </Button>
            </Link>
          }
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              padding: 'var(--space-4)',
              backgroundColor: 'var(--color-dashboard-bg)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border-default)',
            }}
          >
            <div>
              <div className="tc-supporting-text">Passenger Token (Demo)</div>
              <div style={{ fontWeight: 700, fontSize: '18px', color: 'var(--color-primary-navy)' }}>
                {student.qrCodeToken}
              </div>
              <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
                {student.name} • {vehicle.busNumber} • {student.stopName}
              </div>
            </div>
            <Link to="/student/attendance">
              <Button variant="outline" size="sm">
                My Attendance
              </Button>
            </Link>
          </div>
        </Card>

        <Card
          title="Recent Route & Delay Notifications"
          action={
            <Link to="/student/notifications">
              <Button variant="ghost" size="sm" leftIcon={<Bell size={14} />}>
                View All
              </Button>
            </Link>
          }
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {studentNotifications.map((notif) => (
              <div
                key={notif.id}
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-control)',
                  border: '1px solid var(--color-border-default)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                  <span style={{ fontWeight: 600, fontSize: '13.5px' }}>{notif.title}</span>
                  <span className="tc-supporting-text">{notif.timestamp}</span>
                </div>
                <p className="tc-supporting-text" style={{ marginTop: '4px' }}>
                  {notif.message}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </ResponsiveGrid>

      <SectionHeader
        title="Quick Portal Navigation"
        subtitle="Jump directly to your student transportation pages."
      />
    </div>
  );
};

export default StudentDashboard;
