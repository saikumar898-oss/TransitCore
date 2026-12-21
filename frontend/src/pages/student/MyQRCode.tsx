import React from 'react';
import { QrCode } from 'lucide-react';
import { Card, StatusBadge } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07, DEMO_ROUTES, DEMO_VEHICLES } from '../../data/demoData';

export const MyQRCode: React.FC = () => {
  const { attendance } = useDemoState();
  const student = DEMO_PASSENGERS_BUS_07[0];
  const vehicle = DEMO_VEHICLES.find((v) => v.id === student.assignedVehicleId)!;
  const route = DEMO_ROUTES.find((r) => r.id === student.assignedRouteId)!;
  const isBoarded = attendance.some((a) => a.passengerId === student.id);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', maxWidth: '640px' }}>
      <Alert variant="info" title="Institutional ID Pass">
        Students do not need a smartphone to board. Your Bus Incharge can scan your printed
        institutional ID card or use manual fallback verification.
      </Alert>

      <Card
        title="Demo Passenger QR Identity"
        subtitle={`${student.name} (${student.institutionalId})`}
        action={
          <StatusBadge
            label={isBoarded ? 'Boarded Today' : 'Ready for Scan'}
            tone={isBoarded ? 'success' : 'info'}
          />
        }
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 'var(--space-4)',
            padding: 'var(--space-6)',
            backgroundColor: 'var(--color-dashboard-bg)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border-default)',
          }}
        >
          <div
            style={{
              width: '140px',
              height: '140px',
              backgroundColor: 'var(--color-white)',
              border: '1px solid var(--color-border-default)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-primary-navy)',
            }}
          >
            <QrCode size={96} strokeWidth={1.5} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--color-primary-navy)' }}>
              {student.qrCodeToken}
            </div>
            <div className="tc-supporting-text" style={{ marginTop: '4px' }}>
              {vehicle.busNumber} • {route.code} ({student.stopName})
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default MyQRCode;
