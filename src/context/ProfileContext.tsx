import React, { createContext, useContext, useState, useCallback } from 'react';
import { DEFAULT_PROFILE } from '../lib/constants';
import {
  loadStoredProfile,
  resetAllStoredProfile,
  resetStoredProfileSection,
  saveStoredProfileSection,
} from '../lib/storage';
import type { PortfolioProfileData, ProfileSectionKey } from '../types/portfolio';

interface ProfileContextValue {
  profile: PortfolioProfileData;
  isCustomized: boolean;
  lastUpdated: Record<string, string>;
  refreshProfile: () => void;
  saveSection: <K extends ProfileSectionKey>(
    section: K,
    content: PortfolioProfileData[K]
  ) => { ok: boolean; error?: string };
  resetSection: (section: ProfileSectionKey) => { ok: boolean; error?: string };
  resetProfile: () => void;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = loadStoredProfile();
  const [profile, setProfile] = useState<PortfolioProfileData>(initial.profile);
  const [isCustomized, setIsCustomized] = useState<boolean>(initial.isCustomized);
  const [lastUpdated, setLastUpdated] = useState<Record<string, string>>(initial.lastUpdated);

  const refreshProfile = useCallback(() => {
    const loaded = loadStoredProfile();
    setProfile(loaded.profile);
    setIsCustomized(loaded.isCustomized);
    setLastUpdated(loaded.lastUpdated);
  }, []);

  const saveSection = useCallback(
    <K extends ProfileSectionKey>(section: K, content: PortfolioProfileData[K]) => {
      const res = saveStoredProfileSection(section, content);
      if (!res.ok) {
        return { ok: false, error: res.error };
      }
      setProfile((prev) => ({
        ...prev,
        [section]: content,
      }));
      setIsCustomized(true);
      if (res.updatedAt) {
        setLastUpdated((prev) => ({ ...prev, [section]: res.updatedAt as string }));
      }
      return { ok: true };
    },
    []
  );

  const resetSection = useCallback((section: ProfileSectionKey) => {
    const res = resetStoredProfileSection(section);
    if (!res.ok) {
      return { ok: false, error: res.error };
    }
    const loaded = loadStoredProfile();
    setProfile(loaded.profile);
    setLastUpdated(loaded.lastUpdated);
    return { ok: true };
  }, []);

  const resetProfile = useCallback(() => {
    resetAllStoredProfile();
    setProfile(DEFAULT_PROFILE);
    setIsCustomized(false);
    setLastUpdated({});
  }, []);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        isCustomized,
        lastUpdated,
        refreshProfile,
        saveSection,
        resetSection,
        resetProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = (): ProfileContextValue => {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return ctx;
};
