import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, QrCode, UserCheck } from 'lucide-react';
import { ResponsiveGrid } from '../../components/common';
import { Card, ProgressBar } from '../../components/data-display';
import { Alert } from '../../components/feedback';
import { Badge, Button, Input, Select } from '../../components/ui';
import { useDemoState } from '../../context/DemoStateContext';
import { DEMO_PASSENGERS_BUS_07, DEMO_VEHICLES } from '../../data/demoData';

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<Array<{ rawValue?: string }>>;
}

declare global {
  interface Window {
    BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  }
}

export const QRAttendance: React.FC = () => {
  const { trips, recordDemoBoarding } = useDemoState();
  const [selectedId, setSelectedId] = useState(DEMO_PASSENGERS_BUS_07[0].id);
  const [qrTokenInput, setQrTokenInput] = useState('');
  const [manualReason, setManualReason] = useState('ID card barcode unreadable');
  const [result, setResult] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const barcodeSupported = typeof window !== 'undefined' && typeof window.BarcodeDetector === 'function';

  const vehicle = DEMO_VEHICLES.find((v) => v.id === 'veh-07')!;
  const trip = trips.find((t) => t.id === 'trip-07-am')!;
  const passenger = DEMO_PASSENGERS_BUS_07.find((p) => p.id === selectedId) ?? DEMO_PASSENGERS_BUS_07[0];

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const processQrToken = useCallback(
    (rawToken: string) => {
      const normalized = rawToken.trim().toUpperCase();
      const matched = DEMO_PASSENGERS_BUS_07.find(
        (p) =>
          p.qrCodeToken.toUpperCase() === normalized ||
          p.institutionalId.toUpperCase() === normalized
      );
      if (!matched) {
        setResult({
          tone: 'danger',
          text: `Unrecognized QR token "${rawToken}". Passenger is not assigned to Bus 07.`,
        });
        return;
      }
      setSelectedId(matched.id);
      const res = recordDemoBoarding(
        matched.id,
        matched.name,
        matched.passengerType,
        'qr_preview'
      );
      setResult({ tone: res.ok ? 'success' : 'danger', text: res.message });
    },
    [recordDemoBoarding]
  );

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera access is not supported in this browser context.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      if (barcodeSupported && window.BarcodeDetector) {
        const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
        let lastDetected = '';
        let lastAt = 0;

        const scanFrame = async () => {
          if (!videoRef.current || !streamRef.current) return;
          if (videoRef.current.readyState >= 2) {
            try {
              const codes = await detector.detect(videoRef.current);
              const raw = codes[0]?.rawValue?.trim();
              const now = Date.now();
              if (raw && (raw !== lastDetected || now - lastAt > 3000)) {
                lastDetected = raw;
                lastAt = now;
                setQrTokenInput(raw);
                processQrToken(raw);
              }
            } catch {
              // Ignore transient frame decode errors
            }
          }
          rafRef.current = window.requestAnimationFrame(scanFrame);
        };
        rafRef.current = window.requestAnimationFrame(scanFrame);
      } else {
        setCameraError(
          'Live camera preview is active, but native BarcodeDetector is unavailable in this browser. Enter the QR token below to verify.'
        );
      }
    } catch (err) {
      stopCamera();
      setCameraError(
        err instanceof Error
          ? `Camera permission or hardware error: ${err.message}`
          : 'Unable to access device camera.'
      );
    }
  };

  const handleManualAction = () => {
    if (!manualReason.trim()) {
      setResult({ tone: 'danger', text: 'Manual verification requires a documented reason.' });
      return;
    }
    const res = recordDemoBoarding(
      passenger.id,
      passenger.name,
      passenger.passengerType,
      'manual',
      manualReason.trim()
    );
    setResult({ tone: res.ok ? 'success' : 'danger', text: res.message });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <ResponsiveGrid columns={2}>
        <Card
          title="Camera QR Scanner"
          subtitle="Real device camera stream with duplicate & capacity validation"
          action={<Badge variant={cameraActive ? 'success' : 'neutral'}>{cameraActive ? 'Camera Live' : 'Standby'}</Badge>}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div
              className="tc-camera-viewport"
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 10',
                backgroundColor: '#0B1525',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <video
                ref={videoRef}
                muted
                playsInline
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: cameraActive ? 'block' : 'none',
                }}
              />
              {!cameraActive && (
                <div style={{ color: '#CBD5E1', textAlign: 'center', padding: '16px', fontSize: '13px' }}>
                  <QrCode size={28} style={{ marginBottom: '8px', opacity: 0.8 }} />
                  <div>Start the camera to scan a passenger institutional QR pass.</div>
                </div>
              )}
            </div>

            {cameraError && <Alert variant="warning">{cameraError}</Alert>}

            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              {!cameraActive ? (
                <Button variant="primary" leftIcon={<Camera size={16} />} onClick={startCamera}>
                  Start Camera Scanner
                </Button>
              ) : (
                <Button variant="danger" leftIcon={<CameraOff size={16} />} onClick={stopCamera}>
                  Stop Camera
                </Button>
              )}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <Input
                  label="Verify QR Token / Institutional ID"
                  placeholder="e.g. AITAM-TC-STU001 or STU001"
                  value={qrTokenInput}
                  onChange={(e) => setQrTokenInput(e.target.value)}
                />
              </div>
              <Button
                variant="outline"
                onClick={() => processQrToken(qrTokenInput)}
                disabled={!qrTokenInput.trim()}
              >
                Verify Token
              </Button>
            </div>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <Card title="Manual Verification Fallback" subtitle="Audited fallback when QR pass is unreadable">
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
              <div>
                <Button
                  variant="secondary"
                  leftIcon={<UserCheck size={16} />}
                  onClick={handleManualAction}
                >
                  Manual Verify Passenger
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
        </div>
      </ResponsiveGrid>
    </div>
  );
};

export default QRAttendance;
