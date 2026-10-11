import { useEffect, useState } from 'react';
export function useExpiry(expiresAt?: string) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);
  const end = expiresAt ? Date.parse(expiresAt) : NaN;
  const remaining = Number.isFinite(end) ? Math.max(0, Math.ceil((end - now) / 1000)) : 0;
  return { expired: remaining === 0, label: Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0') };
}
