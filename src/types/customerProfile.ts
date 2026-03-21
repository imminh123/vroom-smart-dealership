export type LifeStage =
  | 'first-time-buyer'
  | 'young-professional'
  | 'growing-family'
  | 'established-family'
  | 'executive-owner';

export type DrivingMix =
  | 'mostly-city'
  | 'balanced'
  | 'mostly-highway'
  | 'weekend-trips';

export type PrimaryUseNeed =
  | 'commuting'
  | 'family'
  | 'business'
  | 'adventure'
  | 'status';

export type BudgetRange =
  | 'under-700m'
  | '700m-1b'
  | '1b-1_5b'
  | '1_5b-plus';

export type FinanceIntent =
  | 'cash'
  | 'bank-loan'
  | 'monthly-payment'
  | 'compare-options';

export interface CustomerProfile {
  lifeStage: LifeStage;
  drivingMix: DrivingMix;
  primaryUseNeed: PrimaryUseNeed;
  budgetRange: BudgetRange;
  financeIntent: FinanceIntent;
}

export interface CustomerProfileDraft {
  lifeStage: LifeStage | '';
  drivingMix: DrivingMix | '';
  primaryUseNeed: PrimaryUseNeed | '';
  budgetRange: BudgetRange | '';
  financeIntent: FinanceIntent | '';
}

export const REQUIRED_CUSTOMER_PROFILE_FIELDS: Array<keyof CustomerProfile> = [
  'lifeStage',
  'drivingMix',
  'primaryUseNeed',
  'budgetRange',
  'financeIntent',
];

export const createEmptyCustomerProfile = (): CustomerProfileDraft => ({
  lifeStage: '',
  drivingMix: '',
  primaryUseNeed: '',
  budgetRange: '',
  financeIntent: '',
});

export const isCustomerProfileComplete = (
  profile: CustomerProfileDraft | Partial<CustomerProfile> | null | undefined,
): profile is CustomerProfile =>
  REQUIRED_CUSTOMER_PROFILE_FIELDS.every((field) => Boolean(profile?.[field]));

export const getMissingCustomerProfileFields = (
  profile: CustomerProfileDraft | Partial<CustomerProfile> | null | undefined,
): Array<keyof CustomerProfile> =>
  REQUIRED_CUSTOMER_PROFILE_FIELDS.filter((field) => !profile?.[field]);
