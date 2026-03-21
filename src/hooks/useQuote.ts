import { useState, useEffect } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Quote } from '@/types/quote';
import { getDemoModel } from '@/lib/config';
import { DEMO_QUOTES_BY_SLUG } from '@/data/demoQuotes';
import { LEGACY_DEMO_QUOTES_BY_SLUG } from '@/data/legacyMockCatalog';

const AVAILABLE_MODELS = Object.keys(DEMO_QUOTES_BY_SLUG);
const LEGACY_AVAILABLE_MODELS = Object.keys(LEGACY_DEMO_QUOTES_BY_SLUG);
const DEFAULT_MODEL = AVAILABLE_MODELS[0];
const LEGACY_DEFAULT_MODEL = LEGACY_AVAILABLE_MODELS[0];

const SPECIFICATIONS_MODEL_MAP: Record<string, string> = {
  'geely-coolray': 'nova-rs',
  'geely-ex5': 'eclipse-gt',
  'geely-monjaro': 'atlas-touring',
  'volvo-ec40': 'eclipse-gt',
};

const findModel = (input: string | null): string | null => {
  if (!input) return null;
  const upperInput = input.toUpperCase();
  return AVAILABLE_MODELS.find(m => m.toUpperCase() === upperInput) || null;
};

const findLegacyModel = (input: string | null): string | null => {
  if (!input) return null;
  const mapped = SPECIFICATIONS_MODEL_MAP[input] || input;
  const upperInput = mapped.toUpperCase();
  return LEGACY_AVAILABLE_MODELS.find(m => m.toUpperCase() === upperInput) || null;
};

export const useQuote = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const isSpecificationsPage = location.pathname === '/specifications';
    const requestedModel = isSpecificationsPage
      ? findLegacyModel(getDemoModel() || searchParams.get('model')) || LEGACY_DEFAULT_MODEL
      : findModel(getDemoModel() || searchParams.get('model')) || DEFAULT_MODEL;
    const quoteMap = isSpecificationsPage ? LEGACY_DEMO_QUOTES_BY_SLUG : DEMO_QUOTES_BY_SLUG;
    const fallbackModel = isSpecificationsPage ? LEGACY_DEFAULT_MODEL : DEFAULT_MODEL;
    const nextQuote = quoteMap[requestedModel] ?? quoteMap[fallbackModel];
    setQuote(nextQuote);
    setError(null);
    setLoading(false);
  }, [location.pathname, searchParams]);

  return { quote, loading, error };
};
