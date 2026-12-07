import type { Product } from '../data/products';

/** Simple drawn packaging, no photos: a box with the product's shape on its label. */
export function ProductArt({ art, size = 140, label }: { art: Product['art']; size?: number; label?: string }) {
  const t = art.tint;
  return (
    <svg width={size} height={size} viewBox="0 0 140 140" aria-hidden>
      <rect x="18" y="30" width="104" height="86" rx="8" fill="#fff" stroke="#d5dde2" />
      <rect x="18" y="30" width="104" height="18" rx="8" fill={t} opacity="0.18" />
      <rect x="28" y="104" width="50" height="5" rx="2.5" fill="#d5dde2" />
      {label && (
        <text x="112" y="108" textAnchor="end" fontSize="8" fill="#6b7c88" fontFamily="ui-monospace, monospace">
          {label}
        </text>
      )}
      <g transform="translate(70 74)">{shape(art.shape, t)}</g>
    </svg>
  );
}

function shape(s: Product['art']['shape'], t: string) {
  switch (s) {
    case 'glove':
      return (
        <path
          d="M-14 22v-20c-4-2-9-8-11-13-1-3 2-5 4-3l7 7v-20c0-3 4-3 4 0v14h2v-20c0-3 4-3 4 0v20h2v-18c0-3 4-3 4 0v18h2v-14c0-3 4-3 4 0v29c0 6-2 10-6 12v8z"
          fill={t}
        />
      );
    case 'mask':
      return (
        <g>
          <path d="M-22 -10h44c2 0 3 2 3 4v12c0 9-10 16-25 16s-25-7-25-16v-12c0-2 1-4 3-4z" fill={t} stroke="#9fb7c4" />
          <path d="M-14 -3h28M-15 4h30M-13 11h26" stroke="#ffffff" strokeWidth="2" opacity="0.7" />
          <path d="M-25 -6c-8 0-10 14 0 16M25 -6c8 0 10 14 0 16" stroke="#9fb7c4" fill="none" strokeWidth="2" />
        </g>
      );
    case 'syringe':
      return (
        <g transform="rotate(-35)">
          <rect x="-22" y="-6" width="34" height="12" rx="2" fill="#fff" stroke={t} strokeWidth="2" />
          <rect x="-20" y="-4" width="18" height="8" fill={t} opacity="0.5" />
          <rect x="12" y="-2" width="6" height="4" fill={t} />
          <rect x="18" y="-0.8" width="16" height="1.6" fill="#7d8b95" />
          <rect x="-32" y="-2" width="10" height="4" fill={t} />
          <rect x="-34" y="-8" width="3" height="16" fill={t} />
        </g>
      );
    case 'bandage':
      return (
        <g transform="rotate(-20)">
          <rect x="-30" y="-10" width="60" height="20" rx="10" fill={t} />
          <rect x="-10" y="-8" width="20" height="16" rx="2" fill="#fff" opacity="0.85" />
          <circle cx="-20" cy="-3" r="1.4" fill="#fff" />
          <circle cx="-20" cy="3" r="1.4" fill="#fff" />
          <circle cx="20" cy="-3" r="1.4" fill="#fff" />
          <circle cx="20" cy="3" r="1.4" fill="#fff" />
        </g>
      );
    case 'test':
      return (
        <g>
          <rect x="-12" y="-26" width="24" height="52" rx="5" fill="#fff" stroke={t} strokeWidth="2" />
          <rect x="-6" y="-14" width="12" height="18" rx="2" fill="#eef2f4" />
          <rect x="-6" y="-9" width="12" height="2" fill={t} />
          <rect x="-6" y="-3" width="12" height="2" fill={t} />
          <circle cx="0" cy="15" r="4" fill="none" stroke={t} strokeWidth="2" />
        </g>
      );
    case 'bottle':
      return (
        <g>
          <rect x="-6" y="-30" width="12" height="8" rx="1" fill="#7d8b95" />
          <rect x="-14" y="-22" width="28" height="50" rx="7" fill={t} opacity="0.85" />
          <rect x="-10" y="-6" width="20" height="16" rx="2" fill="#fff" opacity="0.9" />
        </g>
      );
  }
}
