import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { BrandMark } from '@/components/BrandMark';
import { CarIllustration } from '@/components/CarIllustration';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { trackEvent } from '@/lib/analytics';
import { useProfile } from '@/contexts/ProfileContext';
import type { CustomerProfileDraft } from '@/types/customerProfile';

type ProfileFieldKey = keyof CustomerProfileDraft;

type ProfileChoice<K extends ProfileFieldKey> = {
  value: CustomerProfileDraft[K];
  label: string;
  detail: string;
};

type ProfileFieldSection<K extends ProfileFieldKey> = {
  key: K;
  step: string;
  label: string;
  helper: string;
  choices: Array<ProfileChoice<K>>;
};

const LIFE_STAGE_CHOICES: Array<ProfileChoice<'lifeStage'>> = [
  { value: 'first-time-buyer', label: 'First-time buyer', detail: 'Starting fresh and wanting clarity.' },
  { value: 'young-professional', label: 'Young professional', detail: 'A car that looks sharp and works hard.' },
  { value: 'growing-family', label: 'Growing family', detail: 'Practical, safe, and easy to live with.' },
  { value: 'established-family', label: 'Established family', detail: 'Comfort, space, and long-term value.' },
  { value: 'executive-owner', label: 'Executive owner', detail: 'Premium presence with a calm cabin.' },
];

const DRIVING_MIX_CHOICES: Array<ProfileChoice<'drivingMix'>> = [
  { value: 'mostly-city', label: 'Mostly city', detail: 'Short trips, traffic, and tight parking.' },
  { value: 'balanced', label: 'Balanced', detail: 'A healthy mix of daily use and weekend drives.' },
  { value: 'mostly-highway', label: 'Mostly highway', detail: 'Longer commutes and open-road mileage.' },
  { value: 'weekend-trips', label: 'Weekend trips', detail: 'Escapes outside the city matter most.' },
];

const PRIMARY_USE_CHOICES: Array<ProfileChoice<'primaryUseNeed'>> = [
  { value: 'commuting', label: 'Commuting', detail: 'Reliable and easy every weekday.' },
  { value: 'family', label: 'Family', detail: 'Comfort and space for the whole crew.' },
  { value: 'business', label: 'Business', detail: 'A polished car for meetings and visits.' },
  { value: 'adventure', label: 'Adventure', detail: 'Road trips, rougher roads, and flexibility.' },
  { value: 'status', label: 'Status', detail: 'A stronger visual statement matters.' },
];

const BUDGET_CHOICES: Array<ProfileChoice<'budgetRange'>> = [
  { value: 'under-700m', label: 'Under 700 million VND', detail: 'Keep the spend disciplined.' },
  { value: '700m-1b', label: '700 million to 1 billion VND', detail: 'A comfortable mid-market zone.' },
  { value: '1b-1_5b', label: '1 to 1.5 billion VND', detail: 'Room for more premium options.' },
  { value: '1_5b-plus', label: '1.5 billion VND and above', detail: 'Focus on the best fit, not the floor price.' },
];

const FINANCE_CHOICES: Array<ProfileChoice<'financeIntent'>> = [
  { value: 'cash', label: 'Pay cash', detail: 'Prefer a straightforward purchase.' },
  { value: 'bank-loan', label: 'Bank loan', detail: 'Want to compare financing paths.' },
  { value: 'monthly-payment', label: 'Monthly payment focus', detail: 'Keep the installment in a target range.' },
  { value: 'compare-options', label: 'Compare options', detail: 'Open to multiple ownership paths.' },
];

const FIELD_SECTIONS: Array<
  ProfileFieldSection<'lifeStage' | 'drivingMix' | 'primaryUseNeed' | 'budgetRange' | 'financeIntent'>
> = [
  {
    key: 'lifeStage',
    step: '01',
    label: 'Where are you in life?',
    helper: 'This helps us set the tone for the shortlist.',
    choices: LIFE_STAGE_CHOICES,
  },
  {
    key: 'drivingMix',
    step: '02',
    label: 'How will the car be driven?',
    helper: 'City, highway, or a more flexible mix.',
    choices: DRIVING_MIX_CHOICES,
  },
  {
    key: 'primaryUseNeed',
    step: '03',
    label: 'What matters most day to day?',
    helper: 'We only need the main use case, not the whole story.',
    choices: PRIMARY_USE_CHOICES,
  },
  {
    key: 'budgetRange',
    step: '04',
    label: 'What budget band should we stay in?',
    helper: 'A clear range keeps the shortlist grounded and realistic.',
    choices: BUDGET_CHOICES,
  },
  {
    key: 'financeIntent',
    step: '05',
    label: 'How do you want to approach payment?',
    helper: 'This shapes the confidence of the next step.',
    choices: FINANCE_CHOICES,
  },
];

const STEP_ILLUSTRATIONS = [
  {
    brand: 'Volvo',
    model: 'EC40',
    note: 'Calm electric crossover for a trust-led first impression.',
    visual: { paint: 'silver', wheels: 'touring', interior: 'mist', performance: 'touring' },
  },
  {
    brand: 'Lynk & Co',
    model: '09',
    note: 'A larger family-forward silhouette for practical use cases.',
    visual: { paint: 'graphite', wheels: 'touring', interior: 'charcoal', performance: 'touring' },
  },
  {
    brand: 'Geely',
    model: 'Coolray',
    note: 'Sharper and lighter for everyday urban movement.',
    visual: { paint: 'red', wheels: 'forged', interior: 'onyx', performance: 'performance' },
  },
  {
    brand: 'Zeekr',
    model: 'X',
    note: 'Modern premium EV energy when budget and design both matter.',
    visual: { paint: 'white', wheels: 'forged', interior: 'ivory', performance: 'touring' },
  },
  {
    brand: 'Lotus',
    model: 'Eletre',
    note: 'A more expressive finish for buyers who want stronger presence.',
    visual: { paint: 'lime', wheels: 'forged', interior: 'ember', performance: 'performance' },
  },
] as const;

const ProfileScreen = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, isHydrated, setField } = useProfile();
  const [activeIndex, setActiveIndex] = useState(0);

  const activeField = FIELD_SECTIONS[activeIndex];
  const activeValue = profile[activeField.key];
  const isLastStep = activeIndex === FIELD_SECTIONS.length - 1;
  const activeIllustration = STEP_ILLUSTRATIONS[activeIndex];
  const completedCount = useMemo(
    () => FIELD_SECTIONS.filter((field) => Boolean(profile[field.key])).length,
    [profile],
  );
  const progressPercent = useMemo(
    () => (completedCount / FIELD_SECTIONS.length) * 100,
    [completedCount],
  );

  const handleSelect = (field: ProfileFieldKey, value: CustomerProfileDraft[ProfileFieldKey]) => {
    const nextProfile = {
      ...profile,
      [field]: value,
    };

    setField(field, value);
    trackEvent('profile_field_selected', {
      field,
      value,
    });

    return nextProfile;
  };

  const goNext = () => {
    if (isLastStep) {
      handleContinue();
      return;
    }
    setActiveIndex((current) => Math.min(current + 1, FIELD_SECTIONS.length - 1));
  };

  const goBack = () => {
    setActiveIndex((current) => Math.max(current - 1, 0));
  };

  const handleSkip = () => {
    setField(activeField.key, '');
    goNext();
  };

  const handleChoiceSelect = (value: CustomerProfileDraft[ProfileFieldKey]) => {
    handleSelect(activeField.key, value);

    if (isLastStep) {
      return;
    }

    setActiveIndex((current) => Math.min(current + 1, FIELD_SECTIONS.length - 1));
  };

  const handleContinue = (submittedProfile: CustomerProfileDraft = profile) => {
    if (!isHydrated) return;

    trackEvent('profile_submitted', {
      ...submittedProfile,
    });

    navigate(`/recommendations${location.search}`);
  };

  return (
    <div className="h-screen overflow-hidden bg-[linear-gradient(135deg,#f5f1eb_0%,#edf1f5_48%,#dbe3eb_100%)]">
      <div className="grid h-full lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
        <div className="flex h-full min-h-0 flex-col px-6 py-5 md:px-10 md:py-6 lg:px-12 lg:py-7 xl:px-14">
          <BrandMark className="mb-5 lg:mb-6" />

          <div className="max-w-4xl">
            <h1 className="max-w-[12ch] text-4xl font-semibold tracking-tight text-brandSecondary md:text-[4rem] md:leading-[0.96]">
              A smart dealership crafted for you.
            </h1>
            <p className="mt-3 max-w-[36rem] text-sm leading-6 text-brandSecondary/70 md:text-base md:leading-7">
              One guided question at a time, so the buyer can move forward without getting buried in options.
            </p>
          </div>

          <div className="mt-5 flex min-h-0 flex-1 flex-col justify-center">
            <section className="flex h-full min-h-0 w-full max-w-[980px] flex-col rounded-[34px] border border-white/70 bg-white/84 p-5 shadow-[0_24px_70px_rgba(29,43,56,0.08)] backdrop-blur md:p-6 lg:max-h-[calc(100vh-16rem)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-brandSecondary/45">
                    Question {activeIndex + 1}
                  </p>
                  <h2 className="mt-2 max-w-2xl text-[30px] font-semibold leading-[1.02] text-brandSecondary lg:text-[34px]">
                    {activeField.label}
                  </h2>
                </div>
                <span className="rounded-full bg-brandHighlight-100 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.26em] text-brandSecondary">
                  {activeValue ? 'Saved' : 'Optional'}
                </span>
              </div>

              <p className="mt-3 max-w-xl text-sm leading-6 text-brandSecondary/66">
                {activeField.helper}
              </p>

              <div className="mt-5 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-brandSecondary/10">
                  <div
                    className="h-full rounded-full bg-brandSecondary transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-xs uppercase tracking-[0.24em] text-brandSecondary/45">
                  {completedCount}/{FIELD_SECTIONS.length} answered
                </span>
              </div>

              <div className="mt-5 grid min-h-0 flex-1 auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {activeField.choices.map((choice) => {
                  const active = activeValue === choice.value;

                  return (
                    <button
                      key={choice.value as string}
                      type="button"
                      onClick={() => handleChoiceSelect(choice.value)}
                      className={cn(
                        'group flex min-h-0 flex-col justify-between rounded-[24px] border px-5 py-4 text-left transition-all duration-200',
                        active
                          ? 'border-brandSecondary bg-brandSecondary text-white shadow-[0_18px_40px_rgba(18,26,34,0.16)]'
                          : 'border-black/5 bg-white text-brandSecondary hover:-translate-y-0.5 hover:border-brandSecondary/20 hover:bg-white',
                      )}
                      aria-pressed={active}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-base font-medium leading-6">{choice.label}</span>
                        <span
                          className={cn(
                            'mt-1 h-2.5 w-2.5 rounded-full transition-colors',
                            active ? 'bg-brandHighlight-200' : 'bg-brandSecondary/20 group-hover:bg-brandSecondary/40',
                          )}
                        />
                      </div>
                      <p className={cn('mt-3 text-sm leading-6', active ? 'text-white/76' : 'text-brandSecondary/58')}>
                        {choice.detail}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/6 pt-4">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={goBack}
                    disabled={activeIndex === 0}
                    className="h-11 rounded-full border-brandSecondary/15 bg-white px-5 text-sm font-medium text-brandSecondary hover:bg-brandSecondary/5"
                  >
                    Back
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSkip}
                    className="h-11 rounded-full border-brandSecondary/15 bg-white px-5 text-sm font-medium text-brandSecondary hover:bg-brandSecondary/5"
                  >
                    Skip
                  </Button>
                </div>

                <Button
                  type="button"
                  onClick={goNext}
                  disabled={!isHydrated}
                  className="h-11 rounded-full bg-brandSecondary px-6 text-sm font-medium text-white hover:bg-brandSecondary/90"
                >
                  {isLastStep ? 'Get recommendations' : 'Next question'}
                </Button>
              </div>
            </section>
          </div>
        </div>

        <div className="relative min-h-[280px] overflow-hidden lg:h-full">
          <div className="absolute inset-0 bg-[linear-gradient(155deg,#131b25_0%,#1e2a39_45%,#45596d_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.18),transparent_32%),linear-gradient(180deg,rgba(12,17,24,0.06),rgba(12,17,24,0.44))]" />

          <div className="relative z-10 flex h-full min-h-0 flex-col justify-between gap-5 p-5 md:p-6 lg:p-7">
            <div className="rounded-[24px] border border-white/12 bg-white/8 p-4 text-white backdrop-blur">
              <p className="text-[11px] uppercase tracking-[0.28em] text-white/50">Tasco brand spotlight</p>
              <h3 className="mt-3 text-2xl font-semibold leading-tight">
                {activeIllustration.brand} {activeIllustration.model}
              </h3>
              <p className="mt-3 text-sm leading-6 text-white/72">
                {activeIllustration.note}
              </p>
            </div>

            <div className="relative mx-auto flex w-full max-w-[420px] flex-1 items-center">
              <CarIllustration
                paint={activeIllustration.visual.paint}
                wheels={activeIllustration.visual.wheels}
                interior={activeIllustration.visual.interior}
                performance={activeIllustration.visual.performance}
                className="aspect-[1.12/1] w-full bg-transparent"
              />
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export const ModelSelector = () => <ProfileScreen />;
