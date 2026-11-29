interface LogoProps {
  size?: number;
}

export const Logo = ({ size = 28 }: LogoProps) => (
  <svg className="logo" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <rect width="32" height="32" rx="8" fill="var(--brand)" />
    <path d="M16 11.5v3M16 14.5H9.5v2M16 14.5h6.5v2M22.5 20.5v2.5" fill="none" stroke="var(--brand_ink)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <g fill="var(--brand_ink)">
      <circle cx="16" cy="9" r="2.5" />
      <circle cx="9.5" cy="19" r="2.5" />
      <circle cx="22.5" cy="19" r="2.5" />
      <circle cx="22.5" cy="25" r="2" />
    </g>
  </svg>
);
