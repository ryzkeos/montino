import './logo.css';

interface LogoProps {
  size?: 'small' | 'large';
}

export function Logo({ size = 'small' }: LogoProps) {
  return (
    <svg className={`logo logo_${size}`} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect className="logo_badge" width="32" height="32" rx="8" />
      <g className="logo_mark">
        <path d="M7 14.5h18V23a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" />
        <g transform="rotate(-9 7 14.5)">
          <path d="M7 14.5V10a1.5 1.5 0 0 1 1.5-1.5h15A1.5 1.5 0 0 1 25 10v4.5z" />
          <path d="M12 8.5l-2.5 6M17.5 8.5L15 14.5M23 8.5l-2.5 6" />
        </g>
      </g>
      <circle className="logo_dot_filled" cx="11.5" cy="20" r="1.6" />
      <circle className="logo_dot" cx="16" cy="20" r="1.5" />
      <circle className="logo_dot" cx="20.5" cy="20" r="1.5" />
    </svg>
  );
}
