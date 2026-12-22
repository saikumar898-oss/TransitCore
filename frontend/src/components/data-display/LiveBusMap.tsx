import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { DualGpsVerificationStatus } from '../../services/gpsService';

export interface LiveMapMarker {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  headingDeg?: number | null;
  status: DualGpsVerificationStatus;
}

export interface LiveBusMapProps {
  markers: LiveMapMarker[];
  title?: string;
  routeCoordinates?: Array<{ lat: number; lng: number }>;
}

export const LiveBusMap: React.FC<LiveBusMapProps> = ({ markers, title = 'Received GPS positions', routeCoordinates = [] }) => {
  const prefersReduced = useReducedMotion();
  const points = [...routeCoordinates, ...markers.map(m => ({ lat: m.latitude, lng: m.longitude }))];
  const latitudes = points.map(p => p.lat), longitudes = points.map(p => p.lng);
  const minLat = points.length ? Math.min(...latitudes) : 0;
  const maxLat = points.length ? Math.max(...latitudes) : 0;
  const minLng = points.length ? Math.min(...longitudes) : 0;
  const maxLng = points.length ? Math.max(...longitudes) : 0;
  const cosLat = Math.cos((minLat + maxLat) / 2 * Math.PI / 180);
  const scale = Math.min(560 / Math.max(0.001, (maxLng - minLng) * cosLat), 180 / Math.max(0.001, maxLat - minLat));
  const projectCoord = (lat: number, lng: number) => ({
    x: 320 + (lng - (minLng + maxLng) / 2) * cosLat * scale,
    y: 130 - (lat - (minLat + maxLat) / 2) * scale,
  });

  return (
    <div
      className="tc-map-card"
      style={{ overflow: 'hidden' }}
    >
      <div
        style={{
          padding: '10px 14px',
          borderBottom: '1px solid var(--color-border-subtle)',
          backgroundColor: 'var(--color-white)',
          fontSize: '12.5px',
          fontWeight: 600,
          color: 'var(--color-primary-navy)',
        }}
      >
        {title}
        {routeCoordinates.length === 0 && <span style={{ display: 'block', fontWeight: 400, marginTop: 4 }}>Coordinate overview · approved road geometry not loaded</span>}
      </div>
      <svg viewBox="0 0 640 260" style={{ width: '100%', height: '240px', display: 'block' }} role="img" aria-label={title}>
        <defs>
          <pattern id="tc-live-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="640" height="260" fill="#F8FAFC" />
        <rect width="640" height="260" fill="url(#tc-live-grid)" />

        {/* Corridor polyline */}
        <path
          d={routeCoordinates.map((s, idx) => {
            const pt = projectCoord(s.lat, s.lng);
            return `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
          }).join(' ')}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Actual received GPS markers with smooth interpolation */}
        {markers.map((m) => {
          const pt = projectCoord(m.latitude, m.longitude);
          const isLive =
            m.status === 'DUAL_VERIFIED' ||
            m.status === 'DRIVER_ONLY' ||
            m.status === 'INCHARGE_ONLY';
          const color =
            m.status === 'DUAL_VERIFIED'
              ? '#059669'
              : m.status === 'GPS_MISMATCH'
                ? '#D97706'
                : isLive
                  ? '#143B70'
                  : '#DC2626';

          return (
            <motion.g
              key={m.id}
              initial={false}
              animate={{ x: pt.x, y: pt.y }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.75, ease: 'easeOut' }}
            >
              {isLive && !prefersReduced && (
                <circle r="14" fill={color} opacity="0.16" />
              )}
              <g transform={`rotate(${m.headingDeg ?? 0})`}>
                <rect x="-11" y="-6" width="22" height="12" rx="3" fill="#FFFFFF" stroke={color} strokeWidth="2" />
                <rect x="-9" y="-4" width="18" height="3.5" rx="1" fill={color} />
              </g>
              <g transform="translate(0, 16)">
                <rect x="-22" y="-7" width="44" height="13" rx="3" fill={color} />
                <text x="0" y="2" textAnchor="middle" fontSize="8" fontWeight="700" fill="#FFFFFF">
                  {m.label}
                </text>
              </g>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
};
