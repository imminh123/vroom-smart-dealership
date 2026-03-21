import { createEmptyCustomerProfile, type CustomerProfileDraft } from '@/types/customerProfile';

export const PROFILE_STORAGE_KEY = 'smart-dealership.customer-profile';

export const loadStoredCustomerProfile = (): CustomerProfileDraft => {
  if (typeof window === 'undefined') {
    return createEmptyCustomerProfile();
  }

  try {
    const raw = window.sessionStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return createEmptyCustomerProfile();

    const parsed = JSON.parse(raw) as Partial<CustomerProfileDraft>;
    return {
      lifeStage: parsed.lifeStage ?? '',
      drivingMix: parsed.drivingMix ?? '',
      primaryUseNeed: parsed.primaryUseNeed ?? '',
      budgetRange: parsed.budgetRange ?? '',
      financeIntent: parsed.financeIntent ?? '',
    };
  } catch {
    return createEmptyCustomerProfile();
  }
};

export const saveStoredCustomerProfile = (profile: CustomerProfileDraft) => {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
};

export const clearStoredCustomerProfile = () => {
  if (typeof window === 'undefined') return;
  window.sessionStorage.removeItem(PROFILE_STORAGE_KEY);
};
