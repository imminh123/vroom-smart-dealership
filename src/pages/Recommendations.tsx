import { useEffect, useMemo, useState } from 'react';
import { Check, RotateCcw, Sparkles } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

import { BrandMark } from '@/components/BrandMark';
import { CarIllustration } from '@/components/CarIllustration';
import { RecommendationChatInterface } from '@/components/RecommendationChatInterface';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';
import { useProfile } from '@/contexts/ProfileContext';
import type { CustomerProfileDraft } from '@/types/customerProfile';

type Recommendation = {
  id: string;
  name: string;
  trim: string;
  bodyStyle: string;
  priceBand: string;
  thesis: string;
  strengths: string[];
  matchTags: Array<keyof CustomerProfileDraft>;
  paints: string;
  wheels: string;
  interior: string;
  performance: string;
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
  nextStageKey?: string;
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
    'weekend-trips': 'weekend getaways',
    '': 'mixed driving',
  },
  primaryUseNeed: {
    commuting: 'commuting',
    family: 'family movement',
    business: 'business travel',
    adventure: 'adventure-ready travel',
    status: 'presence and design',
    '': 'everyday use',
  },
  budgetRange: {
    'under-700m': 'an accessible budget',
    '700m-1b': 'a mid-market budget',
    '1b-1_5b': 'room for a premium step-up',
    '1_5b-plus': 'a best-fit-first budget',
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
    id: 'nova-city-pulse',
    name: 'Aurix Nova RS',
    trim: 'City Pulse',
    bodyStyle: 'Compact sport sedan',
    priceBand: '$69k',
    thesis: 'Keeps the footprint light for tight urban driving while still feeling sharp and modern.',
    strengths: ['Easy parking footprint', 'Fast charging planner', 'Lower entry point'],
    matchTags: ['drivingMix', 'budgetRange', 'primaryUseNeed'],
    paints: 'lime',
    wheels: 'forged',
    interior: 'onyx',
    performance: 'performance',
    compare: {
      budgetFit: 'Strong for entry premium EV buyers',
      range: '338 mi',
      charging: 'Fast-route charging planner included',
      cityDriving: 'Excellent',
      highwayComfort: 'Focused and firmer',
      cabinFlexibility: 'Best for 1-3 passengers',
      ownershipPath: 'Works well with monthly payment targets',
    },
  },
  {
    id: 'nova-studio',
    name: 'Aurix Nova RS',
    trim: 'Studio Edition',
    bodyStyle: 'Compact sport sedan',
    priceBand: '$72k',
    thesis: 'Adds a more design-led cabin and stronger presence without losing city agility.',
    strengths: ['Digital-first cockpit', 'Expressive styling', 'Executive-leaning finish'],
    matchTags: ['lifeStage', 'primaryUseNeed', 'financeIntent'],
    paints: 'silver',
    wheels: 'touring',
    interior: 'ivory',
    performance: 'touring',
    compare: {
      budgetFit: 'Premium but still disciplined',
      range: '332 mi',
      charging: 'Well suited to mixed home and public charging',
      cityDriving: 'Very good',
      highwayComfort: 'Calm enough for weekly intercity trips',
      cabinFlexibility: 'Compact rear seat',
      ownershipPath: 'Fits cash or structured loan buyers',
    },
  },
  {
    id: 'nova-finance-smart',
    name: 'Aurix Nova RS',
    trim: 'Finance Smart',
    bodyStyle: 'Compact sport sedan',
    priceBand: '$68k',
    thesis: 'Built for buyers who want the cleanest path into the range without losing excitement.',
    strengths: ['Best value profile match', 'Low commitment feel', 'Simple ownership path'],
    matchTags: ['budgetRange', 'financeIntent', 'lifeStage'],
    paints: 'black',
    wheels: 'touring',
    interior: 'charcoal',
    performance: 'touring',
    compare: {
      budgetFit: 'Best',
      range: '330 mi',
      charging: 'Low-friction daily charging setup',
      cityDriving: 'Excellent',
      highwayComfort: 'Good',
      cabinFlexibility: 'Compact but usable',
      ownershipPath: 'Monthly-payment friendly',
    },
  },
  {
    id: 'eclipse-urban-luxe',
    name: 'Aurix Eclipse GT',
    trim: 'Urban Luxe',
    bodyStyle: 'Fastback GT',
    priceBand: '$79k',
    thesis: 'Balances premium presence with a quiet, high-quality cabin for weekday business and evening city use.',
    strengths: ['Stronger presence', 'Quiet cabin', 'High perceived finish'],
    matchTags: ['lifeStage', 'primaryUseNeed', 'drivingMix'],
    paints: 'graphite',
    wheels: 'touring',
    interior: 'saddle',
    performance: 'touring',
    compare: {
      budgetFit: 'Comfortable premium step-up',
      range: '410 mi',
      charging: 'Long-range confidence with fewer charging stops',
      cityDriving: 'Good for its class',
      highwayComfort: 'Excellent',
      cabinFlexibility: 'Strong front-row comfort',
      ownershipPath: 'Ideal for cash or low-stress financing',
    },
  },
  {
    id: 'eclipse-executive',
    name: 'Aurix Eclipse GT',
    trim: 'Executive Quiet',
    bodyStyle: 'Fastback GT',
    priceBand: '$83k',
    thesis: 'Feels tailored to buyers who want a polished arrival, a calm cabin, and confident highway mileage.',
    strengths: ['Executive tone', 'Long-range composure', 'Luxury ambience'],
    matchTags: ['lifeStage', 'drivingMix', 'primaryUseNeed'],
    paints: 'white',
    wheels: 'forged',
    interior: 'ivory',
    performance: 'touring',
    compare: {
      budgetFit: 'Premium',
      range: '405 mi',
      charging: 'Excellent for fewer weekly charges',
      cityDriving: 'Very good',
      highwayComfort: 'Excellent',
      cabinFlexibility: 'Generous for couples and clients',
      ownershipPath: 'Best for confident cash or bank-loan buyers',
    },
  },
  {
    id: 'eclipse-performance',
    name: 'Aurix Eclipse GT',
    trim: 'Performance Line',
    bodyStyle: 'Fastback GT',
    priceBand: '$86k',
    thesis: 'Leans harder into performance and visual impact for users who want emotion in every drive.',
    strengths: ['Fastest feel', 'Most expressive stance', 'Driver-focused setup'],
    matchTags: ['primaryUseNeed', 'lifeStage', 'drivingMix'],
    paints: 'red',
    wheels: 'forged',
    interior: 'charcoal',
    performance: 'performance',
    compare: {
      budgetFit: 'Higher commitment',
      range: '396 mi',
      charging: 'Strong road-trip pace with fast stops',
      cityDriving: 'Sharper than relaxed',
      highwayComfort: 'Very good',
      cabinFlexibility: 'Focused on front-seat experience',
      ownershipPath: 'Best when emotion outweighs payment sensitivity',
    },
  },
  {
    id: 'atlas-family',
    name: 'Aurix Atlas Touring',
    trim: 'Family Touring',
    bodyStyle: 'Luxury electric wagon',
    priceBand: '$82k',
    thesis: 'A natural match for family-first buyers who need space, comfort, and less compromise over time.',
    strengths: ['Most cargo room', 'Second-row comfort', 'Road-trip ease'],
    matchTags: ['lifeStage', 'primaryUseNeed', 'drivingMix'],
    paints: 'forest',
    wheels: 'all-road',
    interior: 'cloud',
    performance: 'touring',
    compare: {
      budgetFit: 'Strong if utility matters',
      range: '392 mi',
      charging: 'Excellent long-trip confidence',
      cityDriving: 'Larger footprint but composed',
      highwayComfort: 'Excellent',
      cabinFlexibility: 'Best',
      ownershipPath: 'Well suited to family loan planning',
    },
  },
  {
    id: 'atlas-weekender',
    name: 'Aurix Atlas Touring',
    trim: 'Weekender Pack',
    bodyStyle: 'Luxury electric wagon',
    priceBand: '$84k',
    thesis: 'Moves easily between school runs and weekend escapes, with the kind of flexibility adventure buyers keep asking for.',
    strengths: ['Adventure-ready utility', 'Flexible cargo', 'Long-distance comfort'],
    matchTags: ['drivingMix', 'primaryUseNeed', 'financeIntent'],
    paints: 'sapphire',
    wheels: 'all-road',
    interior: 'cognac',
    performance: 'touring',
    compare: {
      budgetFit: 'Premium but rational',
      range: '388 mi',
      charging: 'Road-trip friendly with less charging anxiety',
      cityDriving: 'Good',
      highwayComfort: 'Excellent',
      cabinFlexibility: 'Excellent',
      ownershipPath: 'Balanced for cash or compare-options buyers',
    },
  },
  {
    id: 'atlas-chairmans',
    name: 'Aurix Atlas Touring',
    trim: 'Chairman Suite',
    bodyStyle: 'Luxury electric wagon',
    priceBand: '$87k',
    thesis: 'Pushes the Atlas toward executive comfort with a calmer, more elevated rear-cabin experience.',
    strengths: ['Premium rear comfort', 'Quietest atmosphere', 'Confidence for business use'],
    matchTags: ['lifeStage', 'primaryUseNeed', 'financeIntent'],
    paints: 'silver',
    wheels: 'touring',
    interior: 'cognac',
    performance: 'touring',
    compare: {
      budgetFit: 'High premium',
      range: '390 mi',
      charging: 'Low-friction ownership rhythm',
      cityDriving: 'Good',
      highwayComfort: 'Best-in-group',
      cabinFlexibility: 'Very strong',
      ownershipPath: 'Best for cash or structured bank-loan buyers',
    },
  },
];

const NARROWING_STAGES: NarrowingStage[] = [
  {
    key: 'space',
    title: 'Space and footprint',
    prompt: 'To narrow the shortlist, should I keep the recommendations compact, balanced, or family-sized?',
    helper: 'I will keep asking clarifying questions until only three strong matches remain.',
    options: [
      {
        id: 'compact',
        label: 'Keep it compact',
        hint: 'Prioritize city ease and a lighter footprint.',
        nextRecommendationIds: ['nova-city-pulse', 'nova-studio', 'nova-finance-smart', 'eclipse-performance'],
        nextStageKey: 'compact-priority',
      },
      {
        id: 'balanced',
        label: 'Balanced everyday size',
        hint: 'Mix comfort, presence, and manageable dimensions.',
        nextRecommendationIds: ['nova-studio', 'eclipse-urban-luxe', 'eclipse-executive', 'eclipse-performance'],
        nextStageKey: 'balanced-priority',
      },
      {
        id: 'family',
        label: 'Need family-sized room',
        hint: 'Leave space for people, gear, and long weekends.',
        nextRecommendationIds: ['atlas-family', 'atlas-weekender', 'atlas-chairmans', 'eclipse-executive', 'eclipse-urban-luxe'],
        nextStageKey: 'family-priority',
      },
    ],
  },
  {
    key: 'compact-priority',
    title: 'Compact priorities',
    prompt: 'Within the smaller set, should I bias toward easiest ownership, stronger design presence, or a sharper driving feel?',
    helper: 'This follow-up should get us to the final three.',
    options: [
      {
        id: 'compact-value',
        label: 'Easiest ownership path',
        hint: 'Keep the shortlist safer on budget and commitment.',
        nextRecommendationIds: ['nova-finance-smart', 'nova-studio', 'nova-city-pulse'],
      },
      {
        id: 'compact-design',
        label: 'More design presence',
        hint: 'Keep the options that feel most polished and expressive.',
        nextRecommendationIds: ['nova-studio', 'eclipse-performance', 'nova-city-pulse'],
      },
      {
        id: 'compact-performance',
        label: 'Sharper to drive',
        hint: 'Bias toward pace and a more emotional character.',
        nextRecommendationIds: ['nova-city-pulse', 'eclipse-performance', 'nova-studio'],
      },
    ],
  },
  {
    key: 'balanced-priority',
    title: 'Balanced priorities',
    prompt: 'For the balanced set, should I lean toward calm comfort, premium presence, or the most athletic feel?',
    helper: 'I am using this to separate similarly sized options by ownership mood.',
    options: [
      {
        id: 'balanced-comfort',
        label: 'Calm comfort',
        hint: 'Keep the most composed and lower-stress options.',
        nextRecommendationIds: ['eclipse-urban-luxe', 'eclipse-executive', 'nova-studio'],
      },
      {
        id: 'balanced-presence',
        label: 'Premium presence',
        hint: 'Keep the options that feel strongest on arrival.',
        nextRecommendationIds: ['eclipse-executive', 'eclipse-urban-luxe', 'nova-studio'],
      },
      {
        id: 'balanced-performance',
        label: 'Athletic feel',
        hint: 'Bias toward the most driver-led shortlist.',
        nextRecommendationIds: ['eclipse-performance', 'nova-studio', 'eclipse-urban-luxe'],
      },
    ],
  },
  {
    key: 'family-priority',
    title: 'Family priorities',
    prompt: 'For the larger options, should I first bias toward maximum space, a polished executive feel, or everyday utility?',
    helper: 'Some family-focused paths need one extra clarification before the final comparison.',
    options: [
      {
        id: 'family-space',
        label: 'Maximum space',
        hint: 'Keep the roomiest three immediately.',
        nextRecommendationIds: ['atlas-family', 'atlas-weekender', 'atlas-chairmans'],
      },
      {
        id: 'family-executive',
        label: 'Polished executive feel',
        hint: 'Keep the higher-comfort, more premium-leaning options.',
        nextRecommendationIds: ['atlas-chairmans', 'eclipse-executive', 'atlas-weekender', 'eclipse-urban-luxe'],
        nextStageKey: 'family-final',
      },
      {
        id: 'family-utility',
        label: 'Everyday utility',
        hint: 'Keep the most practical everyday family fits.',
        nextRecommendationIds: ['atlas-family', 'atlas-weekender', 'eclipse-executive', 'eclipse-urban-luxe'],
        nextStageKey: 'family-final',
      },
    ],
  },
  {
    key: 'family-final',
    title: 'Family final cut',
    prompt: 'One more clarification: should the final three lean toward cargo flexibility, premium comfort, or the best all-round balance?',
    helper: 'This last question gets the family shortlist down to exactly three.',
    options: [
      {
        id: 'family-cargo',
        label: 'Cargo flexibility',
        hint: 'Prioritize the most versatile pack-and-go options.',
        nextRecommendationIds: ['atlas-family', 'atlas-weekender', 'eclipse-executive'],
      },
      {
        id: 'family-premium',
        label: 'Premium comfort',
        hint: 'Keep the most elevated and executive-feeling options.',
        nextRecommendationIds: ['atlas-chairmans', 'eclipse-executive', 'atlas-weekender'],
      },
      {
        id: 'family-balance',
        label: 'Best all-round balance',
        hint: 'Keep the most broadly suitable three for mixed family use.',
        nextRecommendationIds: ['atlas-family', 'atlas-weekender', 'eclipse-urban-luxe'],
      },
    ],
  },
];

const COMPARISON_ROWS: Array<{ key: keyof Recommendation['compare']; label: string }> = [
  { key: 'budgetFit', label: 'Budget fit' },
  { key: 'range', label: 'Range' },
  { key: 'charging', label: 'Charging routine' },
  { key: 'cityDriving', label: 'City driving' },
  { key: 'highwayComfort', label: 'Highway comfort' },
  { key: 'cabinFlexibility', label: 'Cabin flexibility' },
  { key: 'ownershipPath', label: 'Ownership path' },
];

const MODEL_SLUG_BY_NAME: Record<string, string> = {
  'Aurix Nova RS': 'nova-rs',
  'Aurix Eclipse GT': 'eclipse-gt',
  'Aurix Atlas Touring': 'atlas-touring',
};

const getProfilePhrase = <K extends keyof CustomerProfileDraft>(profile: CustomerProfileDraft, key: K) =>
  PROFILE_LABELS[key][profile[key] || ''] ?? '';

const buildRecommendationSummary = (
  recommendation: Recommendation,
  profile: CustomerProfileDraft,
  selections: SelectionRecord[],
) => {
  const stagePhrase = selections.length > 0 ? selections[selections.length - 1].label.toLowerCase() : 'broad-fit exploration';
  const base = `${recommendation.trim} is a strong match for ${getProfilePhrase(profile, 'lifeStage')} buyers focused on ${getProfilePhrase(profile, 'primaryUseNeed')}.`;
  const motion = `It stays aligned with ${getProfilePhrase(profile, 'drivingMix')} and now leans into ${stagePhrase}.`;
  return `${base} ${motion}`;
};

const getMatchScore = (recommendation: Recommendation, profile: CustomerProfileDraft, selections: SelectionRecord[]) => {
  const profileHits = recommendation.matchTags.filter((tag) => Boolean(profile[tag])).length;
  return Math.min(98, 76 + profileHits * 5 + selections.length * 2);
};

const matchStageOptionFromMessage = (message: string, stage: NarrowingStage | null): StageOption | null => {
  if (!stage) return null;

  const normalized = message.toLowerCase();
  const keywordMap: Record<string, string[]> = {
    compact: ['compact', 'small', 'city', 'easy parking'],
    balanced: ['balanced', 'middle', 'everyday', 'manageable'],
    family: ['family', 'space', 'room', 'bigger', 'cargo'],
    value: ['value', 'budget', 'affordable', 'ownership', 'cheap'],
    design: ['design', 'stylish', 'presence', 'look', 'premium'],
    performance: ['performance', 'sport', 'sharp', 'fast', 'athletic', 'drive'],
    comfort: ['comfort', 'calm', 'quiet', 'relaxed'],
    utility: ['utility', 'practical', 'versatile', 'everyday'],
    premium: ['premium', 'luxury', 'executive', 'elevated'],
    cargo: ['cargo', 'storage', 'pack', 'flexibility'],
    balance: ['balance', 'all-round', 'all round', 'mixed'],
  };

  return (
    stage.options.find((option) => {
      const optionText = `${option.label} ${option.hint}`.toLowerCase();
      const optionKeywords = Object.entries(keywordMap)
        .filter(([key]) => optionText.includes(key))
        .flatMap(([, words]) => words);

      return optionKeywords.some((word) => normalized.includes(word)) || optionText.split(' ').some((word) => normalized.includes(word));
    }) ?? null
  );
};

const RecommendationsScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, isHydrated, isComplete, resetProfile } = useProfile();
  const [currentStageKey, setCurrentStageKey] = useState<string | null>('space');
  const [visibleRecommendationIds, setVisibleRecommendationIds] = useState(RECOMMENDATIONS.map((item) => item.id));
  const [selections, setSelections] = useState<SelectionRecord[]>([]);
  const [lastSelectedLabel, setLastSelectedLabel] = useState('');
  const [lastFreeformMessage, setLastFreeformMessage] = useState('');
  const [freeformPrompt, setFreeformPrompt] = useState('');

  useEffect(() => {
    if (isHydrated && !isComplete) {
      navigate(`/${location.search}`, { replace: true });
    }
  }, [isComplete, isHydrated, location.search, navigate]);

  const currentStage = useMemo(
    () => NARROWING_STAGES.find((stage) => stage.key === currentStageKey) ?? null,
    [currentStageKey],
  );
  const isComparisonMode = visibleRecommendationIds.length === 3 || currentStageKey === null;

  useEffect(() => {
    if (!lastSelectedLabel || isComparisonMode) return;
    const timer = window.setTimeout(() => setLastSelectedLabel(''), 900);
    return () => window.clearTimeout(timer);
  }, [isComparisonMode, lastSelectedLabel]);

  useEffect(() => {
    if (!lastFreeformMessage || isComparisonMode) return;
    const timer = window.setTimeout(() => setLastFreeformMessage(''), 1600);
    return () => window.clearTimeout(timer);
  }, [isComparisonMode, lastFreeformMessage]);

  const visibleRecommendations = useMemo(() => {
    const ordering = new Map(RECOMMENDATIONS.map((item, index) => [item.id, index]));
    return [...RECOMMENDATIONS]
      .filter((item) => visibleRecommendationIds.includes(item.id))
      .sort((a, b) => (ordering.get(a.id) ?? 0) - (ordering.get(b.id) ?? 0));
  }, [visibleRecommendationIds]);

  const personaSummary = useMemo(
    () =>
      `${getProfilePhrase(profile, 'lifeStage')}, ${getProfilePhrase(profile, 'drivingMix')}, and a focus on ${getProfilePhrase(profile, 'financeIntent')}.`,
    [profile],
  );

  const buildCustomizationPath = (recommendation: Recommendation) => {
    const modelSlug = MODEL_SLUG_BY_NAME[recommendation.name];
    const params = new URLSearchParams(location.search);

    if (modelSlug) {
      params.set('model', modelSlug);
    }

    const query = params.toString();
    return `/specifications${query ? `?${query}` : ''}`;
  };

  const handleCustomizeRecommendation = (recommendation: Recommendation) => {
    const modelSlug = MODEL_SLUG_BY_NAME[recommendation.name];

    trackEvent('recommendation_customize_selected', {
      recommendationId: recommendation.id,
      recommendationName: recommendation.name,
      recommendationTrim: recommendation.trim,
      modelSlug,
    });

    navigate(buildCustomizationPath(recommendation));
  };

  const handleStageOption = (option: StageOption) => {
    setLastSelectedLabel(option.label);
    setLastFreeformMessage('');
    setFreeformPrompt('');
    setSelections((current) => [...current, { stageTitle: currentStage?.title ?? 'Clarification', label: option.label }]);
    setVisibleRecommendationIds(option.nextRecommendationIds);
    setCurrentStageKey(option.nextRecommendationIds.length === 3 ? null : option.nextStageKey ?? null);
  };

  const handleTypedMessage = (message: string) => {
    setLastSelectedLabel('');
    setLastFreeformMessage(message);

    const matchedOption = matchStageOptionFromMessage(message, currentStage);
    if (matchedOption) {
      handleStageOption(matchedOption);
      return;
    }

    setFreeformPrompt('I can use that. To narrow the shortlist reliably, pick the closest option below or rephrase with words like comfort, performance, value, family, or premium.');
  };

  const handleReset = () => {
    setCurrentStageKey('space');
    setVisibleRecommendationIds(RECOMMENDATIONS.map((item) => item.id));
    setSelections([]);
    setLastSelectedLabel('');
    setLastFreeformMessage('');
    setFreeformPrompt('');
  };

  const aiMessage = useMemo(() => {
    const intro = `I started with **nine recommendations** shaped by the profile: ${personaSummary}`;

    if (isComparisonMode) {
      return `${intro}\n\nWe are down to **three finalists**. The right side has switched into a column comparison so the buyer can compare tradeoffs at a glance.`;
    }

    if (!currentStage) {
      return intro;
    }

    return `${intro}\n\n${currentStage.prompt}\n\n${freeformPrompt || currentStage.helper}`;
  }, [currentStage, freeformPrompt, isComparisonMode, personaSummary]);

  const quickReplies = useMemo(
    () =>
      currentStage
        ? currentStage.options.map((option) => ({
            id: option.id,
            label: option.label,
            hint: option.hint,
          }))
        : [],
    [currentStage],
  );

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
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col px-4 pb-5 pt-4 md:px-6 lg:px-8">
        <div className="mb-5">
          <BrandMark />
        </div>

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
          <aside className="flex flex-col gap-3 self-start xl:mt-2">
            <div
              className="rounded-[24px] p-5 shadow-[0_24px_80px_rgba(20,30,40,0.08)]"
              style={{ backgroundColor: 'rgba(255, 255, 255, 0.72)' }}
            >
              <RecommendationChatInterface
                aiMessage={aiMessage}
                userMessage={lastFreeformMessage || lastSelectedLabel || undefined}
                showUserMessage={Boolean(lastFreeformMessage || lastSelectedLabel)}
                quickReplies={isComparisonMode ? [] : quickReplies}
                onQuickReply={(id) => {
                  const selectedOption = currentStage?.options.find((option) => option.id === id);
                  if (selectedOption) {
                    handleStageOption(selectedOption);
                  }
                }}
                onSendMessage={handleTypedMessage}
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
                  {isComparisonMode ? 'Final comparison' : 'Live recommendation slate'}
                </p>
                <h2 className="mt-2 text-[1.9rem] font-semibold leading-tight tracking-tight md:text-[2.4rem]">
                  {isComparisonMode ? 'Three finalists, side by side.' : 'Keep the chat in focus while the shortlist narrows.'}
                </h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-brandSecondary/64">
                  {isComparisonMode
                    ? 'This state turns the flow from discovery into decision support, making tradeoffs obvious without losing the recommendation story.'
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
                        <CarIllustration
                          paint={recommendation.paints}
                          wheels={recommendation.wheels}
                          interior={recommendation.interior}
                          performance={recommendation.performance}
                          className="aspect-[1.35/1] w-full rounded-[24px]"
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
                            <CarIllustration
                              paint={recommendation.paints}
                              wheels={recommendation.wheels}
                              interior={recommendation.interior}
                              performance={recommendation.performance}
                              className="aspect-[1.3/1] w-full rounded-[24px]"
                            />
                          </div>
                          <p className="mt-4 text-sm leading-6 text-brandSecondary/70">{summary}</p>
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

                <div className="mt-5 hidden gap-4 xl:grid xl:grid-cols-[180px_repeat(3,minmax(0,1fr))] xl:[grid-template-rows:minmax(520px,auto)_repeat(7,minmax(88px,auto))_auto]">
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
                            <CarIllustration
                              paint={recommendation.paints}
                              wheels={recommendation.wheels}
                              interior={recommendation.interior}
                              performance={recommendation.performance}
                              className="aspect-[1.3/1] w-full rounded-[24px]"
                            />
                          </div>
                          <p className="mt-4 text-sm leading-6 text-brandSecondary/70">{summary}</p>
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
