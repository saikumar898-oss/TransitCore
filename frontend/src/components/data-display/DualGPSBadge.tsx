import React from 'react';
import { StatusBadge } from './StatusBadge';
import type { GPSTrackingState } from '../../types/domain';
import type { ToneVariant } from '../../types/ui';

const GPS_META: Record<GPSTrackingState, { label: string; tone: ToneVariant }> = {
  dual_consistent: { label: 'Dual GPS Verified', tone: 'success' },
  single_source: { label: 'Single-Source Tracking', tone: 'info' },
  location_mismatch: { label: 'Location Mismatch', tone: 'warning' },
  offline: { label: 'Offline (Last Known)', tone: 'danger' },
};

export interface DualGPSBadgeProps {
  state: GPSTrackingState;
}

export const DualGPSBadge: React.FC<DualGPSBadgeProps> = ({ state }) => {
  const meta = GPS_META[state];
  return <StatusBadge label={meta.label} tone={meta.tone} />;
};
