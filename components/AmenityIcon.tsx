import type { AmenityIcon as IconKey } from '@/lib/content';

// Icônes SVG inline, stroke 1.5px, héritent de la couleur (currentColor).
const PATHS: Record<IconKey, React.ReactNode> = {
  pool: (
    <>
      <path d="M3 18c1.5 0 1.5 1 3 1s1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1" />
      <path d="M7 18V8a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2" />
      <path d="M17 18V8a2 2 0 0 0-2-2h0a2 2 0 0 0-2 2" />
      <path d="M7 11h6" />
    </>
  ),
  bed: (
    <>
      <path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6" />
      <path d="M3 14h18" />
      <path d="M7 10V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" />
      <path d="M4 18v2M20 18v2" />
    </>
  ),
  kitchen: (
    <>
      <path d="M5 3v6a3 3 0 0 0 6 0V3" />
      <path d="M8 9v12" />
      <path d="M17 3c-1.5 0-2.5 1.8-2.5 4.5S15.5 12 17 12s2.5-1.8 2.5-4.5S18.5 3 17 3Z" />
      <path d="M17 12v9" />
    </>
  ),
  wifi: (
    <>
      <path d="M5 12.5a10 10 0 0 1 14 0" />
      <path d="M8.5 16a5 5 0 0 1 7 0" />
      <circle cx="12" cy="19" r="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  car: (
    <>
      <path d="M5 17h14" />
      <path d="M6 17v2M18 17v2" />
      <path d="M4 14l1.5-5A2 2 0 0 1 7.4 8h9.2a2 2 0 0 1 1.9 1l1.5 5" />
      <path d="M4 14h16v3H4z" />
      <circle cx="7.5" cy="14" r="0.6" fill="currentColor" stroke="none" />
      <circle cx="16.5" cy="14" r="0.6" fill="currentColor" stroke="none" />
    </>
  ),
  snow: (
    <>
      <path d="M12 3v18M3 12h18" />
      <path d="m6 6 12 12M18 6 6 18" />
      <path d="M12 6l-2 1.5M12 6l2 1.5M12 18l-2-1.5M12 18l2-1.5" />
    </>
  ),
  towel: (
    <>
      <path d="M6 4h12a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6" />
      <path d="M6 4a2 2 0 0 0-2 2v0a2 2 0 0 0 2 2h2V4" />
      <path d="M11 9h5M11 12h5" />
    </>
  ),
  concierge: (
    <>
      <path d="M4 19h16" />
      <path d="M5 19a7 7 0 0 1 14 0" />
      <path d="M12 8V5" />
      <path d="M10 5h4" />
    </>
  ),
};

export function AmenityIcon({
  name,
  className = '',
}: {
  name: IconKey;
  className?: string;
}) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {PATHS[name]}
    </svg>
  );
}
