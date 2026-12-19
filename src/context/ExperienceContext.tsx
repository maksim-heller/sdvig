import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { soundEngine } from '../lib/soundEngine';

export type HeroMode = 'static' | 'wave' | 'fracture';

export interface LeadPreset {
  type?: string;
  intensity?: number;
}

export interface ExperienceContextValue {
  heroMode: HeroMode;
  setHeroMode: (mode: HeroMode) => void;
  xrayMode: boolean;
  setXrayMode: (enabled: boolean) => void;
  toggleXray: () => void;
  collapsed: boolean;
  setCollapsed: (next: boolean) => void;
  toggleCollapse: () => void;
  secretCode: string | null;
  setSecretCode: (code: string | null) => void;
  isLeadOpen: boolean;
  leadPreset: LeadPreset;
  openLead: (preset?: LeadPreset) => void;
  closeLead: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean, options?: { unlock?: boolean; feedback?: boolean }) => void;
  toggleSound: () => void;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  const [heroMode, setHeroModeState] = useState<HeroMode>('wave');
  const [xrayMode, setXrayModeState] = useState(false);
  const [collapsed, setCollapsedState] = useState(false);
  const [secretCode, setSecretCode] = useState<string | null>(null);
  const [isLeadOpen, setIsLeadOpen] = useState(false);
  const [leadPreset, setLeadPreset] = useState<LeadPreset>({});
  const [soundEnabled, setSoundEnabledState] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  const setSoundEnabled = useCallback(
    (enabled: boolean, options?: { unlock?: boolean; feedback?: boolean }) => {
      if (enabled && options?.unlock !== false) {
        soundEngine.unlock();
      }
      soundEngine.setEnabled(enabled);
      setSoundEnabledState(enabled);
      if (enabled && options?.feedback) {
        soundEngine.playChord(0);
      }
    },
    []
  );

  const toggleSound = useCallback(() => {
    setSoundEnabledState((prev) => {
      const next = !prev;
      if (next) {
        soundEngine.unlock();
        soundEngine.setEnabled(true);
        soundEngine.playSwitch();
      } else {
        soundEngine.setEnabled(false);
      }
      return next;
    });
  }, []);

  const setHeroMode = useCallback((mode: HeroMode) => {
    setHeroModeState(mode);
    soundEngine.playSwitch();
  }, []);

  const setXrayMode = useCallback((enabled: boolean) => {
    setXrayModeState((prev) => {
      if (prev !== enabled && enabled) {
        soundEngine.playScan();
      }
      return enabled;
    });
  }, []);

  const toggleXray = useCallback(() => {
    setXrayModeState((prev) => {
      const next = !prev;
      if (next) {
        soundEngine.playScan();
      } else {
        soundEngine.playClick();
      }
      return next;
    });
  }, []);

  const setCollapsed = useCallback((next: boolean) => {
    setCollapsedState((prev) => {
      if (prev !== next) {
        if (next) soundEngine.playCollapse();
        else soundEngine.playRestore();
      }
      return next;
    });
  }, []);

  const toggleCollapse = useCallback(() => {
    setCollapsedState((prev) => {
      const next = !prev;
      if (next) soundEngine.playCollapse();
      else soundEngine.playRestore();
      return next;
    });
  }, []);

  const openLead = useCallback((preset?: LeadPreset) => {
    soundEngine.playClick();
    if (preset) {
      setLeadPreset(preset);
    } else {
      setLeadPreset({});
    }
    setIsLeadOpen(true);
  }, []);

  const closeLead = useCallback(() => {
    soundEngine.playClick();
    setIsLeadOpen(false);
  }, []);

  const value = useMemo<ExperienceContextValue>(
    () => ({
      heroMode,
      setHeroMode,
      xrayMode,
      setXrayMode,
      toggleXray,
      collapsed,
      setCollapsed,
      toggleCollapse,
      secretCode,
      setSecretCode,
      isLeadOpen,
      leadPreset,
      openLead,
      closeLead,
      soundEnabled,
      setSoundEnabled,
      toggleSound,
    }),
    [
      heroMode,
      setHeroMode,
      xrayMode,
      setXrayMode,
      toggleXray,
      collapsed,
      setCollapsed,
      toggleCollapse,
      secretCode,
      isLeadOpen,
      leadPreset,
      openLead,
      closeLead,
      soundEnabled,
      setSoundEnabled,
      toggleSound,
    ]
  );

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>;
}

export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error('useExperience must be used inside ExperienceProvider');
  }
  return ctx;
}
