import React, { useEffect, useRef, useState } from 'react';
import { Button } from '../ui';

type BarcodeDetectorInstance = {
  detect: (source: CanvasImageSource) => Promise<Array<{ rawValue?: string }>>;
};

type BarcodeDetectorCtor = new (options: { formats: string[] }) => BarcodeDetectorInstance;

function getBarcodeDetector(): BarcodeDetectorCtor | null {
  const candidate = (window as Window & { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  return typeof candidate === 'function' ? candidate : null;
}

export interface QrCameraScannerProps {
  onCode: (value: string) => void;
  disabled?: boolean;
}

/**
 * Reads a QR code from the device camera. A failed or denied camera never records boarding.
 */
export const QrCameraScanner: React.FC<QrCameraScannerProps> = ({ onCode, disabled = false }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onCodeRef = useRef(onCode);
  onCodeRef.current = onCode;
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState('Camera is off.');

  useEffect(() => {
    if (!running) return;
    let stream: MediaStream | null = null;
    let stopped = false;
    let timer = 0;

    const release = () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    };

    const start = async () => {
      const Detector = getBarcodeDetector();
      if (!Detector) {
        setError('This browser cannot decode a live QR image. Use the token field. Nothing was boarded.');
        setRunning(false);
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Camera access is unavailable. Nothing was boarded.');
        setRunning(false);
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: 'environment' } },
        });
      } catch {
        setError('Camera permission was denied or no camera was found. Nothing was boarded.');
        setRunning(false);
        return;
      }
      const video = videoRef.current;
      if (!video || stopped) {
        release();
        return;
      }
      video.srcObject = stream;
      try {
        await video.play();
      } catch {
        setError('The camera preview could not start. Nothing was boarded.');
        setRunning(false);
        return;
      }
      const detector = new Detector({ formats: ['qr_code'] });
      setStatus('Point the camera at the institutional ID QR code.');
      const scan = async () => {
        if (stopped) return;
        if (video.readyState >= 2) {
          try {
            const codes = await detector.detect(video);
            const value = codes[0]?.rawValue?.trim();
            if (value) {
              setStatus('Code read. Checking the passenger record.');
              onCodeRef.current(value);
              setRunning(false);
              return;
            }
          } catch {
            /* Skip a frame that is not ready to decode. */
          }
        }
        timer = window.setTimeout(() => {
          void scan();
        }, 220);
      };
      void scan();
    };

    void start();
    return release;
  }, [running]);

  return (
    <div className="tc-qr-scanner">
      <video
        ref={videoRef}
        className="tc-qr-scanner__video"
        muted
        playsInline
        aria-label="QR camera preview"
      />
      <p className="tc-supporting-text" role="status">
        {error ?? status}
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button
          type="button"
          size="sm"
          variant="primary"
          disabled={disabled || running}
          onClick={() => {
            setError(null);
            setRunning(true);
          }}
        >
          {running ? 'Scanning…' : 'Open camera scanner'}
        </Button>
        {running && (
          <Button type="button" size="sm" variant="secondary" onClick={() => setRunning(false)}>
            Stop camera
          </Button>
        )}
      </div>
    </div>
  );
};
