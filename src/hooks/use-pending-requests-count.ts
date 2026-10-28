import { useEffect, useState } from 'react';

import { fetchPendingBookingRequests, subscribeToBookingRequests } from '@/data/booking-requests';
import { fetchOpenHandoffs } from '@/data/communication';

/** Drives the "Anfragen" tab badge: open requests plus AI-chat callback requests. */
export function usePendingRequestsCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      Promise.all([fetchPendingBookingRequests(), fetchOpenHandoffs().catch(() => [])])
        .then(([requests, handoffs]) => {
          if (!cancelled) setCount(requests.length + handoffs.length);
        })
        .catch(() => {});
    };
    refresh();
    const unsubscribe = subscribeToBookingRequests(refresh);
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  return count;
}
