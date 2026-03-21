import { cn } from '@/lib/utils';
import vroomLogo from './Vroom-Logo.png';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark = ({ className }: BrandMarkProps) => {
  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      <div className="flex h-11 w-11 items-center justify-center overflow-hidden">
        <img src={vroomLogo} alt="Vroom logo" className="h-full w-full object-contain" />
      </div>
      <div className="leading-none">
        <div className="text-[11px] uppercase tracking-[0.42em] text-brandSecondary/60">smart</div>
        <div className="text-lg font-semibold tracking-[0.16em] text-brandSecondary">Showroom</div>
      </div>
    </div>
  );
};
