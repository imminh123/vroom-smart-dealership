import { ReactNode, useEffect, useState } from 'react';

import { CarIllustration } from '@/components/CarIllustration';
import { ConfigurationOptions } from '@/contexts/ConfigurationContext';
import { Quote } from '@/types/quote';

interface ConfigImageProps {
  currentConfig: ConfigurationOptions;
  quote: Quote | null;
  optionImage?: string | null;
  children?: ReactNode;
}

export const ConfigImage = ({ currentConfig, quote, optionImage, children }: ConfigImageProps) => {
  const [prevConfig, setPrevConfig] = useState<ConfigurationOptions>(currentConfig);
  const [activeCategory, setActiveCategory] = useState<'paint' | 'wheels' | 'interior' | 'performance'>('paint');

  useEffect(() => {
    let changedField: keyof ConfigurationOptions | null = null;

    for (const field of Object.keys(currentConfig) as Array<keyof ConfigurationOptions>) {
      if (currentConfig[field] !== prevConfig[field]) {
        changedField = field;
        break;
      }
    }

    setPrevConfig(currentConfig);

    if (changedField) {
      setActiveCategory(changedField);
    }
  }, [currentConfig, prevConfig]);

  if (!quote) {
    return (
      <div className="h-full min-h-[500px] bg-gray-100 animate-pulse" />
    );
  }

  return (
    <div className="relative h-full min-h-[500px] overflow-hidden rounded-[32px] bg-[linear-gradient(145deg,#edf2f6_0%,#dfe6ee_45%,#d4dde6_100%)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.8),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(39,60,89,0.18),transparent_34%)]" />
      <CarIllustration
        paint={currentConfig.paint}
        wheels={currentConfig.wheels}
        interior={currentConfig.interior}
        performance={currentConfig.performance}
        focus={activeCategory}
        className="absolute inset-0"
      />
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
