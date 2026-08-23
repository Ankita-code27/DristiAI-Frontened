import { createContext, useContext, useState, useCallback } from 'react';

/**
 * Carries one screening's state across the wizard's routes
 * (patient -> image -> quality -> processing -> result -> XAI -> review
 * -> referral) without needing a heavier state library. Cleared on
 * `reset()` when a new screening starts.
 *
 * Shape mirrors the eventual backend screening record:
 * { screeningId, patient, image, imageQuality, qualityScore, prediction,
 *   confidence, heatmap, recommendation, reviewerNotes, referralStatus, createdAt }
 */
const ScreeningFlowContext = createContext(null);

export function ScreeningFlowProvider({ children }) {
  const [draft, setDraft] = useState(null);

  const update = useCallback((patch) => {
    setDraft((prev) => ({ ...(prev || {}), ...patch }));
  }, []);

  const reset = useCallback(() => setDraft(null), []);

  return (
    <ScreeningFlowContext.Provider value={{ draft, update, reset }}>
      {children}
    </ScreeningFlowContext.Provider>
  );
}

export function useScreeningFlow() {
  const ctx = useContext(ScreeningFlowContext);
  if (!ctx) throw new Error('useScreeningFlow must be used within ScreeningFlowProvider');
  return ctx;
}
