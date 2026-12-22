import React, { useState } from 'react';
import { QrCameraScanner } from './QrCameraScanner';
import { Alert } from '../feedback';
import { Button, Input, Select } from '../ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07 } from '../../data/demoData';
import type { DemoPassenger } from '../../types/domain';

function matchPassenger(raw: string): DemoPassenger | undefined {
  const value = raw.trim();
  if (!value) return undefined;
  return DEMO_PASSENGERS_BUS_07.find(
    (passenger) =>
      passenger.qrCodeToken === value ||
      passenger.institutionalId === value ||
      value.includes(passenger.qrCodeToken) ||
      value.includes(passenger.institutionalId)
  );
}

export const QrBoardingDesk: React.FC = () => {
  const { recordDemoBoarding } = useDemoState();
  const [selectedId, setSelectedId] = useState(DEMO_PASSENGERS_BUS_07[0].id);
  const [manualReason, setManualReason] = useState('');
  const [tokenEntry, setTokenEntry] = useState('');
  const [result, setResult] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const passenger =
    DEMO_PASSENGERS_BUS_07.find((item) => item.id === selectedId) ?? DEMO_PASSENGERS_BUS_07[0];

  const boardPassenger = (target: DemoPassenger, method: 'qr_scan' | 'manual', reason?: string) => {
    const response = recordDemoBoarding(
      target.id,
      target.name,
      target.passengerType,
      method,
      reason
    );
    setResult({ tone: response.ok ? 'success' : 'danger', text: response.message });
  };

  const handleCameraCode = (raw: string) => {
    const matched = matchPassenger(raw);
    if (!matched) {
      setResult({
        tone: 'danger',
        text: `No Bus 07 passenger matches “${raw}”. Boarding was not recorded.`,
      });
      return;
    }
    setSelectedId(matched.id);
    boardPassenger(matched, 'qr_scan');
  };

  const handleTokenSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const matched = matchPassenger(tokenEntry);
    if (!matched) {
      setResult({
        tone: 'danger',
        text: 'That token does not match a Bus 07 passenger. Boarding was not recorded.',
      });
      return;
    }
    setSelectedId(matched.id);
    setTokenEntry('');
    boardPassenger(matched, 'qr_scan');
  };

  const handleManual = () => {
    if (!manualReason.trim()) {
      setResult({
        tone: 'danger',
        text: 'Enter a manual fallback reason before verifying boarding manually.',
      });
      return;
    }
    boardPassenger(passenger, 'manual', manualReason.trim());
  };

  return (
    <div className="tc-qr-desk">
      <QrCameraScanner onCode={handleCameraCode} />
      <form onSubmit={handleTokenSubmit} className="tc-qr-desk__token">
        <Input
          label="Institutional QR token"
          value={tokenEntry}
          onChange={(event) => setTokenEntry(event.target.value)}
          placeholder="AITAM-TC-STU001"
          hint="Use this when the camera cannot decode the card. A match records a real boarding."
        />
        <Button type="submit" variant="secondary" size="sm">
          Match token
        </Button>
      </form>
      <Select
        label="Manual fallback passenger"
        value={passenger.id}
        onChange={(event) => setSelectedId(event.target.value)}
        options={DEMO_PASSENGERS_BUS_07.map((item) => ({
          value: item.id,
          label: `${item.name} (${item.institutionalId} • ${item.passengerType})`,
        }))}
      />
      <Input
        label="Manual fallback reason"
        value={manualReason}
        onChange={(event) => setManualReason(event.target.value)}
        placeholder="ID card unreadable"
      />
      {result && <Alert variant={result.tone}>{result.text}</Alert>}
      <Button variant="secondary" onClick={handleManual}>
        Manual verify {passenger.name}
      </Button>
    </div>
  );
};
