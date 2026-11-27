import type { ReactNode } from 'react';
import { format_text } from '../../shared/utils/format_text';
import { Icon } from './icon';

interface BannerProps {
  tone?: 'info' | 'warning' | 'error' | 'success';
  children: ReactNode;
}

export function Banner({ tone = 'info', children }: BannerProps) {
  return (
    <div className="banner" data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="banner_icon"><Icon name={tone === 'success' ? 'check' : tone === 'info' ? 'info' : 'alert'} size={18} /></span>
      <div>{typeof children === 'string' ? format_text(children) : children}</div>
    </div>
  );
}
