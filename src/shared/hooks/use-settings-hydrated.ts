import { useSyncExternalStore } from 'react';

import {
  hasSettingsHydrationFailed,
  onSettingsHydrationFailed,
  useSettingsStore,
} from '@/shared/store/settings-store';

const subscribe = (onChange: () => void) => {
  const unsubscribeFinish = useSettingsStore.persist.onFinishHydration(onChange);
  const unsubscribeFailed = onSettingsHydrationFailed(onChange);
  return () => {
    unsubscribeFinish();
    unsubscribeFailed();
  };
};

const getSnapshot = () => useSettingsStore.persist.hasHydrated() || hasSettingsHydrationFailed();

export function useSettingsHydrated(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot);
}
