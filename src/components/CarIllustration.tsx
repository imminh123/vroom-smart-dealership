import { useId } from 'react';

import { cn } from '@/lib/utils';

interface CarIllustrationProps {
  paint: string;
  wheels: string;
  interior: string;
  performance?: string;
  focus?: 'paint' | 'wheels' | 'interior' | 'performance';
  className?: string;
}

const PAINTS: Record<string, { body: string; highlight: string; glow: string }> = {
  graphite: { body: '#4c5561', highlight: '#9da9b6', glow: '#c5ccd5' },
  white: { body: '#f7f8f6', highlight: '#ffffff', glow: '#e5edf4' },
  red: { body: '#b73138', highlight: '#ff7268', glow: '#ffb191' },
  sapphire: { body: '#233a66', highlight: '#667fba', glow: '#8dc2ff' },
  silver: { body: '#bcc5cf', highlight: '#f2f5f8', glow: '#dfe8ef' },
  forest: { body: '#43524c', highlight: '#8ca29a', glow: '#b4c1bc' },
  black: { body: '#171b22', highlight: '#656f7b', glow: '#98a6b9' },
  lime: { body: '#9ec33b', highlight: '#d7f26f', glow: '#fff1a6' },
};

const INTERIORS: Record<string, string> = {
  charcoal: '#2c3138',
  saddle: '#956446',
  ivory: '#ddd8d0',
  slate: '#3f4650',
  cognac: '#9c613e',
  cloud: '#d8d8d4',
  onyx: '#292b30',
  ember: '#712f2f',
  mist: '#bfc7cb',
};

function normalizePaint(value: string) {
  const lower = value.toLowerCase();
  if (lower.includes('white')) return 'white';
  if (lower.includes('red')) return 'red';
  if (lower.includes('sapphire') || lower.includes('night')) return 'sapphire';
  if (lower.includes('silver')) return 'silver';
  if (lower.includes('forest')) return 'forest';
  if (lower.includes('black')) return 'black';
  if (lower.includes('lime')) return 'lime';
  return 'graphite';
}

function normalizeInterior(value: string) {
  const lower = value.toLowerCase();
  if (lower.includes('saddle')) return 'saddle';
  if (lower.includes('ivory')) return 'ivory';
  if (lower.includes('cognac')) return 'cognac';
  if (lower.includes('cloud')) return 'cloud';
  if (lower.includes('ember')) return 'ember';
  if (lower.includes('mist')) return 'mist';
  if (lower.includes('slate')) return 'slate';
  if (lower.includes('onyx')) return 'onyx';
  return 'charcoal';
}

export const CarIllustration = ({
  paint,
  wheels,
  interior,
  performance = 'touring',
  focus = 'paint',
  className,
}: CarIllustrationProps) => {
  const uid = useId().replace(/:/g, '');
  const bodyGradientId = `${uid}-body`;
  const glassGradientId = `${uid}-glass`;
  const wheelGradientId = `${uid}-wheel`;
  const rimGradientId = `${uid}-rim`;
  const lightBarId = `${uid}-light`;

  const paintKey = normalizePaint(paint);
  const colors = PAINTS[paintKey];
  const cabin = INTERIORS[normalizeInterior(interior)];
  const sporty = performance.toLowerCase().includes('performance') || performance.toLowerCase().includes('track');
  const wheelTone = wheels.toLowerCase().includes('forged') || wheels.toLowerCase().includes('cup')
    ? '#10151f'
    : wheels.toLowerCase().includes('winter') || wheels.toLowerCase().includes('all-road')
    ? '#5f6670'
    : '#2d3744';

  const focusGlow =
    focus === 'paint'
      ? colors.glow
      : focus === 'wheels'
      ? '#8fb7ff'
      : focus === 'interior'
      ? '#ffd8b0'
      : '#ff9365';

  return (
    <div className={cn('relative overflow-hidden rounded-[32px]', className)}>
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 18%, rgba(255,255,255,0.92) 0, rgba(255,255,255,0.1) 30%, transparent 54%), radial-gradient(circle at 82% 22%, rgba(143,183,255,0.22) 0, transparent 28%), linear-gradient(135deg, #f3f0ea 0%, #e8edf2 42%, #d2dbe4 100%)',
        }}
      />
      <div className="absolute inset-x-16 bottom-10 h-10 rounded-full bg-black/15 blur-2xl" />
      <div
        className="absolute -right-12 top-6 h-40 w-40 rounded-full blur-3xl"
        style={{ backgroundColor: focusGlow, opacity: 0.38 }}
      />
      <svg viewBox="0 0 980 560" className="relative h-full w-full">
        <defs>
          <linearGradient id={bodyGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colors.highlight} />
            <stop offset="28%" stopColor={colors.body} />
            <stop offset="68%" stopColor={colors.body} />
            <stop offset="100%" stopColor={colors.highlight} />
          </linearGradient>
          <linearGradient id={glassGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#91acc4" stopOpacity="0.82" />
            <stop offset="48%" stopColor="#d0e0ec" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#f5f9fd" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id={wheelGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10151e" />
            <stop offset="100%" stopColor={wheelTone} />
          </linearGradient>
          <linearGradient id={rimGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f3f6fa" />
            <stop offset="100%" stopColor="#b4bec8" />
          </linearGradient>
          <linearGradient id={lightBarId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f7f0d4" />
            <stop offset="100%" stopColor="#ffffff" />
          </linearGradient>
        </defs>

        <path d="M132 391c58-28 157-44 327-44 183 0 290 18 389 47-82 18-203 30-382 30-177 0-284-9-334-33z" fill="#9099a6" opacity="0.22" />
        <ellipse cx="498" cy="406" rx="258" ry="20" fill="#2f3540" opacity="0.16" />

        <path
          d="M144 322c15-36 49-77 106-108 63-35 134-50 218-50h104c65 0 118 19 162 57 29 25 53 58 70 99l44 9c18 4 31 18 31 35v20H119l6-20c4-14 12-22 24-25l-5-17z"
          fill={`url(#${bodyGradientId})`}
        />
        <path
          d="M167 312c18-29 46-58 90-83 57-33 124-45 196-45h92c55 0 100 14 137 42 25 19 47 45 65 79H167z"
          fill={`url(#${glassGradientId})`}
        />
        <path
          d="M218 280h80c18 0 33-3 45-10l28-17c9-5 18-7 29-7h155c13 0 24 3 32 9l26 18c9 6 22 9 38 9h57"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.34"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M320 220h248" stroke="#f4f7fb" strokeOpacity="0.38" strokeWidth="4" strokeLinecap="round" />
        <path d="M278 319h434" stroke="#f4f7fb" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
        <path d="M451 206l-24 91" stroke="#d3dde6" strokeOpacity="0.28" strokeWidth="4" />
        <path d="M603 205l34 91" stroke="#d3dde6" strokeOpacity="0.28" strokeWidth="4" />

        <rect x="382" y="240" width="94" height="18" rx="9" fill={cabin} opacity="0.92" />
        <rect x="491" y="240" width="108" height="18" rx="9" fill={cabin} opacity="0.76" />
        <path d="M388 265h98" stroke={cabin} strokeOpacity="0.4" strokeWidth="8" strokeLinecap="round" />
        <path d="M498 265h100" stroke={cabin} strokeOpacity="0.26" strokeWidth="8" strokeLinecap="round" />

        <path d="M766 286l42 12-5 25h-49" fill={sporty ? '#191d26' : '#4b5460'} />
        <path d="M161 324h-42l8-20 34-11" fill={sporty ? '#191d26' : '#4b5460'} />
        {sporty && <path d="M690 213c18 6 33 17 42 32" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="4" strokeLinecap="round" />}

        {[304, 680].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="357" r="60" fill="#111720" />
            <circle cx={cx} cy="357" r="40" fill={`url(#${wheelGradientId})`} />
            <circle cx={cx} cy="357" r="18" fill={`url(#${rimGradientId})`} />
            <circle cx={cx} cy="357" r="7" fill="#9ea8b2" />
            <circle cx={cx} cy="357" r="27" fill="none" stroke="#dfe7ef" strokeOpacity="0.42" strokeWidth="5" />
            {Array.from({ length: 8 }).map((_, index) => {
              const angle = (Math.PI * 2 * index) / 8;
              const x1 = cx + Math.cos(angle) * 12;
              const y1 = 357 + Math.sin(angle) * 12;
              const x2 = cx + Math.cos(angle) * 33;
              const y2 = 357 + Math.sin(angle) * 33;
              return <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d9e0e7" strokeWidth="3" opacity="0.78" />;
            })}
            <circle cx={cx + 14} cy="346" r="5" fill="#ffffff" opacity="0.45" />
          </g>
        ))}

        <circle cx="181" cy="306" r="10" fill={focus === 'paint' ? focusGlow : '#f4d880'} opacity="0.88" />
        <rect x="744" y="300" width="45" height="12" rx="6" fill={`url(#${lightBarId})`} opacity="0.94" />
        <path d="M744 300h19" stroke="#ffe8b5" strokeOpacity="0.6" strokeWidth="4" strokeLinecap="round" />
        <path d="M763 300h26" stroke="#f7fbff" strokeOpacity="0.72" strokeWidth="4" strokeLinecap="round" />
        <path d="M715 246h42" stroke="#e9f2f9" strokeOpacity="0.62" strokeWidth="5" strokeLinecap="round" />
        <path d="M179 331h566" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="3" strokeLinecap="round" />
        <path d="M190 340c80 18 167 27 270 27 99 0 193-8 282-25" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="2.5" strokeLinecap="round" />

        {focus === 'wheels' && (
          <>
            <circle cx="680" cy="357" r="74" fill="#84abff" opacity="0.16" />
            <circle cx="304" cy="357" r="74" fill="#84abff" opacity="0.16" />
          </>
        )}
        {focus === 'interior' && (
          <rect x="320" y="218" width="356" height="104" rx="30" fill="#ffd3a5" opacity="0.16" />
        )}
        {focus === 'performance' && (
          <>
            <path d="M164 332h604" stroke="#ff7b52" strokeOpacity="0.26" strokeWidth="11" strokeLinecap="round" />
            <path d="M681 226c26 8 47 24 62 48" stroke="#ffb08a" strokeOpacity="0.42" strokeWidth="4" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};
