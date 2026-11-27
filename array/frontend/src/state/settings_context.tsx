import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { ErrorState } from '../components/common/error_state';
import { Skeleton } from '../components/common/skeleton';
import { settings_api } from '../services/api';
import { use_async_data } from '../shared/hooks/use_async_data';
import { set_format_context } from '../shared/utils/formatters';
import type { Settings } from '../types/api';

interface SettingsApi {
  settings: Settings;
  reload_settings: () => void;
}

const SettingsContext = createContext<SettingsApi | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const state = use_async_data((signal) => settings_api.get(signal), []);
  const settings = state.data?.settings ?? null;

  useEffect(() => {
    if (settings) set_format_context(settings.timezone, settings.currency_code);
  }, [settings]);

  if (state.status === 'error') {
    return (
      <div className="page">
        <ErrorState message={state.error?.message ?? 'Something Went Wrong. Try Again'} on_retry={state.reload} />
      </div>
    );
  }
  if (!settings) {
    return (
      <div className="page" aria-busy="true" aria-label="Loading">
        <Skeleton height="2.5rem" width="40%" />
        <div style={{ height: 'var(--space_4)' }} />
        <Skeleton height="12rem" />
      </div>
    );
  }
  return <SettingsContext.Provider value={{ settings, reload_settings: state.reload }}>{children}</SettingsContext.Provider>;
}

export function use_settings(): SettingsApi {
  const value = useContext(SettingsContext);
  if (!value) throw new Error('settings_provider_missing');
  return value;
}
