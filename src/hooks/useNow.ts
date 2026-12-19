import { useEffect, useState } from 'react';

/** The current time, updated at each change of `unit` (minute or second), aligned to the boundary. */
export function useNow(unit: 'minute' | 'second' = 'minute'): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const ms = unit === 'second' ? 1000 : 60000;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const d = new Date();
      setNow(d);
      timer = setTimeout(tick, ms - (d.getTime() % ms) + 20);
    };
    timer = setTimeout(tick, ms - (Date.now() % ms) + 20);
    return () => clearTimeout(timer);
  }, [unit]);
  return now;
}
