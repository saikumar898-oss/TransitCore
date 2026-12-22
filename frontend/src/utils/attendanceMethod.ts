import type { DemoAttendanceRecord } from '../types/domain';

export type BoardingMethod = DemoAttendanceRecord['method'];

export function attendanceMethodLabel(method: BoardingMethod, reason?: string): string {
  if (method === 'manual') return `Manual (${reason ?? 'Fallback'})`;
  if (method === 'qr_scan') return 'Camera QR';
  return 'QR record';
}
