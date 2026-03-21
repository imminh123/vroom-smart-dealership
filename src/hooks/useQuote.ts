import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Quote } from '@/types/quote';
import { getDemoModel } from '@/lib/config';
import { DEMO_QUOTES_BY_SLUG } from '@/data/demoQuotes';

const AVAILABLE_MODELS = Object.keys(DEMO_QUOTES_BY_SLUG);
const DEFAULT_MODEL = AVAILABLE_MODELS[0];

const findModel = (input: string | null): string | null => {
  if (!input) return null;
  const upperInput = input.toUpperCase();
  return AVAILABLE_MODELS.find(m => m.toUpperCase() === upperInput) || null;
};

export const useQuote = () => {
  const [searchParams] = useSearchParams();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const requestedModel = findModel(getDemoModel() || searchParams.get('model')) || DEFAULT_MODEL;
    const nextQuote = DEMO_QUOTES_BY_SLUG[requestedModel] ?? DEMO_QUOTES_BY_SLUG[DEFAULT_MODEL];
    setQuote(nextQuote);
    setError(null);
    setLoading(false);
  }, [searchParams]);

  return { quote, loading, error };
};
