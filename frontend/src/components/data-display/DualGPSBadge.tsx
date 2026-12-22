import React from 'react';
import { StatusBadge } from './StatusBadge';
import type { DualGpsVerificationStatus } from '../../services/gpsService';
import type { GPSTrackingState } from '../../types/domain';
import type { ToneVariant } from '../../types/ui';

const GPS_META: Record<GPSTrackingState | DualGpsVerificationStatus, { label: string; tone: ToneVariant }> = {
  dual_consistent: { label: 'Dual GPS Verified', tone: 'success' },
  single_source: { label: 'Single-Source Tracking', tone: 'info' },
  location_mismatch: { label: 'Location Mismatch', tone: 'warning' },
  offline: { label: 'Offline (Last Known)', tone: 'danger' },
  DUAL_VERIFIED: { label: 'DUAL VERIFIED', tone: 'success' },
  DRIVER_ONLY: { label: 'DRIVER ONLY', tone: 'info' },
  INCHARGE_ONLY: { label: 'INCHARGE ONLY', tone: 'info' },
  GPS_MISMATCH: { label: 'GPS MISMATCH', tone: 'warning' },
  STALE_LOCATION: { label: 'STALE LOCATION', tone: 'warning' },
  OFFLINE: { label: 'OFFLINE', tone: 'danger' },
  TRACKING_STOPPED: { label: 'TRACKING STOPPED', tone: 'neutral' },
};

export interface DualGPSBadgeProps {
  state: GPSTrackingState | DualGpsVerificationStatus;
}

export const DualGPSBadge: React.FC<DualGPSBadgeProps> = ({ state }) => {
  const meta = GPS_META[state];
  return <StatusBadge label={meta.label} tone={meta.tone} />;
};
