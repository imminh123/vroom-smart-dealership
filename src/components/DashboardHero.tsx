import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DEMO_MODELS } from '@/data/demoQuotes';
import { Quote, LocalizedText } from '@/types/quote';
import { useLocation, useNavigate } from 'react-router-dom';

interface DashboardHeroProps {
  quote: Quote | null;
}

const getLocalizedText = (text: LocalizedText | undefined, locale: string = "en"): string => {
  if (!text) return "";
  return text[locale] || text["en"] || "";
};

export const DashboardHero = ({ quote }: DashboardHeroProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const productName = quote?.pricingSnapshot?.product.name
    ? getLocalizedText(quote.pricingSnapshot.product.name)
    : 'Tasco Auto model';

  const modelMeta = DEMO_MODELS.find((model) => model.quote.productSku === quote?.productSku);

  const dealerLocation = quote?.settingsSnapshot?.companyName || 'Location TBD';
  const createdDate = quote?.createdAt
    ? new Date(quote.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Date TBD';

  return (
    <div className="relative min-h-[620px] overflow-hidden rounded-[36px] bg-[linear-gradient(155deg,#141c25_0%,#1f2d3d_36%,#44576a_100%)]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.16),transparent_26%),radial-gradient(circle_at_bottom_right,rgba(244,197,106,0.16),transparent_24%)]" />
      <div className="absolute right-[-10%] top-0 hidden h-full w-[68%] lg:block">
        <img
          src={modelMeta?.heroImage || DEMO_MODELS[0]?.heroImage}
          alt={modelMeta ? `${modelMeta.name} official image` : 'Tasco Auto model'}
          className="absolute inset-0 h-full w-full object-cover opacity-50 mix-blend-screen"
        />
      </div>

      <div className="relative z-10 grid min-h-[620px] lg:grid-cols-[0.84fr_1.16fr]">
        <div className="flex flex-col justify-between p-6 md:p-8 lg:p-10">
          <div className="space-y-10">
            <div className="flex flex-wrap gap-8">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-white/55">Studio</p>
                <p className="mt-2 text-base font-semibold text-white">{dealerLocation}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-white/55">Created</p>
                <p className="mt-2 text-base font-semibold text-white">{createdDate}</p>
              </div>
            </div>

            <div className="max-w-xl">
              <p className="mb-3 text-xs uppercase tracking-[0.35em] text-white/55">
                {modelMeta?.specs.bodyStyle || 'Electric Vehicle'}
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-white md:text-5xl">
                {productName}
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-7 text-white/72">
                {modelMeta?.summary || 'Official Tasco Auto catalog data for the currently selected model.'}
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-3">
              {(modelMeta?.headlineSpecs ?? []).slice(0, 3).map((spec) => (
                <div key={spec.label} className="rounded-[24px] border border-white/15 bg-white/8 p-4 backdrop-blur">
                  <p className="text-xs uppercase tracking-[0.24em] text-white/55">{spec.label}</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{spec.value}</p>
                </div>
              ))}
            </div>

            <Button
              onClick={() => navigate(`/specifications${location.search}`)}
              variant="outline"
              className="w-fit rounded-full border-white/28 bg-white/10 px-6 text-white hover:bg-white/16"
            >
              Open configuration
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="relative flex items-end justify-center px-4 pb-6 pt-2 md:px-8 lg:px-10 lg:pb-10">
          <img
            src={modelMeta?.heroImage || DEMO_MODELS[0]?.heroImage}
            alt={modelMeta ? `${modelMeta.name} official image` : 'Tasco Auto model'}
            className="h-[330px] w-full max-w-3xl object-contain drop-shadow-[0_30px_50px_rgba(0,0,0,0.2)] md:h-[420px] lg:h-[520px]"
          />
        </div>
      </div>
    </div>
  );
};
