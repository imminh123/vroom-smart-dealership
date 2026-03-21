import { useEffect, useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { Quote } from '@/types/quote';
import { getDemoModel } from '@/lib/config';
import { DEMO_MODELS, DEMO_QUOTES_BY_SLUG } from '@/data/demoQuotes';
import { LEGACY_DEMO_QUOTES_BY_SLUG } from '@/data/legacyMockCatalog';

const AVAILABLE_MODELS = Object.keys(DEMO_QUOTES_BY_SLUG);
const LEGACY_AVAILABLE_MODELS = Object.keys(LEGACY_DEMO_QUOTES_BY_SLUG);
const DEFAULT_MODEL = AVAILABLE_MODELS[0];
const LEGACY_DEFAULT_MODEL = LEGACY_AVAILABLE_MODELS[0];
const LAST_SELECTED_MODEL_KEY = 'selected-model-slug';

const SPECIFICATIONS_MODEL_MAP: Record<string, string> = {
  'geely-coolray': 'nova-rs',
  'geely-ex5': 'eclipse-gt',
  'geely-monjaro': 'eclipse-gt',
  'lynkco-01': 'eclipse-gt',
  'lynkco-03-plus': 'nova-rs',
  'lynkco-06': 'nova-rs',
  'lynkco-08-emp': 'eclipse-gt',
  'lynkco-09': 'eclipse-gt',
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
  const queryModel = getDemoModel() || searchParams.get('model');
  const requestedModel = findModel(queryModel);
  const isSpecificationsPage = location.pathname === '/specifications';

  useEffect(() => {
    if (isSpecificationsPage || !requestedModel) return;

    window.sessionStorage.setItem(LAST_SELECTED_MODEL_KEY, requestedModel);
  }, [isSpecificationsPage, requestedModel]);

  const quote = useMemo<Quote | null>(() => {
    const persistedModel = findModel(window.sessionStorage.getItem(LAST_SELECTED_MODEL_KEY));

    if (isSpecificationsPage) {
      const requestedLegacyModel = findLegacyModel(persistedModel || requestedModel) || LEGACY_DEFAULT_MODEL;
      return LEGACY_DEMO_QUOTES_BY_SLUG[requestedLegacyModel] ?? LEGACY_DEMO_QUOTES_BY_SLUG[LEGACY_DEFAULT_MODEL];
    }

    const activeModel = requestedModel || persistedModel || DEFAULT_MODEL;
    return DEMO_QUOTES_BY_SLUG[activeModel] ?? DEMO_QUOTES_BY_SLUG[DEFAULT_MODEL];
  }, [isSpecificationsPage, requestedModel]);

  const activeModelName = useMemo(() => {
    const persistedModel = findModel(window.sessionStorage.getItem(LAST_SELECTED_MODEL_KEY));
    const activeModel = requestedModel || persistedModel || DEFAULT_MODEL;
    return DEMO_MODELS.find((model) => model.slug === activeModel)?.name ?? null;
  }, [requestedModel]);

  return { quote, activeModelName, loading: false, error: null };
};
