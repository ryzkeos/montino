import { useEffect, useState } from 'react';

export function use_debounced_value<T>(value: T, delay_ms: number): T {
  const [debounced, set_debounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => set_debounced(value), delay_ms);
    return () => window.clearTimeout(timer);
  }, [value, delay_ms]);
  return debounced;
}
