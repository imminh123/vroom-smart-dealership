import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  createEmptyCustomerProfile,
  isCustomerProfileComplete,
  type BudgetRange,
  type CustomerProfile,
  type CustomerProfileDraft,
  type DrivingMix,
  type FinanceIntent,
  type LifeStage,
  type PrimaryUseNeed,
} from '@/types/customerProfile';
import {
  clearStoredCustomerProfile,
  loadStoredCustomerProfile,
  saveStoredCustomerProfile,
} from './profileStorage';

interface ProfileContextValue {
  profile: CustomerProfileDraft;
  isHydrated: boolean;
  isComplete: boolean;
  setProfile: (profile: CustomerProfileDraft) => void;
  setField: (field: keyof CustomerProfileDraft, value: CustomerProfileDraft[keyof CustomerProfileDraft]) => void;
  resetProfile: () => void;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export const ProfileProvider = ({ children }: { children: ReactNode }) => {
  const [profile, setProfileState] = useState<CustomerProfileDraft>(createEmptyCustomerProfile);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setProfileState(loadStoredCustomerProfile());
    setIsHydrated(true);
  }, []);

  const setProfile = useCallback((nextProfile: CustomerProfileDraft) => {
    saveStoredCustomerProfile(nextProfile);
    setProfileState(nextProfile);
  }, []);

  const setField = useCallback<ProfileContextValue['setField']>((field, value) => {
    setProfileState((current) => {
      const nextProfile: CustomerProfileDraft = {
        ...current,
        [field]: value,
      };
      saveStoredCustomerProfile(nextProfile);
      return nextProfile;
    });
  }, []);

  const resetProfile = useCallback(() => {
    clearStoredCustomerProfile();
    setProfileState(createEmptyCustomerProfile());
  }, []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      isHydrated,
      isComplete: isCustomerProfileComplete(profile),
      setProfile,
      setField,
      resetProfile,
    }),
    [isHydrated, profile, resetProfile, setField, setProfile],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};

export type {
  BudgetRange,
  CustomerProfile,
  CustomerProfileDraft,
  DrivingMix,
  FinanceIntent,
  LifeStage,
  PrimaryUseNeed,
};
