import { useId } from 'react';

interface LogoProps {
  size?: number;
  tone?: 'accent' | 'light';
}

export function Logo({ size = 32, tone = 'accent' }: LogoProps) {
  const id = useId();
  const light = tone === 'light';
  const tile = light ? 'var(--accent_contrast)' : `url(#${id}_tile)`;
  const mark = light ? 'var(--accent)' : 'var(--accent_contrast)';
  return (
    <svg className="logo" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}_tile`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--accent)' }} />
          <stop offset="1" style={{ stopColor: 'var(--accent_hover)' }} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" style={{ fill: tile }} />
      <g transform="translate(-2.5 0)">
        <path d="M21 50V15h13a11.5 11.5 0 0 1 0 23H21" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: mark }} />
        <g style={{ fill: mark }}>
          <rect x="31" y="44" width="5.5" height="5.5" rx="1.4" />
          <rect x="38.5" y="44" width="5.5" height="5.5" rx="1.4" />
          <rect x="46" y="44" width="5.5" height="5.5" rx="1.4" />
        </g>
      </g>
    </svg>
  );
}
