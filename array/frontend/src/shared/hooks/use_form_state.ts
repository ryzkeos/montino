import { useCallback, useState } from 'react';
import { ApiError } from '../../services/api_client';

export function use_form_state<T extends Record<string, string | boolean>>(initial: T) {
  const [values, set_values] = useState<T>(initial);
  const [errors, set_errors] = useState<Record<string, string>>({});

  const set_value = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    set_values((current) => ({ ...current, [key]: value }));
    set_errors((current) => {
      if (!current[key as string]) return current;
      const next = { ...current };
      delete next[key as string];
      return next;
    });
  }, []);

  const reset = useCallback((next: T) => {
    set_values(next);
    set_errors({});
  }, []);

  const apply_error = useCallback((error: unknown): string | null => {
    if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
      set_errors(error.fields);
      return null;
    }
    return error instanceof ApiError ? error.message : 'Something Went Wrong. Try Again';
  }, []);

  return { values, errors, set_errors, set_value, reset, apply_error };
}
