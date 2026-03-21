import { Lightbulb, Shield, Layers, ScanLine, Zap } from 'lucide-react';
import { VIDEO_MAP } from '@/components/specifications/ConfigImage';

export interface SpecHighlight {
  id: string;
  icon: React.ElementType;
  label: string;
  value: string;
  video: string;
}

const DEFAULT_SPECS: SpecHighlight[] = [
  { id: 'headlights', icon: Lightbulb,  label: 'Headlights',   value: 'Matrix LED',        video: VIDEO_MAP.headlight },
  { id: 'airbags',    icon: Shield,      label: 'Airbags',      value: '8 Total',            video: VIDEO_MAP.overview  },
  { id: 'cabin',      icon: Layers,      label: 'Glass Roof',   value: 'Panoramic',          video: VIDEO_MAP.interior  },
  { id: 'camera',     icon: ScanLine,    label: '360° Camera',  value: 'Surround View',      video: VIDEO_MAP.camera360 },
  { id: 'range',      icon: Zap,         label: 'Range',        value: '410 mi',             video: VIDEO_MAP.overview  },
];

interface SpecHighlightsProps {
  activeVideoClip: string;
  onSpecClick: (video: string) => void;
  highlights?: SpecHighlight[];
}

export const SpecHighlights = ({ activeVideoClip, onSpecClick, highlights = DEFAULT_SPECS }: SpecHighlightsProps) => {
  return (
    <div className="mt-3 grid grid-cols-5 gap-2">
      {highlights.map(({ id, icon: Icon, label, value, video }) => {
        const isActive = activeVideoClip === video;
        return (
          <button
            key={id}
            onClick={() => onSpecClick(video)}
            className={`group flex flex-col items-start gap-1.5 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200 ${
              isActive
                ? 'border-brandSecondary bg-brandSecondary/5 shadow-sm'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
            }`}
          >
            <Icon
              className={`w-4 h-4 transition-colors ${
                isActive ? 'text-brandSecondary' : 'text-gray-400 group-hover:text-gray-600'
              }`}
            />
            <div>
              <div className={`text-xs font-medium leading-tight ${isActive ? 'text-brandSecondary' : 'text-gray-900'}`}>
                {value}
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5">{label}</div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
