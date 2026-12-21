import React, { useState } from 'react';
import { QrCode, UserCheck } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, ProgressBar } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Badge, Button, Input, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07, DEMO_VEHICLES } from '../../data/demoData';

export const QRAttendance: React.FC = () => {
  const { trips, recordDemoBoarding } = useDemoState();
  const [selectedId, setSelectedId] = useState(DEMO_PASSENGERS_BUS_07[0].id);
  const [manualReason, setManualReason] = useState('ID card barcode unreadable');
  const [result, setResult] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const trip = trips.find((t) => t.id === 'trip-07-am')!;
  const passenger = DEMO_PASSENGERS_BUS_07.find((p) => p.id === selectedId) ?? DEMO_PASSENGERS_BUS_07[0];

  const handleAction = (method: 'qr_preview' | 'manual') => {
    const res = recordDemoBoarding(
      passenger.id,
      passenger.name,
      passenger.passengerType,
      method,
      method === 'manual' ? manualReason : undefined
    );
    setResult({ tone: res.ok ? 'success' : 'danger', text: res.message });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <Alert variant="info" title="Simulated QR Scanner">
        Camera-based ZXing scanning is not active in this UI phase. Select a Bus 07 passenger below
        to simulate QR boarding or manual verification with duplicate and capacity checks.
      </Alert>

      <ResponsiveGrid columns={2}>
        <Card
          title="QR Boarding & Manual Verification"
          action={<Badge variant="neutral">Preview Only</Badge>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <Select
              label="Select Passenger"
              value={passenger.id}
              onChange={(e) => setSelectedId(e.target.value)}
              options={DEMO_PASSENGERS_BUS_07.map((p) => ({
                value: p.id,
                label: `${p.name} (${p.institutionalId} • ${p.passengerType})`,
              }))}
            />
            <Input
              label="Manual Fallback Reason"
              value={manualReason}
              onChange={(e) => setManualReason(e.target.value)}
            />
            {result && <Alert variant={result.tone}>{result.text}</Alert>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              <Button
                variant="primary"
                leftIcon={<QrCode size={16} />}
                onClick={() => handleAction('qr_preview')}
              >
                Simulate QR Scan ({passenger.qrCodeToken})
              </Button>
              <Button
                variant="secondary"
                leftIcon={<UserCheck size={16} />}
                onClick={() => handleAction('manual')}
              >
                Manual Verify
              </Button>
            </div>
          </div>
        </Card>

        <Card title="Live Capacity Guard (Bus 07)" subtitle="Separate student & faculty allocations">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <ProgressBar
              label={`Student Seats: ${trip.occupiedStudentSeats} / ${vehicle.studentSeats}`}
              value={trip.occupiedStudentSeats}
              max={vehicle.studentSeats}
              tone={trip.occupiedStudentSeats >= vehicle.studentSeats ? 'danger' : 'info'}
            />
            <ProgressBar
              label={`Faculty Seats (incl. Incharge): ${trip.occupiedFacultySeats} / ${vehicle.facultySeats}`}
              value={trip.occupiedFacultySeats}
              max={vehicle.facultySeats}
              tone={trip.occupiedFacultySeats >= vehicle.facultySeats ? 'danger' : 'success'}
            />
          </div>
        </Card>
      </ResponsiveGrid>
    </div>
  );
};

export default QRAttendance;
