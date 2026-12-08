import { useCallback, useEffect, useRef, useState } from "react";
import {
  GUIDE_FIT_STORAGE_KEY, defaultGuideFitStore, markHintSeen, markNoticeSeen, normalizeGuideFitStore, recordChipShown, recordOpened,
  recordQuiet, recordStay, setGuideFitEnabled, type GuideFitStore
} from "./store";

// GR1 (2026-12-08): the guide-suggestion memory of this device as React state. Loaded once the account storage is ready,
// saved on every change. Until it has loaded the notice counts as not seen, so nothing is asked of the server.

export type GuideFitStoreApi = {
  store: GuideFitStore;
  /** The latest value, readable from async callbacks that closed over an older render. */
  storeRef: { current: GuideFitStore };
  loaded: boolean;
  setEnabled: (enabled: boolean) => void;
  acknowledgeNotice: () => void;
  acknowledgeHint: () => void;
  chipShown: () => void;
  stay: (target: string, topicKey: string) => void;
  opened: () => void;
  quiet: () => void;
};

export function useGuideFitStore(options: {
  ready: boolean;
  loadJson: <T>(key: string, fallback: T) => Promise<T>;
  saveJson: <T>(key: string, value: T) => Promise<void> | void;
  now?: () => Date;
}): GuideFitStoreApi {
  const { ready, loadJson, saveJson } = options;
  const now = options.now ?? (() => new Date());
  const [store, setStore] = useState<GuideFitStore>(defaultGuideFitStore);
  const [loaded, setLoaded] = useState(false);
  const storeRef = useRef<GuideFitStore>(defaultGuideFitStore);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!ready) return undefined;
    let active = true;
    void loadJson<unknown>(GUIDE_FIT_STORAGE_KEY, null).then((raw) => {
      if (!active) return;
      const next = normalizeGuideFitStore(raw, now());
      storeRef.current = next;
      loadedRef.current = true;
      setStore(next);
      setLoaded(true);
    }).catch(() => {
      // An unreadable store leaves the defaults; the notice is shown again, nothing is asked before it is answered.
      if (!active) return;
      loadedRef.current = true;
      setLoaded(true);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const update = useCallback((change: (current: GuideFitStore) => GuideFitStore) => {
    const next = change(storeRef.current);
    storeRef.current = next;
    setStore(next);
    if (loadedRef.current) void saveJson(GUIDE_FIT_STORAGE_KEY, next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saveJson]);

  return {
    store,
    storeRef,
    loaded,
    setEnabled: (enabled) => update((current) => setGuideFitEnabled(current, enabled)),
    acknowledgeNotice: () => update(markNoticeSeen),
    acknowledgeHint: () => update(markHintSeen),
    chipShown: () => update((current) => recordChipShown(current, now())),
    stay: (target, topicKey) => update((current) => recordStay(current, target, topicKey, now())),
    opened: () => update((current) => recordOpened(current, now())),
    quiet: () => update((current) => recordQuiet(current, now()))
  };
}
