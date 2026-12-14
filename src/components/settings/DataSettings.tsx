import { useRef, useState } from 'react';
import { Database, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { useHistory } from '../../history/HistoryContext';
import { useGameSettings } from '../../game/settingsContext';
import { normalizeGameSettings } from '../../data/schemas';
import { getStorageBackendLabel } from '../../lib/storage';
import { downloadText, readTextFile } from '../../lib/download';
import { Card, CardHeader } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { faNumber } from '../../lib/format';

export default function DataSettings() {
  const history = useHistory();
  const { state, replaceSettings, reset } = useGameSettings();

  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const historyInput = useRef<HTMLInputElement>(null);
  const settingsInput = useRef<HTMLInputElement>(null);

  const storageLabel = getStorageBackendLabel();

  const exportHistory = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadText(`game-memory-history-${stamp}.json`, history.exportJson());
    toast.success('تاریخچه ذخیره شد!');
  };

  const exportSettings = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadText(
      `game-memory-settings-${stamp}.json`,
      JSON.stringify(
        {
          version: 1,
          exportedAt: new Date().toISOString(),
          settings: state.settings,
        },
        null,
        2,
      ),
    );
    toast.success('تنظیمات ذخیره شد!');
  };

  const handleHistoryFile = async (file: File) => {
    try {
      const text = await readTextFile(file);
      const result = history.importJson(text);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    } catch {
      toast.error('خواندن فایل ناموفق بود.');
    }
  };

  const handleSettingsFile = async (file: File) => {
    try {
      const text = await readTextFile(file);
      const parsed: unknown = JSON.parse(text);
      const root =
        parsed && typeof parsed === 'object'
          ? (parsed as Record<string, unknown>)
          : {};
      const source = 'settings' in root ? root.settings : parsed;
      if (!source || typeof source !== 'object') {
        toast.error('فایل تنظیمات معتبر نیست.');
        return;
      }
      replaceSettings(normalizeGameSettings(source));
      toast.success('تنظیمات بازیابی شد!');
    } catch {
      toast.error('فایل JSON معتبر نیست.');
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="ذخیره‌سازی"
          description="تنظیمات و تاریخچه خودکار روی همین دستگاه ذخیره می‌شن."
          action={<Database className="h-4 w-4 text-zinc-500" aria-hidden="true" />}
        />
        <dl className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl bg-white/[0.03] px-3 py-2">
            <dt className="text-[10px] text-zinc-500">موتور ذخیره‌سازی</dt>
            <dd className="mt-0.5 font-mono text-zinc-200">{storageLabel}</dd>
          </div>
          <div className="rounded-xl bg-white/[0.03] px-3 py-2">
            <dt className="text-[10px] text-zinc-500">راندهای ذخیره‌شده</dt>
            <dd className="mt-0.5 font-mono text-zinc-200">
              {faNumber(history.rounds.length)}
            </dd>
          </div>
        </dl>
      </Card>

      <Card>
        <CardHeader
          title="تاریخچهٔ راندها"
          description="یه نسخهٔ JSON بگیر؛ هم برای پشتیبان خوبه، هم برای بردن به دستگاه دیگه."
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            leadingIcon={<Download className="h-3.5 w-3.5" />}
            onClick={exportHistory}
            disabled={history.rounds.length === 0}
          >
            خروجی تاریخچه
          </Button>
          <Button
            size="sm"
            variant="secondary"
            leadingIcon={<Upload className="h-3.5 w-3.5" />}
            onClick={() => historyInput.current?.click()}
          >
            ورود تاریخچه
          </Button>
          <Button
            size="sm"
            variant="danger"
            leadingIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => setConfirmClear(true)}
            disabled={history.rounds.length === 0}
          >
            پاک‌کردن تاریخچه
          </Button>
        </div>
        <input
          ref={historyInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="انتخاب فایل تاریخچه"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleHistoryFile(file);
            event.target.value = '';
          }}
        />
      </Card>

      <Card>
        <CardHeader
          title="تنظیمات بازی"
          description="از تنظیماتت نسخهٔ پشتیبان بگیر یا همه‌چیز رو برگردون به حالت اول."
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="secondary"
            leadingIcon={<Download className="h-3.5 w-3.5" />}
            onClick={exportSettings}
          >
            خروجی تنظیمات
          </Button>
          <Button
            size="sm"
            variant="secondary"
            leadingIcon={<Upload className="h-3.5 w-3.5" />}
            onClick={() => settingsInput.current?.click()}
          >
            ورود تنظیمات
          </Button>
          <Button
            size="sm"
            variant="danger"
            leadingIcon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => setConfirmReset(true)}
          >
            بازنشانی تنظیمات
          </Button>
        </div>
        <input
          ref={settingsInput}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="انتخاب فایل تنظیمات"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleSettingsFile(file);
            event.target.value = '';
          }}
        />
      </Card>

      <Dialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        title="تاریخچه پاک بشه؟"
        description="همهٔ راندهای ذخیره‌شده حذف می‌شن و برگشتی هم در کار نیست. اگه لازمشون داری، اول خروجی بگیر."
        footer={
          <div className="flex gap-2">
            <Button
              variant="danger"
              block
              leadingIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => {
                void history.clear();
                setConfirmClear(false);
                toast.success('تاریخچه پاک شد.');
              }}
            >
              پاک کن
            </Button>
            <Button
              variant="secondary"
              block
              onClick={() => setConfirmClear(false)}
              data-autofocus
            >
              انصراف
            </Button>
          </div>
        }
      />

      <Dialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="تنظیمات بازی برگرده به اول؟"
        description="تنظیمات بازی به حالت پیش‌فرض برمی‌گرده؛ تاریخچه، تم و صدا دست نمی‌خورن."
        footer={
          <div className="flex gap-2">
            <Button
              variant="danger"
              block
              onClick={() => {
                reset();
                setConfirmReset(false);
                toast.success('تنظیمات بازنشانی شد.');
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

