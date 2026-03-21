import { ReactNode, useEffect, useRef, useState } from 'react';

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
  quote: Quote | null;
  videoClip?: string;
  children?: ReactNode;
}

export const ConfigImage = ({ quote, videoClip = VIDEO_MAP.overview, children }: ConfigImageProps) => {
  const refA = useRef<HTMLVideoElement>(null);
  const refB = useRef<HTMLVideoElement>(null);
  const [activeSlot, setActiveSlot] = useState<'a' | 'b'>('a');
  const prevClipRef = useRef(videoClip);

  // Initialise slot A with the first clip
  useEffect(() => {
    if (refA.current) {
      refA.current.src = videoClip;
      refA.current.load();
      refA.current.play().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Crossfade to next clip whenever videoClip changes
  useEffect(() => {
    if (videoClip === prevClipRef.current) return;
    prevClipRef.current = videoClip;

    const inactive = activeSlot === 'a' ? refB.current : refA.current;
    if (!inactive) return;

    inactive.src = videoClip;
    inactive.load();
    inactive.play().catch(() => {});
    setActiveSlot((s) => (s === 'a' ? 'b' : 'a'));
  }, [videoClip, activeSlot]);

  if (!quote) {
    return <div className="h-full min-h-[500px] bg-black animate-pulse" />;
  }

  return (
    <div className="relative h-full min-h-[500px] overflow-hidden rounded-[32px] bg-black">
      {/* Slot A */}
      <video
        ref={refA}
        muted
        autoPlay
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
        style={{ opacity: activeSlot === 'a' ? 1 : 0 }}
      />
      {/* Slot B */}
      <video
        ref={refB}
        muted
        autoPlay
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
        style={{ opacity: activeSlot === 'b' ? 1 : 0 }}
      />
      {children}
    </div>
  );
};
