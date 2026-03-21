import { useId } from 'react';

import { cn } from '@/lib/utils';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark = ({ className }: BrandMarkProps) => {
  const uid = useId().replace(/:/g, '');
  const coreId = `${uid}-core`;
  const glowId = `${uid}-glow`;

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <div className="flex h-11 w-11 items-center justify-center rounded-[1.1rem] border border-white/10 bg-[linear-gradient(160deg,#1a2430_0%,#0f141d_48%,#222d39_100%)] text-white shadow-[0_10px_30px_rgba(6,10,16,0.24)]">
        <svg viewBox="0 0 44 44" className="h-8 w-8" aria-hidden="true">
          <defs>
            <linearGradient id={coreId} x1="10%" y1="10%" x2="90%" y2="90%">
              <stop offset="0%" stopColor="#f6f2e8" />
              <stop offset="55%" stopColor="#f4c56a" />
              <stop offset="100%" stopColor="#a67f2a" />
            </linearGradient>
            <linearGradient id={glowId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <circle cx="22" cy="22" r="17.5" fill="none" stroke={`url(#${glowId})`} strokeOpacity="0.5" strokeWidth="1.2" />
          <circle cx="22" cy="22" r="14.5" fill="none" stroke="#f4c56a" strokeOpacity="0.28" strokeWidth="1" />
          <path d="M13.2 29.5 22 12.5l8.8 17" fill="none" stroke={`url(#${coreId})`} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18.1 22.8h11.6" stroke="#ffffff" strokeOpacity="0.88" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M10.8 33.2h22.4" stroke="#f7d894" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M15.5 31.2c2.2-1.1 4.8-1.6 6.5-1.6 1.9 0 4.4.5 6.7 1.6" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1" strokeLinecap="round" />
        </svg>
      </div>
      <div className="leading-none">
        <div className="text-[11px] uppercase tracking-[0.42em] text-brandSecondary/60">Aurix</div>
        <div className="text-lg font-semibold tracking-[0.22em] text-brandSecondary">DRIVE</div>
      </div>
    </div>
  );
};
