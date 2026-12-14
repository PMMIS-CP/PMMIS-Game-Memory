import { Play, Volume2 } from 'lucide-react';
import { usePreferences } from '../../preferences/PreferencesContext';
import { soundEngine } from '../../lib/sfx';
import { Card, CardHeader } from '../../ui/Card';
import { Switch } from '../../ui/Switch';
import { SliderField } from '../../ui/Slider';
import { Button } from '../../ui/Button';
import { faPercent } from '../../lib/format';

export default function AppearanceSettings() {
  const {
    preferences,
    updateOrb,
    setShowOrb,
    setSoundEnabled,
    setSoundVolume,
  } = usePreferences();

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader
          title="ظاهر"
          description="اورب پس‌زمینه بخشی از حال‌وهوای بازیه؛ اگه دوست نداری، خاموشش کن تا تمرکزت بیشتر بشه."
        />
        <div className="space-y-2">
          <Switch
            label="نمایش اورب متحرک"
            description="خاموش‌کردن اورب، مصرف باتری رو روی دستگاه‌های ضعیف کمتر می‌کنه."
            checked={preferences.showOrb}
            onChange={setShowOrb}
          />
          <Switch
            label="تم تاریک"
            description="تم روشن فعلاً آزمایشیه و ممکنه کنتراست کاملی نداشته باشه."
            checked={preferences.orb.dark}
            onChange={(dark) => updateOrb({ dark })}
          />
          <Switch
            label="نشانگر سفارشی"
            description="اگه نشانگر دایره‌ای اورب اذیتت می‌کنه، خاموشش کن تا نشانگر سیستم برگرده."
            checked={preferences.orb.showCursor}
            onChange={(showCursor) => updateOrb({ showCursor })}
          />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="تعامل با اورب"
          description="واکنش اورب به موس و کلیک، یه بازخورد بصری قشنگ اضافه می‌کنه."
        />
        <div className="space-y-2">
          <Switch
            label="واکنش به حرکت موس"
            checked={preferences.orb.enableMouseInteraction}
            onChange={(enableMouseInteraction) =>
              updateOrb({ enableMouseInteraction })
            }
          />
          <Switch
            label="افکت کلیک و پوک"
            checked={preferences.orb.enableClickEffects}
            onChange={(enableClickEffects) => updateOrb({ enableClickEffects })}
          />
        </div>
        <div className="mt-4">
          <SliderField
            label="شعاع اورب"
            value={preferences.orb.orbRadiusPx}
            min={60}
            max={320}
            step={2}
            unit="px"
            onChange={(orbRadiusPx) => updateOrb({ orbRadiusPx })}
            hint="اورب روی صفحه‌های کوچک خودش جا می‌شه."
          />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="صدا"
          description="افکت‌های ۸بیتی همین‌جا ساخته می‌شن؛ هیچ فایل صوتی هم دانلود نمی‌شه."
          action={
            <Volume2 className="h-4 w-4 text-zinc-500" aria-hidden="true" />
          }
        />
        <div className="space-y-2">
          <Switch
            label="صدای بازی"
            description="صدای پاسخ درست/غلط، وقت‌تموم‌شدن و شروع راند."
            checked={preferences.soundEnabled}
            onChange={setSoundEnabled}
          />
        </div>
        <div className="mt-4">
          <SliderField
            label="بلندی صدا"
            value={Math.round(preferences.soundVolume * 100)}
            min={0}
            max={100}
            step={5}
            disabled={!preferences.soundEnabled}
            formatValue={(value) => faPercent(value)}
            onChange={(value) => setSoundVolume(value / 100)}
          />
        </div>
        <div className="mt-3">
          <Button
            size="sm"
            variant="secondary"
            disabled={!preferences.soundEnabled}
            leadingIcon={<Play className="h-3.5 w-3.5" />}
            onClick={() => soundEngine.play('correct')}
          >
            پخش آزمایشی
          </Button>
        </div>
      </Card>

      <p className="px-1 text-[11px] leading-relaxed text-zinc-500">
        اگر در سیستم شما «کاهش حرکت» فعال باشد، انیمیشن‌های تزئینی به‌طور
        خودکار کم‌رنگ و ساده می‌شوند؛ این رفتار قابل خاموش‌کردن نیست تا
        دسترس‌پذیری حفظ شود.
      </p>
    </div>
  );
}

