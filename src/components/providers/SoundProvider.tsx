"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import {
  playCardFlip as synthCardFlip,
  playDrawerToggle as synthDrawerToggle,
  playFlapCascade as synthFlapCascade,
  playTick as synthTick,
} from "@/lib/tactileAudio";

interface SoundContextValue {
  enabled: boolean;
  toggleSound: () => void;
  playTick: () => void;
  playFlapCascade: () => void;
  playCardFlip: () => void;
  playDrawerToggle: () => void;
}

const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  toggleSound: () => {},
  playTick: () => {},
  playFlapCascade: () => {},
  playCardFlip: () => {},
  playDrawerToggle: () => {},
});

export function useSound() {
  return useContext(SoundContext);
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  // Default state is strictly MUTED
  const [enabled, setEnabled] = useState<boolean>(false);
  const enabledRef = useRef<boolean>(false);

  const toggleSound = useCallback(() => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);

    // Immediately initialize/resume AudioContext inside this direct user click & play confirmation tick
    if (next) {
      synthTick();
    }
  }, []);

  const playTick = useCallback(() => {
    if (!enabledRef.current) return;
    synthTick();
  }, []);

  const playFlapCascade = useCallback(() => {
    if (!enabledRef.current) return;
    synthFlapCascade();
  }, []);

  const playCardFlip = useCallback(() => {
    if (!enabledRef.current) return;
    synthCardFlip();
  }, []);

  const playDrawerToggle = useCallback(() => {
    if (!enabledRef.current) return;
    synthDrawerToggle();
  }, []);

  return (
    <SoundContext.Provider
      value={{
        enabled,
        toggleSound,
        playTick,
        playFlapCascade,
        playCardFlip,
        playDrawerToggle,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
}
