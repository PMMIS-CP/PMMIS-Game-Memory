import { useState } from 'react';
import {
  Bug,
  Code2,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { toast } from 'sonner';
import { usePreferences } from '../../preferences/PreferencesContext';
import { useGameSettings } from '../../game/settingsContext';
import { useHistory } from '../../history/HistoryContext';
import { getStorageBackendLabel } from '../../lib/storage';
import { APP_VERSION } from '../../config/app';
import { Card, CardHeader } from '../../ui/Card';
import { Switch } from '../../ui/Switch';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { Badge } from '../../ui/Kbd';
import { faNumber } from '../../lib/format';

const MODE_LABELS = {
  recall: 'یادآوری',
  calculation: 'محاسبه',
  equation: 'معادله',
} as const;

export default function DeveloperSettings({
  onOpenOrbPanel,
}: {
  onOpenOrbPanel: () => void;
}) {
  const { preferences, setDeveloperMode, resetOrb, resetPreferences } =
    usePreferences();
  const { state, hydrated } = useGameSettings();
  const history = useHistory();
  const [confirmReset, setConfirmReset] = useState(false);

  const enabled = preferences.developerMode;

  return (
    <div className="space-y-4">
      <Card tone={enabled ? 'accent' : 'default'}>
        <CardHeader
          title="حالت توسعه"
          description="پنل تنظیمات اورب و پنل تست رویدادها همیشه در برنامه هستند؛ در حالت عادی فقط غیرفعال می‌شوند. با روشن‌کردن این کلید فعال می‌شوند."
          action={
            enabled ? (
              <Badge tone="dev">
                <Bug className="h-3 w-3" aria-hidden="true" /> فعال
              </Badge>
            ) : (
              <Badge tone="neutral">غیرفعال</Badge>
            )
          }
        />
        <Switch
          label="فعال‌سازی ابزارهای توسعه"
          description="شامل پنل پیشرفته‌ی اورب، پنل تست ۱۳ رویداد و اطلاعات تشخیصی."
          checked={enabled}
          onChange={(next) => {
            setDeveloperMode(next);
            toast.success(
              next
                ? 'حالت توسعه فعال شد. پنل اورب از گوشه‌ی صفحه در دسترس است.'
                : 'حالت توسعه غیرفعال شد.',
            );
          }}
        />

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            variant={enabled ? 'primary' : 'secondary'}
            size="sm"
            disabled={!enabled}
            leadingIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
            onClick={onOpenOrbPanel}
          >
            باز کردن پنل اورب
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={!enabled}
            leadingIcon={<ExternalLink className="h-3.5 w-3.5" />}
            onClick={() => {
              const toggle = document.querySelector<HTMLButtonElement>(
                '[data-dev-panel-toggle]',
              );
              if (!toggle) return;
              toggle.scrollIntoView({ behavior: 'smooth', block: 'end' });
              if (toggle.getAttribute('aria-expanded') !== 'true') {
                toggle.click();
              }
            }}
          >
            پنل تست رویدادها
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="تشخیص"
          description="اگه خطایی دیدی یا می‌خوای رفتار بازی رو دقیق‌تر بررسی کنی، این اطلاعات به کارت می‌آن."
          action={<Code2 className="h-4 w-4 text-zinc-500" aria-hidden="true" />}
        />
        <dl className="grid grid-cols-2 gap-2 text-[11px]">
          <Info label="نسخه" value={APP_VERSION} mono />
          <Info
            label="حالت بازی"
            value={MODE_LABELS[state.settings.mode]}
          />
          <Info label="قفل تنظیمات" value={state.locked ? 'بله' : 'خیر'} />
          <Info label="بازیابی تنظیمات" value={hydrated ? 'کامل' : 'در جریان'} />
          <Info label="ذخیره‌سازی" value={getStorageBackendLabel()} mono />
          <Info
            label="راندها"
            value={`${faNumber(history.rounds.length)} راند`}
          />
          <Info
            label="صدا"
            value={
              preferences.soundEnabled
                ? `روشن (${faNumber(Math.round(preferences.soundVolume * 100))}٪)`
                : 'خاموش'
            }
          />
          <Info label="اورب" value={preferences.showOrb ? 'روشن' : 'خاموش'} />
        </dl>
      </Card>

      <Card>
        <CardHeader
          title="بازنشانی ابزارهای ظاهری"
          description="پیکربندی اورب برمی‌گرده به حالت اول؛ تنظیمات بازی و تاریخچه دست نمی‌خورن."
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => {
              resetOrb();
              toast.success('تنظیمات اورب بازنشانی شد.');
            }}
          >
            بازنشانی اورب
          </Button>
          <Button
            size="sm"
            variant="danger"
            leadingIcon={<ShieldCheck className="h-3.5 w-3.5" />}
            onClick={() => setConfirmReset(true)}
          >
            بازنشانی همه‌ی ترجیحات
          </Button>
        </div>
      </Card>

      <Dialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="بازنشانی همه‌ی ترجیحات؟"
        description="تم، صدا، تنظیمات اورب و حالت توسعه برمی‌گردن به اول. تاریخچه و تنظیمات بازی پاک نمی‌شن."
        footer={
          <div className="flex gap-2">
            <Button
              variant="danger"
              block
              onClick={() => {
                resetPreferences();
                setConfirmReset(false);
                toast.success('ترجیحات بازنشانی شد.');
              }}
            >
              بازنشانی
            </Button>
            <Button
              variant="secondary"
              block
              onClick={() => setConfirmReset(false)}
              data-autofocus
            >
              انصراف
            </Button>
          </div>
        }
      />
    </div>
  );
}

function Info({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg bg-white/[0.03] px-2.5 py-1.5">
      <dt className="text-[10px] text-zinc-500">{label}</dt>
      <dd
        className={`mt-0.5 text-zinc-200 ${mono ? 'font-mono' : ''}`}
        dir="auto"
      >
        {value}
      </dd>
    </div>
  );
}

