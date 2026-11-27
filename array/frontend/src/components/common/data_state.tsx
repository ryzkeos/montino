import type { ReactNode } from 'react';
import type { AsyncState } from '../../shared/hooks/use_async_data';
import { EmptyState } from './empty_state';
import { ErrorState } from './error_state';
import type { IconName } from './icon';

interface DataStateProps<T> {
  state: AsyncState<T>;
  skeleton: ReactNode;
  is_empty?: (data: T) => boolean;
  empty_title?: string;
  empty_body?: string;
  empty_icon?: IconName;
  empty_action?: ReactNode;
  children: (data: T) => ReactNode;
}

export function DataState<T>({ state, skeleton, is_empty, empty_title = 'Nothing Here Yet', empty_body, empty_icon, empty_action, children }: DataStateProps<T>) {
  if (state.status === 'loading' || (state.status === 'success' && state.data === null)) return <>{skeleton}</>;
  if (state.status === 'error') return <ErrorState message={state.error?.message ?? 'Something Went Wrong. Try Again'} on_retry={state.reload} />;
  const data = state.data as T;
  if (is_empty?.(data)) return <EmptyState title={empty_title} body={empty_body} icon={empty_icon} action={empty_action} />;
  return <>{children(data)}</>;
}
