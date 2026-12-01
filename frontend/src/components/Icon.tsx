import type { ReactNode } from 'react';

export type IconName =
  | 'drone'
  | 'jamming'
  | 'gps'
  | 'flood'
  | 'poison'
  | 'graduation'
  | 'pilot'
  | 'sprout'
  | 'award'
  | 'expand'
  | 'target'
  | 'shield'
  | 'globe'
  | 'list';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

// One consistent line-icon set: 24x24 grid, 1.8px stroke, rounded ends.
// stroke="currentColor" means each icon takes the text colour of whatever it sits in.
export function Icon({ name, size = 20, className }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

const ICON_PATHS: Record<IconName, ReactNode> = {
  drone: (
    <>
      <path d="M7 7l10 10M17 7L7 17" />
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="18" cy="18" r="3" />
      <circle cx="6" cy="18" r="3" />
      <rect x="10" y="10" width="4" height="4" rx="1" />
    </>
  ),
  jamming: (
    <>
      <circle cx="12" cy="9" r="1.5" />
      <path d="M12 11v10M9 21l3-10 3 10" />
      <path d="M8.5 5.5a5 5 0 0 0 0 7M15.5 5.5a5 5 0 0 1 0 7" />
      <path d="M5.5 3a9 9 0 0 0 0 12M18.5 3a9 9 0 0 1 0 12" />
    </>
  ),
  gps: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  flood: (
    <>
      <path d="M3 6h10M3 12h10M3 18h10" />
      <path d="M11 4l2 2-2 2M11 10l2 2-2 2M11 16l2 2-2 2" />
      <path d="M19 3v18" />
    </>
  ),
  poison: (
    <>
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3" />
      <path d="M7.5 15h9" />
    </>
  ),
  graduation: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6" />
    </>
  ),
  pilot: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 21v-1a7 7 0 0 1 14 0v1" />
      <path d="M7.5 8a4.5 4.5 0 0 1 9 0M7.5 8v2M16.5 8v2" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 20v-8" />
      <path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7z" />
      <path d="M12 14c0-3-2.5-5.5-5.5-5.5 0 3 2.5 5.5 5.5 5.5z" />
      <path d="M4 20h16" />
    </>
  ),
  award: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M8.5 13l-1.5 8 5-3 5 3-1.5-8" />
    </>
  ),
  expand: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5.5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5V6z" />
      <path d="M8.8 12.2l2.2 2.2 4.2-4.4" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.6 2.7 3.8 5.7 3.8 9s-1.2 6.3-3.8 9c-2.6-2.7-3.8-5.7-3.8-9S9.4 5.7 12 3z" />
    </>
  ),
  list: (
    <>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <circle cx="4.5" cy="6" r="1" />
      <circle cx="4.5" cy="12" r="1" />
      <circle cx="4.5" cy="18" r="1" />
    </>
  ),
};