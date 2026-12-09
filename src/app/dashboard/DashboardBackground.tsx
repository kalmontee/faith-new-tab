import { useSettingsHydrated } from '@/shared/hooks/use-settings-hydrated';
import { useSettingsStore } from '@/shared/store/settings-store';
import { getPageBackground } from '@/shared/utils/background';

interface DashboardBackgroundProps {
  children: React.ReactNode;
}

export function DashboardBackground({ children }: DashboardBackgroundProps) {
  const backgroundId = useSettingsStore((s) => s.backgroundId);
  const solidColor = useSettingsStore((s) => s.backgroundSolidColor);
  const hydrated = useSettingsHydrated();
  // Until settings load, stay transparent so the background painted by early-background.js shows through.
  const background = hydrated ? getPageBackground(backgroundId, solidColor) : undefined;

  return (
    <div data-app-background className="relative min-h-screen w-full overflow-hidden" style={{ background }}>
      <div className="relative z-10 flex min-h-screen w-full flex-col">{children}</div>
    </div>
  );
}
