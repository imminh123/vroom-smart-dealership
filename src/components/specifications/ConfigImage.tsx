import { ReactNode } from 'react';

import { ConfigurationOptions } from '@/contexts/ConfigurationContext';
import { DEMO_MODELS } from '@/data/demoQuotes';
import { Quote } from '@/types/quote';

interface ConfigImageProps {
  currentConfig: ConfigurationOptions;
  quote: Quote | null;
  optionImage?: string | null;
  children?: ReactNode;
}

export const ConfigImage = ({ currentConfig: _currentConfig, quote, optionImage, children }: ConfigImageProps) => {
  const modelMeta = DEMO_MODELS.find((model) => model.quote.productSku === quote?.productSku);

  if (!quote) {
    return (
      <div className="h-full min-h-[500px] bg-gray-100 animate-pulse" />
    );
  }

  return (
    <div className="relative h-full min-h-[500px] overflow-hidden rounded-[32px] bg-[linear-gradient(145deg,#edf2f6_0%,#dfe6ee_45%,#d4dde6_100%)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.8),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(39,60,89,0.18),transparent_34%)]" />
      <img
        src={modelMeta?.heroImage || DEMO_MODELS[0]?.heroImage}
        alt={modelMeta ? `${modelMeta.name} official image` : 'Tasco Auto model'}
        className="absolute inset-0 h-full w-full object-contain p-8"
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(143,183,255,0.16),transparent_24%),radial-gradient(circle_at_30%_80%,rgba(255,214,165,0.18),transparent_28%)]" />
      {optionImage && (
        <div className="absolute right-5 top-5 hidden w-44 overflow-hidden rounded-[22px] border border-white/40 bg-white/65 p-3 shadow-[0_18px_45px_rgba(21,31,42,0.14)] backdrop-blur md:block">
          <img
            src={optionImage}
            alt="Selected option detail"
            className="h-28 w-full rounded-[14px] object-cover"
          />
        </div>
      )}
      {children}
    </div>
  );
};
