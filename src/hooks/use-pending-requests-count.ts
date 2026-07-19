import { useEffect, useState } from 'react';

import { fetchPendingBookingRequests, subscribeToBookingRequests } from '@/data/booking-requests';

/** Drives the "Anfragen" tab badge — refetches the count on any booking_requests change. */
export function usePendingRequestsCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const refresh = () => {
      fetchPendingBookingRequests()
        .then((requests) => {
          if (!cancelled) setCount(requests.length);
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
