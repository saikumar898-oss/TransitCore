import React from 'react';
import { DualGPSBadge, ProgressBar } from '../../components/data-display';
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
  const myAttendance = attendance.filter((a) => a.passengerId === student.id);
  const studentNotifications = notifications.filter((n) => n.targetRoles.includes('student'));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Journey Corridor Strip */}
      <section className="tc-ops-surface" aria-label="Assigned bus journey summary">
        <div
          style={{
            padding: '18px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
              {vehicle.busNumber} ({vehicle.registrationNumber}) • {route.code} {route.name} • Demo Data
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap', marginTop: '6px' }}>
              <span className="tc-tabular" style={{ fontSize: '28px', fontWeight: 700, color: 'var(--color-primary-navy)', lineHeight: 1.1 }}>
                {nextStop.estimatedTime}
              </span>
              <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                Est. arrival at {nextStop.name} (Your Stop)
              </span>
              <span className="tc-supporting-text tc-tabular">
                Scheduled {nextStop.scheduledTime}
                {activeTrip.delayMinutes > 0 ? ` • +${activeTrip.delayMinutes} min delay` : ' • On time'}
              </span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <DualGPSBadge state={gps.state} />
            <div className="tc-supporting-text" style={{ marginTop: '6px' }}>
              {gps.state === 'offline'
                ? `Last known: ${gps.lastKnownLocationLabel} (${gps.lastKnownTimestamp})`
                : `${gps.lastKnownLocationLabel} • ${gps.lastKnownTimestamp}`}
            </div>
          </div>
        </div>

        <div className="tc-corridor-strip" aria-label="Route corridor progress">
          {route.stops.map((stop, idx) => (
            <React.Fragment key={stop.id}>
              {idx > 0 && <span className="tc-corridor-line" aria-hidden="true" />}
              <span
                className={`tc-corridor-node ${
                  stop.name === student.stopName || stop.status === 'next' ? 'tc-corridor-node--active' : ''
                }`}
              >
                <span
                  className={`tc-stop-dot ${
                    stop.status === 'completed'
                      ? 'tc-stop-dot--passed'
                      : stop.status === 'next'
                        ? 'tc-stop-dot--next'
                        : ''
                  }`}
                />
                <span>{stop.name}</span>
              </span>
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Asymmetric 62 / 38 Split */}
      <div className="tc-layout-student">
        {/* Left: Connected Stop Timeline + Boarding History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Stop-by-Stop Journey Timeline</h2>
              <span className="tc-supporting-text tc-tabular">
                Campus ETA: {activeTrip.estimatedArrival}
              </span>
            </div>
            <div className="tc-ops-surface__body">
              <div className="tc-stop-timeline">
                {route.stops.map((stop) => {
                  const isMine = stop.name === student.stopName;
                  return (
                    <div key={stop.id} className="tc-stop-item">
                      <span className="tc-tabular" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        {stop.estimatedTime}
                      </span>
                      <span
                        className={`tc-stop-dot ${
                          stop.status === 'completed'
                            ? 'tc-stop-dot--passed'
                            : stop.status === 'next'
                              ? 'tc-stop-dot--next'
                              : ''
                        }`}
                      />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: isMine ? 700 : 500, color: isMine ? 'var(--color-primary-navy)' : 'var(--color-text-primary)' }}>
                          {stop.name} {isMine ? '(Your Pickup Stop)' : ''}
                        </div>
                        <div className="tc-supporting-text tc-tabular">
                          Scheduled {stop.scheduledTime}
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: '12.5px',
                          fontWeight: 600,
                          color:
                            stop.status === 'completed'
                              ? 'var(--color-status-success)'
                              : stop.status === 'next'
                                ? 'var(--color-primary-navy)'
                                : 'var(--color-text-muted)',
                        }}
                      >
                        {stop.status === 'completed' ? 'Passed' : stop.status === 'next' ? 'Next' : 'Upcoming'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="tc-ops-surface">
            <div className="tc-ops-surface__head">
              <h2 className="tc-ops-surface__title">Recent Boarding Attendance (Demo)</h2>
              <span className="tc-supporting-text">{student.institutionalId}</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="tc-table">
                <thead>
                  <tr>
                    <th>Trip</th>
                    <th>Method</th>
                    <th>Boarded At</th>
                    <th>Sync</th>
                  </tr>
                </thead>
                <tbody>
                  {myAttendance.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="tc-supporting-text">
                        Awaiting boarding scan on {activeTrip.shift} trip.
                      </td>
                    </tr>
                  ) : (
                    myAttendance.map((rec) => (
                      <tr key={rec.id}>
                        <td className="tc-tabular">{rec.tripId}</td>
                        <td>{rec.method === 'qr_preview' ? 'QR Scan' : `Manual (${rec.reason ?? 'Fallback'})`}</td>
                        <td className="tc-tabular">{rec.boardedAt}</td>
                        <td style={{ color: rec.syncStatus === 'synced' ? 'var(--color-status-success)' : 'var(--color-status-warning-text)', fontWeight: 600 }}>
                          {rec.syncStatus === 'synced' ? 'Synced' : 'Pending Offline'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right: Boarding Pass, Seat Capacity, Staff, Alerts */}
        <aside className="tc-ops-surface" aria-label="Boarding pass and trip details">
          <div className="tc-ops-surface__head">
            <h2 className="tc-ops-surface__title">Passenger Boarding Pass</h2>
            <span
              style={{
                fontSize: '12.5px',
                fontWeight: 600,
                color: myAttendance.length > 0 ? 'var(--color-status-success)' : 'var(--color-primary-navy)',
              }}
            >
              {myAttendance.length > 0 ? 'Boarded Today' : 'Awaiting Pickup'}
            </span>
          </div>

          <div className="tc-ops-surface__body" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <div className="tc-supporting-text">Institutional QR Identifier (Demo)</div>
              <div className="tc-tabular" style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary-navy)', marginTop: '2px' }}>
                {student.qrCodeToken}
              </div>
              <div className="tc-supporting-text" style={{ marginTop: '2px' }}>
                {student.name} • {student.department}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13.5px' }}>
                <span style={{ fontWeight: 600 }}>Student Seat Availability</span>
                <span className="tc-tabular" style={{ fontWeight: 700 }}>
                  {availableStudentSeats} of {vehicle.studentSeats} open
                </span>
              </div>
              <ProgressBar
                value={activeTrip.occupiedStudentSeats}
                max={vehicle.studentSeats}
                showValue={false}
                tone={availableStudentSeats > 5 ? 'info' : 'warning'}
              />
            </div>

            <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>Assigned Bus Staff</div>
              <div className="tc-ops-row">
                <span className="tc-supporting-text">Driver</span>
                <span style={{ fontSize: '13.5px', fontWeight: 500 }}>{driver.displayName} • {driver.phone}</span>
              </div>
              <div className="tc-ops-row">
                <span className="tc-supporting-text">Bus Incharge</span>
                <span style={{ fontSize: '13.5px', fontWeight: 500 }}>{incharge.displayName} • {incharge.phone}</span>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '16px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '8px' }}>Route &amp; Delay Notices</div>
              {studentNotifications.map((n) => (
                <div key={n.id} className="tc-ops-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
                  <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{n.title}</div>
                  <div className="tc-supporting-text">{n.message}</div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default StudentDashboard;
