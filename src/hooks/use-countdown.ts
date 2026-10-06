import { useEffect, useState } from 'react';

export function useCountdown(seconds: number) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  const format = () => `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;

  return { remaining, label: format(), reset: () => setRemaining(seconds) };
}
