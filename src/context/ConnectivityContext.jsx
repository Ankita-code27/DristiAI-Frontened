import { createContext, useContext, useState, useCallback, useEffect } from 'react';

/**
 * Simulates rural connectivity behavior: an online/offline flag, a queue
 * of unsynced records, and a "last synced" timestamp. This is a UI-level
 * simulation only — no real local persistence or background sync is
 * implemented yet. Swap `syncNow()`'s body for a real sync call (and
 * `isOnline` for `navigator.onLine` + a real connectivity check) when
 * offline storage is built.
 */
const ConnectivityContext = createContext(null);

export function ConnectivityProvider({ children }) {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSync, setPendingSync] = useState(0);
  const [lastSync, setLastSync] = useState(new Date());

  const toggleOnline = useCallback(() => {
    setIsOnline((prev) => {
      if (prev) setPendingSync((n) => n); // going offline: keep current queue
      return !prev;
    });
  }, []);

  const queueRecord = useCallback(() => {
    if (!isOnline) setPendingSync((n) => n + 1);
  }, [isOnline]);

  const syncNow = useCallback(async () => {
    if (!isOnline || pendingSync === 0) return;
    await new Promise((res) => setTimeout(res, 900));
    setPendingSync(0);
    setLastSync(new Date());
  }, [isOnline, pendingSync]);

  // Auto-sync the moment connectivity returns, like a real device would.
  useEffect(() => {
    if (isOnline && pendingSync > 0) syncNow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline]);

  return (
    <ConnectivityContext.Provider value={{ isOnline, toggleOnline, pendingSync, queueRecord, lastSync, syncNow }}>
      {children}
    </ConnectivityContext.Provider>
  );
}

export function useConnectivity() {
  const ctx = useContext(ConnectivityContext);
  if (!ctx) throw new Error('useConnectivity must be used within ConnectivityProvider');
  return ctx;
}
