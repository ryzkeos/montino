import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { ConfirmDialog, type ConfirmOptions } from '../components/common/confirm_dialog';
import { ToastRegion, type ToastItem } from '../components/common/toast_region';

interface UiApi {
  toast: {
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
  };
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const UiContext = createContext<UiApi | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, set_toasts] = useState<ToastItem[]>([]);
  const [confirm_options, set_confirm_options] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((answer: boolean) => void) | null>(null);
  const next_id = useRef(1);

  const dismiss = useCallback((id: number) => set_toasts((items) => items.filter((item) => item.id !== id)), []);

  const push = useCallback((tone: ToastItem['tone'], message: string) => {
    const id = next_id.current;
    next_id.current += 1;
    set_toasts((items) => [...items.slice(-3), { id, tone, message }]);
    window.setTimeout(() => dismiss(id), tone === 'error' ? 7000 : 4500);
  }, [dismiss]);

  const confirm = useCallback((options: ConfirmOptions) => {
    set_confirm_options(options);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const answer = useCallback((value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    set_confirm_options(null);
  }, []);

  const api = useMemo<UiApi>(
    () => ({
      toast: {
        success: (message) => push('success', message),
        error: (message) => push('error', message),
        info: (message) => push('info', message),
      },
      confirm,
    }),
    [push, confirm],
  );

  return (
    <UiContext.Provider value={api}>
      {children}
      <ConfirmDialog options={confirm_options} on_answer={answer} />
      <ToastRegion items={toasts} on_dismiss={dismiss} />
    </UiContext.Provider>
  );
}

export function use_ui(): UiApi {
  const value = useContext(UiContext);
  if (!value) throw new Error('ui_provider_missing');
  return value;
}
