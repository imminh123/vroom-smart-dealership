import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, MessageCircle, RotateCcw, Sparkles } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

import { FlowHeader } from '@/components/layout/FlowHeader';
import { RecommendationsConciergeChat } from '@/components/recommendations/RecommendationsConciergeChat';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';
import { useProfile } from '@/contexts/ProfileContext';
import { DEMO_MODELS } from '@/data/demoQuotes';
import type { CustomerProfileDraft } from '@/types/customerProfile';

type Recommendation = {
  id: string;
  modelSlug: string;
  name: string;
  trim: string;
  bodyStyle: string;
  vehicleType: 'suv' | 'sedan' | 'crossover';
  size: 'compact' | 'mid-size' | 'large';
  powertrain: 'ice' | 'ev' | 'phev';
  fuelType: 'petrol' | 'electric' | 'hybrid';
  priceBand: string;
  thesis: string;
  strengths: string[];
  matchTags: Array<keyof CustomerProfileDraft>;
  compare: {
    budgetFit: string;
    range: string;
    charging: string;
    cityDriving: string;
    highwayComfort: string;
    cabinFlexibility: string;
    ownershipPath: string;
  };
};

type StageOption = {
  id: string;
  label: string;
  hint: string;
  nextRecommendationIds: string[];
};

type NarrowingStage = {
  key: string;
  title: string;
  prompt: string;
  helper: string;
  options: StageOption[];
};

type SelectionRecord = {
  stageTitle: string;
  label: string;
};

type CriterionKey = keyof Recommendation['compare'];

type CriterionPrompt = {
  id: string;
  text: string;
};

type RecommendationFilterState = {
  vehicleTypes?: Recommendation['vehicleType'][];
  sizes?: Recommendation['size'][];
  powertrains?: Recommendation['powertrain'][];
  fuelTypes?: Recommendation['fuelType'][];
  reason?: string;
} | null;

const PROFILE_LABELS: Record<keyof CustomerProfileDraft, Record<string, string>> = {
  lifeStage: {
    'first-time-buyer': 'first-time buyer',
    'young-professional': 'young professional',
    'growing-family': 'growing family',
    'established-family': 'established family',
    'executive-owner': 'executive owner',
    '': 'buyer',
  },
  drivingMix: {
    'mostly-city': 'mostly city driving',
    balanced: 'a balanced driving mix',
    'mostly-highway': 'mostly highway mileage',
    'weekend-trips': 'weekend trips',
    '': 'mixed driving',
  },
  primaryUseNeed: {
    commuting: 'commuting',
    family: 'family transport',
    business: 'business travel',
    adventure: 'adventure-ready travel',
    status: 'presence and design',
    '': 'everyday use',
  },
  budgetRange: {
    'under-700m': 'an accessible budget',
    '700m-1b': 'a mid-market budget',
    '1b-1_5b': 'room for a premium step-up',
    '1_5b-plus': 'a flagship-first budget',
    '': 'a clear budget range',
  },
  financeIntent: {
    cash: 'a direct cash purchase',
    'bank-loan': 'bank-loan planning',
    'monthly-payment': 'monthly payment focus',
    'compare-options': 'ownership option comparison',
    '': 'flexible financing',
  },
};

const RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'lynkco-06-urban-premium',
    modelSlug: 'lynkco-06',
    name: 'Lynk & Co 06',
    trim: 'Core Plus / Hyper Pro',
    bodyStyle: 'Compact urban SUV',
    vehicleType: 'suv',
    size: 'compact',
    powertrain: 'ice',
    fuelType: 'petrol',
    priceBand: '679m - 739m VND',
    thesis: 'The 06 adds a more style-led city-SUV option below 700m, with a youthful cabin, premium-badge pull, and a meaningful step-up safety story in Hyper Pro.',
    strengths: ['Best sub-700m premium feel', 'Youthful SUV styling', 'Strong city size'],
    matchTags: ['budgetRange', 'drivingMix', 'lifeStage'],
    compare: {
      budgetFit: 'Best for buyers under 700m VND',
      range: '1.5L turbo ICE',
      charging: 'No charging required',
      cityDriving: 'Excellent',
      highwayComfort: 'Good',
      cabinFlexibility: 'Great for singles or young couples',
      ownershipPath: 'Strong starting point for monthly-payment buyers',
    },
  },
  {
    id: 'coolray-urban-value',
    modelSlug: 'geely-coolray',
    name: 'Geely Coolray',
    trim: 'Standard / Premium / Flagship',
    bodyStyle: 'B-SUV',
    vehicleType: 'suv',
    size: 'compact',
    powertrain: 'ice',
    fuelType: 'petrol',
    priceBand: '538m - 628m VND',
    thesis: 'This is the value-led urban entry point in the current Tasco-backed set, with compact size, punchy turbo performance, and published ADAS coverage.',
    strengths: ['Lowest official entry price', 'Strong city footprint', 'Turbo + ADAS combo'],
    matchTags: ['budgetRange', 'drivingMix', 'primaryUseNeed'],
    compare: {
      budgetFit: 'Best under 700m VND',
      range: '1.5L turbo ICE',
      charging: 'No charging required',
      cityDriving: 'Excellent',
      highwayComfort: 'Good',
      cabinFlexibility: 'Best for 1-4 passengers',
      ownershipPath: 'Easy starting point for loan or monthly-payment buyers',
    },
  },
  {
    id: 'lynkco-01-balanced-suv',
    modelSlug: 'lynkco-01',
    name: 'Lynk & Co 01',
    trim: 'Hyper / Hyper Pro | Louder',
    bodyStyle: 'Premium city SUV',
    vehicleType: 'suv',
    size: 'mid-size',
    powertrain: 'ice',
    fuelType: 'petrol',
    priceBand: '919m - 999m VND',
    thesis: 'The 01 is the balanced premium SUV in the middle of the market, bringing stronger cabin tech and a richer active-safety story than most value-led crossovers.',
    strengths: ['Strong all-rounder', '23-function ADAS story', 'Premium SUV feel under 1b'],
    matchTags: ['budgetRange', 'primaryUseNeed', 'financeIntent'],
    compare: {
      budgetFit: 'Strong near the top of the 700m-1b band',
      range: '215 hp turbo ICE',
      charging: 'No charging required',
      cityDriving: 'Very good',
      highwayComfort: 'Very good',
      cabinFlexibility: 'Strong for couples and small families',
      ownershipPath: 'Good fit for buyers comparing value versus premium feel',
    },
  },
  {
    id: 'ex5-smart-ev',
    modelSlug: 'geely-ex5',
    name: 'Geely EX5',
    trim: 'Pro / Max',
    bodyStyle: 'Electric crossover',
    vehicleType: 'crossover',
    size: 'mid-size',
    powertrain: 'ev',
    fuelType: 'electric',
    priceBand: '839m - 889m VND',
    thesis: 'The EX5 is the most balanced EV family choice in the set, pairing a 60.22 kWh battery with 495 km NEDC range and a feature-rich cabin.',
    strengths: ['EV sweet spot', '495 km published range', 'Family-friendly tech'],
    matchTags: ['budgetRange', 'drivingMix', 'primaryUseNeed'],
    compare: {
      budgetFit: 'Strong in the 700m-1b band',
      range: '495 km NEDC',
      charging: 'DC 30-80% in about 20 minutes',
      cityDriving: 'Excellent',
      highwayComfort: 'Very good',
      cabinFlexibility: 'Strong for small families',
      ownershipPath: 'Works well for buyers comparing EV ownership paths',
    },
  },
  {
    id: 'lynkco-08-hybrid-flagship',
    modelSlug: 'lynkco-08-emp',
    name: 'Lynk & Co 08 EM-P',
    trim: 'Official Vietnam lineup',
    bodyStyle: 'Premium PHEV SUV',
    vehicleType: 'suv',
    size: 'mid-size',
    powertrain: 'phev',
    fuelType: 'hybrid',
    priceBand: 'From 1.299b VND',
    thesis: 'The 08 EM-P is the smartest bridge for buyers who want EV-like city use without giving up long-distance confidence, thanks to its long all-electric range and 1,400 km++ travel story.',
    strengths: ['Best hybrid-flex ownership path', '200 km EV range', 'High-end cabin feel'],
    matchTags: ['budgetRange', 'drivingMix', 'financeIntent'],
    compare: {
      budgetFit: 'Strong in the 1b-1.5b band',
      range: 'PHEV with 200 km EV range',
      charging: 'Plug-in routine, but long-trip friendly',
      cityDriving: 'Excellent',
      highwayComfort: 'Excellent',
      cabinFlexibility: 'Strong for family or executive use',
      ownershipPath: 'Best for buyers torn between EV and ICE',
    },
  },
  {
    id: 'monjaro-executive-suv',
    modelSlug: 'geely-monjaro',
    name: 'Geely Monjaro',
    trim: 'Premium / Flagship',
    bodyStyle: 'D-SUV',
    vehicleType: 'suv',
    size: 'large',
    powertrain: 'ice',
    fuelType: 'petrol',
    priceBand: '1.149b - 1.199b VND',
    thesis: 'Monjaro moves the shortlist into a larger executive SUV format, with AWD hardware, a spacious cabin, and stronger long-distance comfort.',
    strengths: ['Executive-size cabin', 'AWD + 8AT', 'Best highway comfort'],
    matchTags: ['lifeStage', 'primaryUseNeed', 'drivingMix'],
    compare: {
      budgetFit: 'Strong in the 1b-1.5b band',
      range: '2.0TD ICE',
      charging: 'No charging required',
      cityDriving: 'Good for size',
      highwayComfort: 'Excellent',
      cabinFlexibility: 'Best SUV space in the set',
      ownershipPath: 'Strong for cash or bank-loan buyers',
    },
  },
  {
    id: 'lynkco-09-premium-suv',
    modelSlug: 'lynkco-09',
    name: 'Lynk & Co 09',
    trim: 'Official Vietnam configuration',
    bodyStyle: 'Large premium SUV',
    vehicleType: 'suv',
    size: 'large',
    powertrain: 'ice',
    fuelType: 'petrol',
    priceBand: 'From 2.199b VND',
    thesis: 'The 09 is the large-premium SUV answer here, prioritizing calm long-distance comfort, bigger-cabin presence, and a more traditional flagship-family brief than the sportier entries.',
    strengths: ['Largest SUV presence', 'Quiet flagship cabin', 'Strong executive-family fit'],
    matchTags: ['lifeStage', 'primaryUseNeed', 'drivingMix'],
    compare: {
      budgetFit: 'Best for high-confidence premium budgets',
      range: '251 hp turbo ICE',
      charging: 'No charging required',
      cityDriving: 'Good for size',
      highwayComfort: 'Excellent',
      cabinFlexibility: 'Best for larger families or chauffeur-like use',
      ownershipPath: 'Best for premium cash or bank-loan buyers',
    },
  },
  {
    id: 'ec40-premium-ev',
    modelSlug: 'volvo-ec40',
    name: 'Volvo EC40',
    trim: 'Twin Motor AWD',
    bodyStyle: 'Electric crossover coupe',
    vehicleType: 'crossover',
    size: 'mid-size',
    powertrain: 'ev',
    fuelType: 'electric',
    priceBand: 'From 1.779b VND',
    thesis: 'EC40 is the premium EV flagship here, with the strongest acceleration, official Volvo Vietnam backing, and a more brand-led arrival experience.',
    strengths: ['Premium EV flagship', '408 hp performance', 'Volvo brand presence'],
    matchTags: ['lifeStage', 'primaryUseNeed', 'financeIntent'],
    compare: {
      budgetFit: 'Best for 1.5b+ buyers',
      range: '510 km',
      charging: 'DC 10-80% in about 28 minutes',
      cityDriving: 'Very good',
      highwayComfort: 'Excellent',
      cabinFlexibility: 'Strong for premium five-seat use',
      ownershipPath: 'Best for confident premium buyers',
    },
  },
  {
    id: 'lynkco-03plus-performance',
    modelSlug: 'lynkco-03-plus',
    name: 'Lynk & Co 03+',
    trim: 'Official Vietnam configuration',
    bodyStyle: 'Performance sedan',
    vehicleType: 'sedan',
    size: 'mid-size',
    powertrain: 'ice',
    fuelType: 'petrol',
    priceBand: 'From 1.899b VND',
    thesis: 'The 03+ is the emotional-performance wildcard in the shortlist, giving buyers a true sports-sedan identity instead of another premium SUV.',
    strengths: ['Most driver-focused option', 'AWD sports sedan', 'Strong visual presence'],
    matchTags: ['lifeStage', 'primaryUseNeed', 'drivingMix'],
    compare: {
      budgetFit: 'Premium-plus buyer territory',
      range: '261 hp turbo ICE',
      charging: 'No charging required',
      cityDriving: 'Good',
      highwayComfort: 'Very good',
      cabinFlexibility: 'Best for buyers who prioritize driving over rear space',
      ownershipPath: 'Best for buyers shopping with emotion and status in mind',
    },
  },
];

const NARROWING_STAGES: NarrowingStage[] = [
  {
    key: 'focus',
    title: 'Shortlist focus',
    prompt: 'To narrow the shortlist, should I bias toward value and city use, EV-first efficiency, executive SUV comfort, or flagship premium presence?',
    helper: 'I will keep the original comparison layout and narrow this to the three strongest fits.',
    options: [
      {
        id: 'value-city',
        label: 'Value and city use',
        hint: 'Keep the lower-cost and urban-friendly mix.',
        nextRecommendationIds: ['lynkco-06-urban-premium', 'coolray-urban-value', 'lynkco-01-balanced-suv'],
      },
      {
        id: 'ev-first',
        label: 'EV-first efficiency',
        hint: 'Bias toward electric ownership and charging convenience.',
        nextRecommendationIds: ['ex5-smart-ev', 'lynkco-08-hybrid-flagship', 'ec40-premium-ev'],
      },
      {
        id: 'executive-suv',
        label: 'Executive SUV comfort',
        hint: 'Keep the stronger long-distance and rear-cabin options.',
        nextRecommendationIds: ['monjaro-executive-suv', 'lynkco-09-premium-suv', 'lynkco-08-hybrid-flagship'],
      },
      {
        id: 'premium-flagship',
        label: 'Premium flagship presence',
        hint: 'Keep the most elevated and premium-feeling finalists.',
        nextRecommendationIds: ['ec40-premium-ev', 'lynkco-03plus-performance', 'lynkco-09-premium-suv'],
      },
    ],
  },
];

const COMPARISON_ROWS: Array<{ key: keyof Recommendation['compare']; label: string }> = [
  { key: 'budgetFit', label: 'Budget fit' },
  { key: 'range', label: 'Range / powertrain' },
  { key: 'charging', label: 'Charging routine' },
  { key: 'cityDriving', label: 'City driving' },
  { key: 'highwayComfort', label: 'Highway comfort' },
  { key: 'cabinFlexibility', label: 'Cabin flexibility' },
  { key: 'ownershipPath', label: 'Ownership path' },
];

const CARD_EVALUATION_ROWS: Array<{ key: keyof Recommendation['compare']; label: string }> = [
  { key: 'budgetFit', label: 'Budget fit' },
  { key: 'range', label: 'Range / powertrain' },
  { key: 'ownershipPath', label: 'Ownership path' },
];

const buildCriterionQuestion = (recommendation: Recommendation, row: { key: CriterionKey; label: string }) =>
  `Tell me more about ${row.label.toLowerCase()} for the ${recommendation.name}.`;

const getProfilePhrase = <K extends keyof CustomerProfileDraft>(profile: CustomerProfileDraft, key: K) =>
  PROFILE_LABELS[key][profile[key] || ''] ?? '';

const buildRecommendationSummary = (
  recommendation: Recommendation,
  profile: CustomerProfileDraft,
  selections: SelectionRecord[],
) => {
  const stagePhrase = selections.length > 0 ? selections[selections.length - 1].label.toLowerCase() : 'broad-fit exploration';
  const base = `${recommendation.name} is a strong match for ${getProfilePhrase(profile, 'lifeStage')} buyers focused on ${getProfilePhrase(profile, 'primaryUseNeed')}.`;
  const motion = `It stays aligned with ${getProfilePhrase(profile, 'drivingMix')} and now leans into ${stagePhrase}.`;
  return `${base} ${motion}`;
};

const getDeterministicOffset = (seed: string) => {
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 997;
  }

  return (hash % 7) - 3;
};

const getMatchScore = (recommendation: Recommendation, profile: CustomerProfileDraft, selections: SelectionRecord[]) => {
  const profileHits = recommendation.matchTags.filter((tag) => Boolean(profile[tag])).length;
  const profileSeed = recommendation.matchTags.map((tag) => profile[tag] || '').join('|');
  const selectionSeed = selections.map((selection) => selection.label).join('|');
  const scoreOffset = getDeterministicOffset(`${recommendation.id}|${profileSeed}|${selectionSeed}`);
  const monjaroBonus = recommendation.id === 'monjaro-executive-suv' ? 4 : 0;

  return Math.max(74, Math.min(98, 76 + profileHits * 5 + selections.length * 2 + scoreOffset + monjaroBonus));
};

const matchesAiFilters = (recommendation: Recommendation, filters: RecommendationFilterState) => {
  if (!filters) return true;

  if (filters.vehicleTypes?.length && !filters.vehicleTypes.includes(recommendation.vehicleType)) {
    return false;
  }

  if (filters.sizes?.length && !filters.sizes.includes(recommendation.size)) {
    return false;
  }

  if (filters.powertrains?.length && !filters.powertrains.includes(recommendation.powertrain)) {
    return false;
  }

  if (filters.fuelTypes?.length && !filters.fuelTypes.includes(recommendation.fuelType)) {
    return false;
  }

  return true;
};

const formatFilterValue = (value: string) => value.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

const buildActiveFilterBadges = (filters: RecommendationFilterState) => {
  if (!filters) return [];

  return [
    ...(filters.vehicleTypes || []).map((value) => `Type: ${formatFilterValue(value)}`),
    ...(filters.sizes || []).map((value) => `Size: ${formatFilterValue(value)}`),
    ...(filters.powertrains || []).map((value) => `Powertrain: ${formatFilterValue(value)}`),
    ...(filters.fuelTypes || []).map((value) => `Fuel: ${formatFilterValue(value)}`),
  ];
};

const getRecommendationIdsForFilters = (filters: RecommendationFilterState) =>
  RECOMMENDATIONS.filter((recommendation) => matchesAiFilters(recommendation, filters)).map((recommendation) => recommendation.id);

const RecommendationsScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, isHydrated, isComplete, resetProfile } = useProfile();
  const [currentStageKey, setCurrentStageKey] = useState<string | null>('focus');
  const [visibleRecommendationIds, setVisibleRecommendationIds] = useState(RECOMMENDATIONS.map((item) => item.id));
  const [selections, setSelections] = useState<SelectionRecord[]>([]);
  const [activeAiFilters, setActiveAiFilters] = useState<RecommendationFilterState>(null);
  const [pendingChatPrompt, setPendingChatPrompt] = useState<CriterionPrompt | null>(null);
  const chatPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isHydrated && !isComplete) {
      navigate(`/${location.search}`, { replace: true });
    }
  }, [isComplete, isHydrated, location.search, navigate]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const currentStage = useMemo(
    () => NARROWING_STAGES.find((stage) => stage.key === currentStageKey) ?? null,
    [currentStageKey],
  );
  const isComparisonMode = visibleRecommendationIds.length <= 3 || currentStageKey === null;

  const visibleRecommendations = useMemo(() => {
    const ordering = new Map(RECOMMENDATIONS.map((item, index) => [item.id, index]));
    return [...RECOMMENDATIONS]
      .filter((item) => visibleRecommendationIds.includes(item.id))
      .filter((item) => matchesAiFilters(item, activeAiFilters))
      .sort((a, b) => (ordering.get(a.id) ?? 0) - (ordering.get(b.id) ?? 0));
  }, [activeAiFilters, visibleRecommendationIds]);
  const comparisonHeadline =
    visibleRecommendations.length === 1
      ? 'Your best-fit car is ready to choose.'
      : visibleRecommendations.length === 2
        ? 'Two strong fits are ready to choose from.'
        : 'Choose from the final shortlist.';
  const comparisonDescription =
    visibleRecommendations.length <= 1
      ? 'The shortlist is now focused enough to move from discovery into decision. Open this car to continue into configuration.'
      : 'The shortlist is now focused enough to move from discovery into decision. Compare the remaining options, then open the best fit.';

  const personaSummary = useMemo(
    () =>
      `${getProfilePhrase(profile, 'lifeStage')}, ${getProfilePhrase(profile, 'drivingMix')}, and a focus on ${getProfilePhrase(profile, 'financeIntent')}.`,
    [profile],
  );
  const activeFilterBadges = useMemo(() => buildActiveFilterBadges(activeAiFilters), [activeAiFilters]);

  const buildCustomizationPath = (modelSlug: string) => `/specifications?model=${encodeURIComponent(modelSlug)}&demoModel=${encodeURIComponent(modelSlug)}`;

  const handleCustomizeRecommendation = (recommendation: Recommendation) => {
    window.sessionStorage.setItem('selected-model-slug', recommendation.modelSlug);
    trackEvent('recommendation_customize_selected', {
      recommendationId: recommendation.id,
      recommendationName: recommendation.name,
      recommendationTrim: recommendation.trim,
      modelSlug: recommendation.modelSlug,
    });

    navigate(buildCustomizationPath(recommendation.modelSlug));
  };

  const handleTypedMessage = (message: string) => {
    setPendingChatPrompt({
      id: `message-${Date.now()}`,
      text: message,
    });
  };

  const handleReset = () => {
    setCurrentStageKey('focus');
    setVisibleRecommendationIds(RECOMMENDATIONS.map((item) => item.id));
    setSelections([]);
    setActiveAiFilters(null);
    setPendingChatPrompt({
      id: `reset-${Date.now()}`,
      text: 'Let’s restart from the full recommendation slate.',
    });
  };

  const handleApplyAiFilters = (filters: RecommendationFilterState) => {
    setActiveAiFilters(filters);
    const nextIds = getRecommendationIdsForFilters(filters);
    setVisibleRecommendationIds(nextIds);
    setCurrentStageKey(nextIds.length <= 3 ? null : 'focus');
  };

  const handleAskAboutCriterion = (recommendation: Recommendation, row: { key: CriterionKey; label: string }) => {
    setPendingChatPrompt({
      id: `${recommendation.id}-${row.key}`,
      text: buildCriterionQuestion(recommendation, row),
    });
    window.requestAnimationFrame(() => {
      chatPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const getHeroImage = (modelSlug: string) =>
    DEMO_MODELS.find((model) => model.slug === modelSlug)?.heroImage ?? DEMO_MODELS[0]?.heroImage;
  if (!isHydrated || !isComplete) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#f4efe7_0%,#ebf0f4_48%,#d6dee6_100%)]">
        <div className="flex items-center gap-3 rounded-full border border-white/70 bg-white/80 px-5 py-3 text-sm text-brandSecondary shadow-[0_18px_60px_rgba(20,30,40,0.08)]">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-brandSecondary/25 border-t-brandSecondary" />
          Preparing your recommendation studio...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#f3eee6_0%,#edf2f6_42%,#d8e1ea_100%)] text-brandSecondary">
      <FlowHeader />
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-4 pb-5 pt-4 md:px-6 lg:px-8">
        <header className="mb-4 rounded-[28px] border border-white/70 bg-white/72 px-5 py-5 shadow-[0_20px_70px_rgba(20,30,40,0.08)] backdrop-blur md:px-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.35em] text-brandSecondary/45">Recommendation studio</p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-[2rem]">
                  Start broad, then narrow with confidence.
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-full border border-brandSecondary/10 bg-brandSecondary/5 px-4 py-2 text-sm text-brandSecondary/72">
                {visibleRecommendations.length} options live
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                className="h-11 rounded-full border-brandSecondary/15 bg-white px-5 text-sm text-brandSecondary hover:bg-brandSecondary/5"
              >
                <RotateCcw className="h-4 w-4" />
                Reset narrowing
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  resetProfile();
                  navigate(`/${location.search}`);
                }}
                className="h-11 rounded-full border-brandSecondary/15 bg-white px-5 text-sm text-brandSecondary hover:bg-brandSecondary/5"
              >
                Edit profile
              </Button>
            </div>
          </div>
        </header>

        <div
          className={`grid flex-1 gap-4 ${
            isComparisonMode
              ? 'xl:grid-cols-[360px_minmax(0,1fr)]'
              : 'xl:grid-cols-[460px_minmax(0,1fr)]'
          }`}
        >
          <aside className="flex flex-col gap-3 self-start xl:sticky xl:top-4 xl:mt-2 xl:max-h-[calc(100vh-2rem)]">
            <div
              ref={chatPanelRef}
              className="rounded-[24px] p-5 shadow-[0_24px_80px_rgba(20,30,40,0.08)] xl:flex-1 xl:min-h-0"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)' }}
            >
              <RecommendationsConciergeChat
                personaSummary={personaSummary}
                currentStage={
                  currentStage
                    ? {
                        title: currentStage.title,
                        prompt: currentStage.prompt,
                        helper: currentStage.helper,
                        options: currentStage.options.map((option) => ({
                          label: option.label,
                          hint: option.hint,
                        })),
                      }
                    : null
                }
                isComparisonMode={isComparisonMode}
                visibleRecommendations={visibleRecommendations}
                selections={selections}
                activeFilters={activeAiFilters}
                pendingPrompt={pendingChatPrompt}
                onSendMessage={handleTypedMessage}
                onApplyFilters={handleApplyAiFilters}
              />
            </div>
          </aside>

          <main
            className={`min-w-0 rounded-[32px] border border-white/70 bg-white/76 p-4 shadow-[0_24px_80px_rgba(20,30,40,0.08)] backdrop-blur md:p-5 xl:mt-10 ${
              isComparisonMode ? 'opacity-100' : 'opacity-92'
            }`}
          >
            <div className="flex flex-col gap-4 border-b border-brandSecondary/8 pb-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-[0.34em] text-brandSecondary/45">
                  {isComparisonMode ? 'Final shortlist' : 'Live recommendation slate'}
                </p>
                <h2 className="mt-2 text-[1.9rem] font-semibold leading-tight tracking-tight md:text-[2.4rem]">
                  {isComparisonMode ? comparisonHeadline : 'Keep the chat in focus while the shortlist narrows.'}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-brandSecondary/64">
                  {isComparisonMode
                    ? comparisonDescription
                    : 'The assistant leads the interaction first. The recommendation grid stays visible, but secondary, until only three options remain.'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {selections.length === 0 ? (
                  <span className="rounded-full bg-brandSecondary/6 px-4 py-2 text-sm text-brandSecondary/60">
                    No narrowing choices applied yet
                  </span>
                ) : (
                  selections.map((selection) => (
                    <span
                      key={`${selection.stageTitle}-${selection.label}`}
                      className="rounded-full border border-brandSecondary/10 bg-brandSecondary/5 px-4 py-2 text-sm text-brandSecondary/72"
                    >
                      {selection.label}
                    </span>
                  ))
                )}
                {activeFilterBadges.map((badge) => (
                  <span
                    key={badge}
                    className="rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-900"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            {!isComparisonMode ? (
              <div className="mt-5 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {visibleRecommendations.map((recommendation) => {
                  const matchScore = getMatchScore(recommendation, profile, selections);
                  const summary = buildRecommendationSummary(recommendation, profile, selections);

                  return (
                    <article
                      key={recommendation.id}
                      className="group overflow-hidden rounded-[28px] border border-brandSecondary/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.95)_0%,rgba(246,248,250,0.88)_100%)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(20,30,40,0.1)]"
                    >
                      <div className="flex items-center justify-between px-5 pt-5">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.28em] text-brandSecondary/42">{recommendation.bodyStyle}</p>
                          <h3 className="mt-2 text-xl font-semibold tracking-tight text-brandSecondary">
                            {recommendation.name}
                          </h3>
                          <p className="mt-1 text-sm text-brandSecondary/58">{recommendation.trim}</p>
                        </div>
                        <div className="rounded-full border border-emerald-500/15 bg-emerald-500/8 px-3 py-1.5 text-xs font-medium text-emerald-700">
                          {matchScore}% match
                        </div>
                      </div>

                      <div className="px-4 pt-4">
                        <img
                          src={getHeroImage(recommendation.modelSlug)}
                          alt={`${recommendation.name} official image`}
                          className="aspect-[1.35/1] w-full rounded-[24px] object-cover"
                        />
                      </div>

                      <div className="px-5 pb-5 pt-4">
                        <div className="flex flex-wrap gap-2">
                          <span className="rounded-full bg-brandHighlight-100 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-brandSecondary">
                            {recommendation.priceBand}
                          </span>
                          {recommendation.strengths.slice(0, 2).map((strength) => (
                            <span
                              key={strength}
                              className="rounded-full border border-brandSecondary/10 bg-white px-3 py-1.5 text-xs text-brandSecondary/62"
                            >
                              {strength}
                            </span>
                          ))}
                        </div>

                        <p className="mt-4 text-sm leading-6 text-brandSecondary/72">{summary}</p>

                        <div className="mt-4 rounded-[20px] border border-brandSecondary/8 bg-white/70 p-4">
                          <p className="text-[11px] uppercase tracking-[0.26em] text-brandSecondary/42">
                            Evaluated on the same 3 criteria
                          </p>
                          <div className="mt-3 grid gap-3">
                            {CARD_EVALUATION_ROWS.map((row) => (
                              <div
                                key={row.key}
                                className="grid gap-1 border-b border-brandSecondary/8 pb-3 last:border-b-0 last:pb-0"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="text-[11px] uppercase tracking-[0.22em] text-brandSecondary/40">
                                    {row.label}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleAskAboutCriterion(recommendation, row)}
                                    aria-label={`Find out more about ${row.label} for ${recommendation.name}`}
                                    className="flex h-5 w-5 items-center justify-center text-gray-400 transition-colors hover:text-brandSecondary"
                                  >
                                    <MessageCircle className="h-4 w-4" />
                                  </button>
                                </div>
                                <div className="text-sm leading-6 text-brandSecondary/76">
                                  {recommendation.compare[row.key]}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-4 rounded-[20px] bg-brandSecondary/[0.035] p-4">
                          <div className="flex items-center gap-2 text-sm font-medium text-brandSecondary">
                            <Sparkles className="h-4 w-4 text-brandHighlight-500" />
                            Why it stays on the list
                          </div>
                          <p className="mt-2 text-sm leading-6 text-brandSecondary/64">{recommendation.thesis}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <>
                <div className="mt-5 grid gap-4 xl:hidden">
                  {visibleRecommendations.map((recommendation) => {
                    const summary = buildRecommendationSummary(recommendation, profile, selections);

                    return (
                      <button
                        key={recommendation.id}
                        type="button"
                        onClick={() => handleCustomizeRecommendation(recommendation)}
                        className="overflow-hidden rounded-[28px] border border-brandSecondary/8 bg-[linear-gradient(180deg,#ffffff_0%,#f6f8fa_100%)] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-brandSecondary/18 hover:shadow-[0_18px_45px_rgba(20,30,40,0.08)]"
                      >
                        <div className="border-b border-brandSecondary/8 px-5 pb-5 pt-5">
                          <h3 className="text-xl font-semibold tracking-tight text-brandSecondary">{recommendation.name}</h3>
                          <p className="mt-1 text-sm text-brandSecondary/58">{recommendation.trim}</p>
                          <div className="mt-4">
                            <img
                              src={getHeroImage(recommendation.modelSlug)}
                              alt={`${recommendation.name} official image`}
                              className="aspect-[1.3/1] w-full rounded-[24px] object-cover"
                            />
                          </div>
                          <p className="mt-4 text-sm leading-6 text-brandSecondary/70">{summary}</p>
                          <div className="mt-4 rounded-[20px] border border-brandSecondary/8 bg-white/70 p-4">
                            <p className="text-[11px] uppercase tracking-[0.26em] text-brandSecondary/42">
                              Evaluated on the same 3 criteria
                            </p>
                            <div className="mt-3 grid gap-3">
                              {CARD_EVALUATION_ROWS.map((row) => (
                                <div
                                  key={row.key}
                                  className="grid gap-1 border-b border-brandSecondary/8 pb-3 last:border-b-0 last:pb-0"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="text-[11px] uppercase tracking-[0.22em] text-brandSecondary/40">
                                      {row.label}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        handleAskAboutCriterion(recommendation, row);
                                      }}
                                      aria-label={`Find out more about ${row.label} for ${recommendation.name}`}
                                      className="flex h-5 w-5 items-center justify-center text-gray-400 transition-colors hover:text-brandSecondary"
                                    >
                                      <MessageCircle className="h-4 w-4" />
                                    </button>
                                  </div>
                                  <div className="text-sm leading-6 text-brandSecondary/76">
                                    {recommendation.compare[row.key]}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="divide-y divide-brandSecondary/8">
                          {COMPARISON_ROWS.map((row) => (
                            <div key={row.key} className="px-5 py-4">
                              <div className="text-[11px] uppercase tracking-[0.26em] text-brandSecondary/40">
                                {row.label}
                              </div>
                              <div className="mt-1 text-sm leading-6 text-brandSecondary/76">
                                {recommendation.compare[row.key]}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="border-t border-brandSecondary/8 px-5 py-4">
                          <div className="flex items-center justify-between gap-3 text-sm font-medium text-brandSecondary">
                            <div className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-emerald-600" />
                              Finalist for the current buyer brief
                            </div>
                            <span className="text-xs uppercase tracking-[0.2em] text-brandSecondary/56">
                              Customize model
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div
                  className="mt-5 hidden gap-4 xl:grid xl:[grid-template-rows:minmax(520px,auto)_repeat(7,minmax(88px,auto))_auto]"
                  style={{
                    gridTemplateColumns: `180px repeat(${Math.max(visibleRecommendations.length, 1)}, minmax(0, 1fr))`,
                  }}
                >
                  <div className="row-[1] rounded-[24px] border border-brandSecondary/8 bg-brandSecondary/[0.035] p-4">
                    <p className="text-[11px] uppercase tracking-[0.3em] text-brandSecondary/42">Compare on</p>
                  </div>

                  {COMPARISON_ROWS.map((row, index) => (
                    <div
                      key={row.key}
                      className="flex items-center border-b border-brandSecondary/8 px-4 text-sm font-medium text-brandSecondary/72 last:border-b-0"
                      style={{ gridColumn: 1, gridRow: index + 2 }}
                    >
                      {row.label}
                    </div>
                  ))}

                  <div className="row-[9] border-t border-brandSecondary/8 px-4" />

                  {visibleRecommendations.map((recommendation, columnIndex) => {
                    const summary = buildRecommendationSummary(recommendation, profile, selections);
                    const gridColumn = columnIndex + 2;

                    return (
                      <section key={recommendation.id} className="contents">
                        <button
                          type="button"
                          onClick={() => handleCustomizeRecommendation(recommendation)}
                          className="rounded-t-[28px] border-x border-t border-brandSecondary/8 bg-[linear-gradient(180deg,#ffffff_0%,#f6f8fa_100%)] px-5 pb-5 pt-5 text-left transition-all duration-200 hover:border-brandSecondary/18 hover:bg-white"
                          style={{ gridColumn, gridRow: 1 }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-xl font-semibold tracking-tight text-brandSecondary">{recommendation.name}</h3>
                              <p className="mt-1 text-sm text-brandSecondary/58">{recommendation.trim}</p>
                            </div>
                            <span className="rounded-full border border-brandSecondary/10 bg-brandSecondary/5 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-brandSecondary/62">
                              Customize
                            </span>
                          </div>
                          <div className="mt-4">
                            <img
                              src={getHeroImage(recommendation.modelSlug)}
                              alt={`${recommendation.name} official image`}
                              className="aspect-[1.3/1] w-full rounded-[24px] object-cover"
                            />
                          </div>
                          <p className="mt-4 text-sm leading-6 text-brandSecondary/70">{summary}</p>
                          <div className="mt-4 rounded-[20px] border border-brandSecondary/8 bg-white/70 p-4">
                            <p className="text-[11px] uppercase tracking-[0.26em] text-brandSecondary/42">
                              Evaluated on the same 3 criteria
                            </p>
                            <div className="mt-3 grid gap-3">
                              {CARD_EVALUATION_ROWS.map((row) => (
                                <div
                                  key={row.key}
                                  className="grid gap-1 border-b border-brandSecondary/8 pb-3 last:border-b-0 last:pb-0"
                                >
                                  <div className="flex items-start justify-between gap-3">
                                    <div className="text-[11px] uppercase tracking-[0.22em] text-brandSecondary/40">
                                      {row.label}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        handleAskAboutCriterion(recommendation, row);
                                      }}
                                      aria-label={`Find out more about ${row.label} for ${recommendation.name}`}
                                      className="flex h-5 w-5 items-center justify-center text-gray-400 transition-colors hover:text-brandSecondary"
                                    >
                                      <MessageCircle className="h-4 w-4" />
                                    </button>
                                  </div>
                                  <div className="text-sm leading-6 text-brandSecondary/76">
                                    {recommendation.compare[row.key]}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </button>

                        {COMPARISON_ROWS.map((row, rowIndex) => (
                          <div
                            key={row.key}
                            className="flex items-center border-x border-b border-brandSecondary/8 bg-[linear-gradient(180deg,#ffffff_0%,#f6f8fa_100%)] px-5 py-4"
                            style={{ gridColumn, gridRow: rowIndex + 2 }}
                          >
                            <div className="text-sm leading-6 text-brandSecondary/76">{recommendation.compare[row.key]}</div>
                          </div>
                        ))}

                        <button
                          type="button"
                          onClick={() => handleCustomizeRecommendation(recommendation)}
                          className="rounded-b-[28px] border-x border-b border-brandSecondary/8 bg-[linear-gradient(180deg,#ffffff_0%,#f6f8fa_100%)] px-5 py-4 text-left transition-all duration-200 hover:border-brandSecondary/18 hover:bg-white"
                          style={{ gridColumn, gridRow: 9 }}
                        >
                          <div className="flex items-center justify-between gap-3 text-sm font-medium text-brandSecondary">
                            <div className="flex items-center gap-2">
                              <Check className="h-4 w-4 text-emerald-600" />
                              Finalist for the current buyer brief
                            </div>
                            <span className="text-xs uppercase tracking-[0.2em] text-brandSecondary/56">
                              Customize model
                            </span>
                          </div>
                        </button>
                      </section>
                    );
                  })}
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export const Recommendations = () => <RecommendationsScreen />;
