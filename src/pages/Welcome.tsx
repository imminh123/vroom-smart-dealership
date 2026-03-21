import { useLocation, useNavigate } from 'react-router-dom';

import { BrandMark } from '@/components/BrandMark';
import { useQuoteContext } from '@/contexts/QuoteContext';
import { DEMO_MODELS } from '@/data/demoQuotes';

export const Welcome = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { quote, loading } = useQuoteContext();

  const settings = quote?.settingsSnapshot;
  const title = settings?.quoteWelcomeTitle || 'Meet your next Tasco Auto model';
  const text = settings?.quoteWelcomeText || '';
  const modelMeta = DEMO_MODELS.find((model) => model.quote.productSku === quote?.productSku);

  const paragraphs = text
    ? text.split(/(?<=\.)\s+/).reduce<string[]>((acc, sentence, index) => {
        if (index === 0) return [sentence];
        if (acc.length === 1) return [acc[0], sentence];
        return [acc[0], `${acc.slice(1).join(' ')} ${sentence}`.trim()];
      }, [])
    : [];

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#f4efe7_0%,#e7edf2_50%,#d8e0e8_100%)]">
      <div className="grid min-h-screen lg:grid-cols-[0.92fr_1.08fr]">
        <div className="flex flex-col px-8 py-10 md:px-12 lg:px-20 lg:py-16">
          <BrandMark className="mb-14" />

          <div className="my-auto max-w-xl">
            {loading ? (
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-brandSecondary border-t-transparent" />
                <span className="text-sm text-gray-600">Preparing the Tasco Auto catalog...</span>
              </div>
            ) : (
              <>
                <p className="mb-4 text-xs uppercase tracking-[0.35em] text-brandSecondary/55">
                  Published Model Research
                </p>
                <h1 className="mb-7 max-w-lg text-4xl font-semibold tracking-tight text-brandSecondary lg:text-5xl">
                  {title}
                </h1>
                <div className="mb-10 space-y-4">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index} className="text-sm leading-7 text-brandSecondary/72">
                      {paragraph}
                    </p>
                  ))}
                </div>
                <button
                  onClick={() => navigate(`/dashboard${location.search}`)}
                  className="rounded-full bg-brandSecondary px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-brandSecondary/90"
                >
                  Open your build
                </button>
              </>
            )}
          </div>
        </div>

        <div className="relative hidden overflow-hidden lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.85),transparent_34%),linear-gradient(150deg,#16202a_0%,#1f2a37_38%,#445365_100%)]" />
          <img
            src={modelMeta?.heroImage || DEMO_MODELS[0]?.heroImage}
            alt={modelMeta ? `${modelMeta.name} official image` : 'Tasco Auto model'}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
        </div>
      </div>
    </div>
  );
};
