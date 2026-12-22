import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { isMockApiEnabled } from '../services/apiClient';
import { routeTripService, type TripDTO } from '../services/routeTripService';

export function useAssignedActiveTrip() {
  const { user } = useAuth();
  const [trip, setTrip] = useState<TripDTO | null>(null);
  useEffect(() => {
    let cancelled = false, timer = 0;
    setTrip(null);
    async function refresh() {
      try {
        if (!user || isMockApiEnabled()) return;
        const trips = await routeTripService.listTrips();
        if (!cancelled) setTrip(trips.find(t => t.status === 'in_progress' &&
          (user.role === 'driver' ? t.driverUid === user.uid : t.inchargeUid === user.uid)) ?? null);
      } catch { if (!cancelled) setTrip(null); }
      finally { if (!cancelled) timer = window.setTimeout(refresh, 10000); }
    }
    void refresh();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [user?.uid, user?.role]);
  return trip;
}
