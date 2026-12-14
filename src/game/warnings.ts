import { WARNING_THRESHOLDS } from './constants';
import type { GameSettings } from './types';
import { operandRange } from './engines/decomposition';

export type WarningLevel = 'yellow' | 'red';

export type SettingsWarning = {
  id: string;
  level: WarningLevel;
  message: string;
};


export function getSettingsWarnings(
  settings: GameSettings,
): SettingsWarning[] {
  const warnings: SettingsWarning[] = [];
  const { mode, common, recall, calculation } = settings;
  if (common.displayDuration < WARNING_THRESHOLDS.displayDurationYellow) {
    warnings.push({
      id: 'display-duration-low',
      level: 'yellow',
      message: 'زمان نمایش خیلی کمه؛ شاید فرصت نکنی عدد رو بخونی.',
    });
  }

  if (
    common.answerTimeLimit !== 'infinity' &&
    common.answerTimeLimit < WARNING_THRESHOLDS.answerTimeLimitYellow
  ) {
    warnings.push({
      id: 'answer-time-low',
      level: 'yellow',
      message: 'زمان پاسخ کمه؛ یه کم فشار می‌آد. اگه اذیت شدی بیشترش کن.',
    });
  }
  if (mode === 'recall') {
    if (recall.itemCount > WARNING_THRESHOLDS.itemCountRed) {
      warnings.push({
        id: 'item-count-red',
        level: 'red',
        message: 'این تعداد عدد از توان حافظه‌ی کوتاه‌مدت خیلی بیشتره!',
      });
    } else if (recall.itemCount > WARNING_THRESHOLDS.itemCountYellow) {
      warnings.push({
        id: 'item-count-yellow',
        level: 'yellow',
        message: 'تعداد عددها از حالت معمول بیشتره؛ سخت‌تر می‌شه.',
      });
    }
  }
  if (mode === 'calculation') {
    if (calculation.answerDigits > WARNING_THRESHOLDS.answerDigitsRed) {
      warnings.push({
        id: 'answer-digits-red',
        level: 'red',
        message:
          'این تعداد رقم برای جواب، حساب ذهنی رو دیگه خیلی سخت می‌کنه.',
      });
    } else if (
      calculation.answerDigits > WARNING_THRESHOLDS.answerDigitsYellow
    ) {
      warnings.push({
        id: 'answer-digits-yellow',
        level: 'yellow',
        message: 'جواب چند رقمیه؛ حسابش یه کم سخت‌تر می‌شه.',
      });
    }
  }
  warnings.push(...getIncompatibilityWarnings(settings));
  return warnings.sort((a, b) => {
    const rank = (level: WarningLevel) => (level === 'red' ? 0 : 1);
    return rank(a.level) - rank(b.level);
  });
}


export function getIncompatibilityWarnings(
  settings: GameSettings,
): SettingsWarning[] {
  const warnings: SettingsWarning[] = [];
  const { mode, calculation, equation } = settings;

  if (mode === 'calculation') {
    const { operation, operandCount, operandDigits, answerDigits } =
      calculation;
    const opRange = operandRange(operandDigits);
    const ansRange = operandRange(answerDigits);

    if (operation === 'sum') {
      const minSum = operandCount * opRange.min;
      const maxSum = operandCount * opRange.max;
      if (minSum > ansRange.max || maxSum < ansRange.min) {
        warnings.push({
          id: 'incompat-sum-range',
          level: 'red',
          message:
            'با این تنظیمات، جواب جمع هیچ‌وقت توی بازه‌ی رقم‌هایی که انتخاب کردی نمی‌افته.',
        });
      }
    } else if (operation === 'product') {
      const minProduct = Math.pow(opRange.min, operandCount);
      const maxProduct = Math.pow(opRange.max, operandCount);
      if (minProduct > ansRange.max || maxProduct < ansRange.min) {
        warnings.push({
          id: 'incompat-product-range',
          level: 'red',
          message:
            'با این تنظیمات، جواب ضرب هیچ‌وقت توی بازه‌ی رقم‌هایی که انتخاب کردی نمی‌افته.',
        });
      }
    } else if (operation === 'divide' && !calculation.allowDecimal) {
      if (operandDigits > answerDigits + 1) {
        warnings.push({
          id: 'incompat-divide-integer',
          level: 'yellow',
          message:
            'تقسیم بدون اعشار با این رقم‌ها سخته؛ ممکنه سؤال ساده‌تری بیاد.',
        });
      }
    }
  }

  if (mode === 'equation' && equation.template === 'ax+b=c') {
    const xRange = operandRange(equation.xDigits);
    const coeffRange = operandRange(equation.coefficientDigits);
    const maxC = coeffRange.max * xRange.max + coeffRange.max;
    if (maxC > Number.MAX_SAFE_INTEGER) {
      warnings.push({
        id: 'incompat-equation-overflow',
        level: 'red',
        message: 'این اعداد ممکنه از دقت محاسبه بیرون بزنن؛ رقم‌ها رو کمتر کن.',
      });
    }
  }

  return warnings;
}

export function hasBlockingWarning(warnings: SettingsWarning[]): boolean {
  return warnings.some((warning) => warning.level === 'red');
}
