interface LogoProps {
  size?: number;
}

export const Logo = ({ size = 28 }: LogoProps) => (
  <svg className="logo" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <rect width="32" height="32" rx="7" fill="var(--brand)" />
    <path d="M12.5 16h3.5M16 8.5v15M16 8.5h3.5M16 16h3.5M16 23.5h3.5" fill="none" stroke="var(--brand_ink)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <g fill="var(--brand_ink)">
      <circle cx="9" cy="16" r="3.8" />
      <circle cx="23" cy="8.5" r="2.8" />
      <circle cx="23" cy="16" r="2.8" />
      <circle cx="23" cy="23.5" r="2.8" />
    </g>
  </svg>
);
