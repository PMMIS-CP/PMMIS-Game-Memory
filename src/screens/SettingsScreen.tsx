import { Code2, Database, Gamepad2, Palette } from 'lucide-react';
import GameSettingsPanel from '../components/game/GameSettingsPanel';
import StartRoundButton from '../components/game/StartRoundButton';
import AppearanceSettings from '../components/settings/AppearanceSettings';
import DataSettings from '../components/settings/DataSettings';
import DeveloperSettings from '../components/settings/DeveloperSettings';
import { PageHeader } from '../ui/PageHeader';
import { Tabs, type TabItem } from '../ui/Tabs';
import { useGameSettings } from '../game/settingsContext';
import { usePreferences } from '../preferences/PreferencesContext';
import { PRESET_LABELS } from '../game/presets';
import { Badge } from '../ui/Kbd';

type TabId = 'game' | 'appearance' | 'data' | 'dev';

export type SettingsTab = TabId;

const TABS: ReadonlyArray<TabItem<TabId>> = [
  { id: 'game', label: 'بازی', icon: <Gamepad2 className="h-3.5 w-3.5" /> },
  {
    id: 'appearance',
    label: 'ظاهر و صدا',
    icon: <Palette className="h-3.5 w-3.5" />,
  },
  { id: 'data', label: 'داده', icon: <Database className="h-3.5 w-3.5" /> },
  { id: 'dev', label: 'توسعه', icon: <Code2 className="h-3.5 w-3.5" /> },
];

const MODE_LABELS = {
  recall: 'یادآوری',
  calculation: 'محاسبه',
  equation: 'معادله',
} as const;

export default function SettingsScreen({
  onStart,
  onBack,
  onOpenOrbPanel = () => {},
  tab,
  onTabChange,
}: {
  onStart: () => void;
  onBack: () => void;
  onOpenOrbPanel?: () => void;
  tab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
}) {
  const { state } = useGameSettings();
  const { preferences } = usePreferences();

  const { settings } = state;

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl px-4 pb-24 sm:px-6">
          <PageHeader
            title="تنظیمات"
            subtitle={`${MODE_LABELS[settings.mode]} · ${
              PRESET_LABELS[settings.common.preset]
            }`}
            onBack={onBack}
            backLabel="بازگشت به منو"
            actions={
              preferences.developerMode ? (
                <Badge tone="dev">حالت توسعه</Badge>
              ) : null
            }
          />

          <Tabs
            items={TABS}
            value={tab}
            onChange={onTabChange}
            label="بخش‌های تنظیمات"
            className="mb-4"
          />

          <div role="tabpanel" aria-label="محتوای تنظیمات" className="pb-2">
            {tab === 'game' && <GameSettingsPanel />}
            {tab === 'appearance' && <AppearanceSettings />}
            {tab === 'data' && <DataSettings />}
            {tab === 'dev' && (
              <DeveloperSettings onOpenOrbPanel={onOpenOrbPanel} />
            )}
          </div>
        </div>
      </div>

      {tab === 'game' && (
        <div className="border-t border-white/10 bg-zinc-950/80 p-3 backdrop-blur sm:p-4">
          <div className="mx-auto w-full max-w-2xl">
            <StartRoundButton onStart={onStart} />
            <p className="mt-2 text-center text-[10px] text-zinc-500">
              با شروع راند، تنظیمات قفل می‌شن تا وسط بازی قاطی نشن.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
