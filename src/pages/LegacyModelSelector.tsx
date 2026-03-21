import { useLocation, useNavigate } from 'react-router-dom';

import { BrandMark } from '@/components/BrandMark';
import { CarIllustration } from '@/components/CarIllustration';
import { DEMO_MODELS } from '@/data/demoQuotes';
import { trackEvent } from '@/lib/analytics';

const MODEL_VISUALS = {
  'eclipse-gt': { paint: 'graphite', wheels: 'forged', interior: 'saddle', performance: 'touring' },
  'atlas-touring': { paint: 'forest', wheels: 'touring', interior: 'cognac', performance: 'touring' },
  'nova-rs': { paint: 'lime', wheels: 'forged', interior: 'ember', performance: 'performance' },
} as const;

export const LegacyModelSelector = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleSelect = (slug: string) => {
    trackEvent('model_selected', { model: slug });
    const params = new URLSearchParams(location.search);
    params.set('demoModel', slug);
    navigate(`/dashboard?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#f5f1eb_0%,#edf1f5_48%,#dbe3eb_100%)]">
      <div className="grid min-h-screen lg:grid-cols-[0.96fr_1.04fr]">
        <div className="flex flex-col px-8 py-8 md:px-12 lg:px-20 lg:py-12">
          <BrandMark className="mb-12" />

          <div className="mb-8 max-w-xl">
            <p className="mb-3 text-xs uppercase tracking-[0.35em] text-brandSecondary/55">
              Aurix Studio
            </p>
            <h1 className="mb-4 text-4xl font-semibold tracking-tight text-brandSecondary lg:text-5xl">
              Choose the car that fits your pace.
            </h1>
            <p className="max-w-lg text-sm leading-7 text-brandSecondary/70">
              Start from a fastback GT, a long-range touring wagon, or a compact RS sedan. Each demo build is fully interactive, with real option dependencies and pricing.
            </p>
          </div>

          <div className="grid gap-4">
            {DEMO_MODELS.map((model) => {
              const visual = MODEL_VISUALS[model.slug as keyof typeof MODEL_VISUALS];
              return (
                <button
                  key={model.slug}
                  onClick={() => handleSelect(model.slug)}
                  className="group grid overflow-hidden rounded-[28px] bg-white/88 text-left shadow-[0_24px_60px_rgba(29,43,56,0.08)] ring-1 ring-black/5 transition-all hover:-translate-y-0.5 hover:shadow-[0_28px_80px_rgba(29,43,56,0.12)] lg:grid-cols-[1.15fr_0.85fr]"
                >
                  <div className="p-6 md:p-7">
                    <p className="mb-2 text-[11px] uppercase tracking-[0.3em] text-brandSecondary/45">
                      {model.specs.bodyStyle}
                    </p>
                    <h2 className="text-2xl font-semibold text-brandSecondary">{model.name}</h2>
                    <p className="mt-2 max-w-md text-sm leading-6 text-brandSecondary/68">
                      {model.tagline}
                    </p>
                    <div className="mt-5 flex flex-wrap gap-4 text-sm text-brandSecondary/72">
                      <span>{model.specs.rangeMiles} range</span>
                      <span>{model.specs.zeroToSixty} 0-60</span>
                      <span>{model.specs.cargo} cargo</span>
                    </div>
                    <p className="mt-6 text-sm font-medium text-brandSecondary">
                      Enter studio
                    </p>
                  </div>
                  <div className="relative min-h-[220px] bg-[linear-gradient(160deg,#eef2f6_0%,#d5dee7_100%)] p-4">
                    <CarIllustration
                      paint={visual.paint}
                      wheels={visual.wheels}
                      interior={visual.interior}
                      performance={visual.performance}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative hidden overflow-hidden lg:block">
          <div className="absolute inset-0 bg-[linear-gradient(155deg,#161f2b_0%,#243244_45%,#4a5d72_100%)]" />
          <img
            src="/visuals/aurix-side-profile.svg"
            alt="Aurix side profile sketch"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute bottom-12 left-12 max-w-md text-white">
            <p className="mb-3 text-xs uppercase tracking-[0.36em] text-white/55">Electric Range</p>
            <h2 className="text-4xl font-semibold leading-tight">Design-led cars for daily life, road trips, and quick escapes.</h2>
            <p className="mt-4 text-sm leading-7 text-white/70">
              Built as a configuration studio rather than a brochure, so users can compare aesthetics, utility, and performance in one place.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
