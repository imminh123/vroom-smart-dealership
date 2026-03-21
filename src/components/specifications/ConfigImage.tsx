import { ReactNode, useEffect, useRef, useState } from 'react';

import { ConfigurationOptions } from '@/contexts/ConfigurationContext';
import { DEMO_MODELS } from '@/data/demoQuotes';
import { Quote } from '@/types/quote';

import overviewVideo from '@/videos/overview.mp4';
import colorVideo from '@/videos/color.mp4';
import interiorVideo from '@/videos/interior.mp4';
import headlightVideo from '@/videos/headlight.mp4';
import camera360Video from '@/videos/camera360.mp4';

export const VIDEO_MAP = {
  overview: overviewVideo as string,
  color: colorVideo as string,
  interior: interiorVideo as string,
  headlight: headlightVideo as string,
  camera360: camera360Video as string,
} as const;

export type VideoKey = keyof typeof VIDEO_MAP;

interface ConfigImageProps {
  currentConfig?: ConfigurationOptions;
  quote: Quote | null;
  optionImage?: string | null;
  videoClip?: string;
  children?: ReactNode;
}

export const ConfigImage = ({
  currentConfig: _currentConfig,
  quote,
  optionImage,
  videoClip = VIDEO_MAP.overview,
  children,
}: ConfigImageProps) => {
  const modelMeta = DEMO_MODELS.find((model) => model.quote.productSku === quote?.productSku);
  const refA = useRef<HTMLVideoElement>(null);
  const refB = useRef<HTMLVideoElement>(null);
  const [activeSlot, setActiveSlot] = useState<'a' | 'b'>('a');
  const prevClipRef = useRef(videoClip);

  useEffect(() => {
    if (modelMeta) return;
    if (refA.current) {
      refA.current.src = videoClip;
      refA.current.load();
      refA.current.play().catch(() => {});
    }
  }, [modelMeta, videoClip]);

  useEffect(() => {
    if (modelMeta || videoClip === prevClipRef.current) return;
    prevClipRef.current = videoClip;

    const inactive = activeSlot === 'a' ? refB.current : refA.current;
    if (!inactive) return;

    inactive.src = videoClip;
    inactive.load();
    inactive.play().catch(() => {});
    setActiveSlot((slot) => (slot === 'a' ? 'b' : 'a'));
  }, [activeSlot, modelMeta, videoClip]);

  if (!quote) {
    return <div className="h-full min-h-[500px] bg-gray-100 animate-pulse" />;
  }

  return (
    <div className="relative h-full min-h-[500px] overflow-hidden rounded-[32px] bg-[linear-gradient(145deg,#edf2f6_0%,#dfe6ee_45%,#d4dde6_100%)]">
      {modelMeta ? (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.8),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(39,60,89,0.18),transparent_34%)]" />
          <img
            src={modelMeta.heroImage}
            alt={`${modelMeta.name} official image`}
            className="absolute inset-0 h-full w-full object-contain p-8"
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(143,183,255,0.16),transparent_24%),radial-gradient(circle_at_30%_80%,rgba(255,214,165,0.18),transparent_28%)]" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-black" />
          <video
            ref={refA}
            muted
            autoPlay
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
            style={{ opacity: activeSlot === 'a' ? 1 : 0 }}
          />
          <video
            ref={refB}
            muted
            autoPlay
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
            style={{ opacity: activeSlot === 'b' ? 1 : 0 }}
          />
        </>
      )}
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
