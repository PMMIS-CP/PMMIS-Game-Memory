import { useState, type ReactNode } from 'react';
import { Lock, RotateCcw, Settings2, X } from 'lucide-react';
import {
  type OrbSettings,
} from './orb/orbSettings';
import { SliderField } from '../ui/Slider';
import { Switch } from '../ui/Switch';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { cn } from '../ui/cn';

export type { OrbSettings } from './orb/orbSettings';

type TabId = 'orb' | 'particles' | 'interaction';

const TABS: { id: TabId; label: string }[] = [
  { id: 'orb', label: 'کره' },
  { id: 'particles', label: 'ذرات' },
  { id: 'interaction', label: 'تعامل' },
];

const SLIDERS_BY_TAB: Record<
  TabId,
  Array<{
    key: keyof OrbSettings;
    label: string;
    min: number;
    max: number;
    step: number;
    unit?: string;
  }>
> = {
  orb: [
    { key: 'orbRadiusPx', label: 'شعاع کره', min: 50, max: 500, step: 1, unit: 'px' },
    { key: 'numLatitudeLines', label: 'خطوط عرض', min: 2, max: 48, step: 1 },
    { key: 'orbRotationSpeed', label: 'سرعت چرخش', min: -1.5, max: 1.5, step: 0.01 },
    { key: 'orbPoleSpeed', label: 'سرعت قطب', min: -1, max: 1, step: 0.01 },
    { key: 'lineWidth', label: 'ضخامت خط', min: 0.25, max: 4, step: 0.05 },
  ],
  particles: [
    { key: 'numFlowLines', label: 'خطوط جریان', min: 0, max: 250, step: 1 },
    { key: 'particlesPerLine', label: 'ذرات در خط', min: 1, max: 12, step: 1 },
    { key: 'particleSize', label: 'اندازه ذرات', min: 0.5, max: 8, step: 0.1 },
    { key: 'floatAmplitude', label: 'دامنه شناوری', min: 0, max: 24, step: 0.5 },
    { key: 'floatSpeed', label: 'سرعت شناوری', min: 0, max: 4, step: 0.05 },
    { key: 'driftAmplitude', label: 'دامنه دریفت', min: 0, max: 1, step: 0.01 },
  ],
  interaction: [
    { key: 'attractRadius', label: 'شعاع جذب موس', min: 0, max: 300, step: 1, unit: 'px' },
    { key: 'pushRadius', label: 'شعاع فشار کلیک', min: 0, max: 500, step: 1, unit: 'px' },
    { key: 'pokeAmplitudePx', label: 'دامنه پوک', min: 0, max: 40, step: 0.5, unit: 'px' },
    { key: 'pokeDuration', label: 'مدت پوک', min: 0.5, max: 8, step: 0.1, unit: 's' },
    { key: 'maxPokes', label: 'حداکثر پوک', min: 0, max: 10, step: 1 },
  ],
};

const TOGGLES_BY_TAB: Record<
  TabId,
  Array<{ key: keyof OrbSettings; label: string; description?: string }>
> = {
  orb: [
    { key: 'dark', label: 'تم تاریک', description: 'تم روشن آزمایشی است.' },
    { key: 'showGlow', label: 'درخشش', description: 'هاله‌ی نورانی پشت کره.' },
  ],
  particles: [],
  interaction: [
    { key: 'showCursor', label: 'نشانگر سفارشی' },
    { key: 'enableMouseInteraction', label: 'تعامل با موس' },
    { key: 'enableClickEffects', label: 'افکت کلیک' },
    { key: 'enablePokeEffects', label: 'افکت پوک' },
  ],
};

export default function ControlPanel({
  settings,
  onChange,
  onReset,
  open,
  onOpenChange,
  enabled,
  onEnableRequest,
}: {
  settings: OrbSettings;
  onChange: (settings: OrbSettings) => void;
  onReset: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enabled: boolean;
  onEnableRequest: () => void;
}) {
  const [tab, setTab] = useState<TabId>('orb');
  const [showEnablePrompt, setShowEnablePrompt] = useState(false);

  const update = <K extends keyof OrbSettings>(
    key: K,
    value: OrbSettings[K],
  ) => onChange({ ...settings, [key]: value });

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (!enabled) {
            setShowEnablePrompt(true);
            return;
          }
          onOpenChange(!open);
        }}
        data-orb-native-cursor
        aria-label={
          !enabled
            ? 'تنظیمات اورب — نیازمند فعال‌سازی حالت توسعه'
            : open
              ? 'بستن تنظیمات اورب'
              : 'باز کردن تنظیمات اورب'
        }
        title={
          enabled
            ? 'تنظیمات پیشرفته‌ی اورب'
            : 'حالت توسعه غیرفعال است — برای فعال‌سازی به تنظیمات بروید'
        }
        className={cn(
          'group fixed right-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border shadow-lg backdrop-blur transition',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950',
          enabled
            ? 'border-white/10 bg-zinc-900/85 text-white hover:bg-zinc-800'
            : 'border-white/10 bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200',
        )}
      >
        {open && enabled ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Settings2 className="h-5 w-5" aria-hidden="true" />
        )}
        {!enabled ? (
          <span
            className="absolute -bottom-1 -left-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-500 text-white ring-2 ring-zinc-950"
            aria-hidden="true"
          >
            <Lock className="h-2.5 w-2.5" />
          </span>
        ) : null}
      </button>

      {enabled && open ? (
        <aside
          data-orb-native-cursor
          data-orb-modal="true"
          dir="rtl"
          role="dialog"
          aria-label="تنظیمات پیشرفته‌ی اورب"
          className="fixed inset-x-2 top-16 z-20 flex max-h-[calc(100dvh-5rem)] flex-col rounded-2xl border border-white/10 bg-zinc-950/95 text-white shadow-2xl backdrop-blur-xl sm:inset-x-auto sm:right-4 sm:w-80"
        >
          <header className="border-b border-white/10 px-4 py-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">تنظیمات پیشرفته‌ی اورب</h2>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 text-[10px] text-zinc-300 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                بازنشانی
              </button>
            </div>
            <div
              role="tablist"
              aria-label="بخش‌های تنظیمات اورب"
              className="grid grid-cols-3 gap-1 rounded-lg bg-white/5 p-1 text-xs"
            >
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    'rounded-md py-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
                    tab === item.id
                      ? 'bg-indigo-500 text-white'
                      : 'text-zinc-400 hover:text-white',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {TOGGLES_BY_TAB[tab].length > 0 ? (
              <div className="space-y-1.5">
                <SectionTitle>کلیدها</SectionTitle>
                {TOGGLES_BY_TAB[tab].map((toggle) => (
                  <Switch
                    key={toggle.key}
                    label={toggle.label}
                    description={toggle.description}
                    checked={settings[toggle.key] as boolean}
                    onChange={(value) => update(toggle.key, value as never)}
                  />
                ))}
              </div>
            ) : null}

            {SLIDERS_BY_TAB[tab].length > 0 ? (
              <div className="space-y-3">
                <SectionTitle>مقادیر</SectionTitle>
                {SLIDERS_BY_TAB[tab].map((slider) => (
                  <SliderField
                    key={slider.key}
                    label={slider.label}
                    value={settings[slider.key] as number}
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    unit={slider.unit}
                    onChange={(value) => update(slider.key, value as never)}
                  />
                ))}
              </div>
            ) : null}

            <p className="rounded-lg bg-white/[0.03] px-2.5 py-2 text-[10px] leading-relaxed text-zinc-500">
              این پنل برای آزمایش ظاهر است و روی منطق بازی اثری ندارد.
            </p>
          </div>
        </aside>
      ) : null}

      <Dialog
        open={showEnablePrompt}
        onClose={() => setShowEnablePrompt(false)}
        title="حالت توسعه غیرفعال است"
        description="پنل پیشرفته‌ی اورب حذف نشده؛ فقط در حالت عادی غیرفعال است تا رابط کاربری ساده بماند. برای استفاده، حالت توسعه را در تنظیمات روشن کنید."
        footer={
          <div className="flex gap-2">
            <Button
              block
              onClick={() => {
                setShowEnablePrompt(false);
                onEnableRequest();
              }}
              data-autofocus
            >
              رفتن به تنظیمات
            </Button>
            <Button
              variant="secondary"
              block
              onClick={() => setShowEnablePrompt(false)}
            >
              انصراف
            </Button>
          </div>
        }
      />
    </>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
      {children}
    </h3>
  );
}
