import type { RouteRecord } from '../models/routeTrip.model';

type Point = { lat: number; lng: number };
const radius = 6_371_000;
const radians = Math.PI / 180;

/** Local tangent-plane projection; intended for regional campus corridors. */
export function projectOnRoute(point: Point, route: RouteRecord) {
  const geometry = route.verifiedGeometry;
  if (!geometry?.approvedBy || !geometry.source || !Number.isFinite(Date.parse(geometry.approvedAt)) ||
      geometry.coordinates.length < 2 || geometry.coordinates.length > 20000 ||
      !geometry.coordinates.every(p => Number.isFinite(p.lat) && Math.abs(p.lat) <= 90 &&
        Number.isFinite(p.lng) && Math.abs(p.lng) <= 180)) return null;
  const xScale = radius * radians * Math.cos(point.lat * radians);
  const yScale = radius * radians;
  let total = 0;
  let nearest = { distance: Infinity, along: 0, lat: point.lat, lng: point.lng };
  for (let i = 1; i < geometry.coordinates.length; i++) {
    const a = geometry.coordinates[i - 1], b = geometry.coordinates[i];
    const ax = (a.lng - point.lng) * xScale, ay = (a.lat - point.lat) * yScale;
    const dx = (b.lng - a.lng) * xScale, dy = (b.lat - a.lat) * yScale;
    const length = Math.hypot(dx, dy);
    if (!length) continue;
    const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (length * length)));
    const distance = Math.hypot(ax + dx * t, ay + dy * t);
    if (distance < nearest.distance) nearest = {
      distance, along: total + t * length,
      lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t,
    };
    total += length;
  }
  return total > 0 ? { ...nearest, total } : null;
}
