import { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  Code2,
  Gamepad2,
  Info,
  Keyboard,
  LifeBuoy,
  Palette,
  Play,
  Search,
  Timer,
  Type,
  X,
  type LucideIcon,
} from 'lucide-react';
import {
  HELP_CATEGORIES,
  HELP_ITEM_COUNT,
  searchHelp,
  type HelpCategory,
} from '../../content/help';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { cn } from '../../ui/cn';


const CATEGORY_ICONS: Record<HelpCategory['id'], LucideIcon> = {
  start: Play,
  modes: Gamepad2,
  input: Type,
  timing: Timer,
  stats: BarChart3,
  look: Palette,
  dev: Code2,
  keyboard: Keyboard,
  fixes: LifeBuoy,
  about: Info,
};

const ALL = 'all';

export default function HelpDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(ALL);
  const [openItem, setOpenItem] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const matches = useMemo(
    () => searchHelp(query, category === ALL ? null : category),
    [query, category],
  );

  const resultCount = useMemo(
    () => matches.reduce((total, match) => total + match.items.length, 0),
    [matches],
  );

  const searching = query.trim().length > 0;
  const total = `${resultCount}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="راهنمای بازی"
      description="همه‌ی سؤال‌ها و مشکل‌های رایج، دسته‌بندی‌شده و قابل جست‌وجو."
      size="lg"
      footer={
        <Button block onClick={onClose} data-autofocus>
          متوجه شدم
        </Button>
      }
    >
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="جست‌وجو در راهنما"
            placeholder="چی می‌خوای پیدا کنی؟ مثلاً «اعشار» یا «صدا»"
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2 pl-9 pr-9 text-xs text-zinc-100 placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                searchRef.current?.focus();
              }}
              aria-label="پاک کردن جست‌وجو"
              className="absolute left-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="دسته‌بندی راهنما"
          className="no-scrollbar flex gap-1 overflow-x-auto pb-0.5"
        >
          <CategoryChip
            active={category === ALL}
            onClick={() => setCategory(ALL)}
            label="همه"
          />
          {HELP_CATEGORIES.map((item) => {
            const Icon = CATEGORY_ICONS[item.id];
            return (
              <CategoryChip
                key={item.id}
                active={category === item.id}
                onClick={() => setCategory(item.id)}
                label={item.title}
                icon={<Icon className="h-3 w-3" aria-hidden="true" />}
              />
            );
          })}
        </div>

        <p className="px-1 text-[10px] text-zinc-500" aria-live="polite">
          {searching
            ? `${total} نتیجه برای «${query.trim()}»`
            : `${HELP_ITEM_COUNT} پاسخ در ${HELP_CATEGORIES.length} دسته`}
        </p>

        <div className="max-h-[50vh] space-y-3 overflow-y-auto pl-1 pr-0.5">
          {matches.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-center">
              <p className="text-xs font-medium text-zinc-200">
                چیزی پیدا نشد.
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                کلمه‌ی دیگه‌ای امتحان کن یا دسته‌ی «همه» رو انتخاب کن.
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setQuery('');
                  setCategory(ALL);
                }}
              >
                نمایش همه‌ی راهنما
              </Button>
            </div>
          ) : (
            matches.map(({ category: matchCategory, items }) => {
              const Icon = CATEGORY_ICONS[matchCategory.id];
              return (
                <section
                  key={matchCategory.id}
                  aria-label={matchCategory.title}
                  className="rounded-xl border border-white/10 bg-white/[0.03] p-2"
                >
                  <div className="mb-1.5 flex items-center gap-1.5 px-1 pt-0.5">
                    <Icon
                      className="h-3.5 w-3.5 text-indigo-300"
                      aria-hidden="true"
                    />
                    <h3 className="text-[11px] font-semibold text-zinc-100">
                      {matchCategory.title}
                    </h3>
                  </div>
                  <p className="mb-2 px-1 text-[10px] leading-relaxed text-zinc-500">
                    {matchCategory.blurb}
                  </p>

                  <ul className="space-y-1">
                    {items.map((item) => {
                      const expanded = searching || openItem === item.id;
                      const panelId = `help-panel-${item.id}`;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-controls={panelId}
                            onClick={() =>
                              setOpenItem(expanded ? null : item.id)
                            }
                            className={cn(
                              'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-right text-[11px] transition',
                              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
                              expanded
                                ? 'bg-indigo-500/10 text-zinc-50'
                                : 'text-zinc-300 hover:bg-white/5',
                            )}
                          >
                            <span className="font-medium">{item.question}</span>
                            <ChevronDown
                              className={cn(
                                'h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform',
                                expanded && 'rotate-180',
                              )}
                              aria-hidden="true"
                            />
                          </button>
                          {expanded ? (
                            <p
                              id={panelId}
                              className="px-2 pb-2 pt-0.5 text-[11px] leading-relaxed text-zinc-400"
                            >
                              {item.answer}
                            </p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })
          )}
        </div>

        <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] leading-relaxed text-zinc-500">
          نکته: ارقام فارسی، عربی و لاتین همه پذیرفته می‌شن؛ هر کدوم راحت‌تری
          بنویس. اگه سؤالت این‌جا نبود، توی بخش «اگر مشکلی پیش اومد» رو بگرد.
        </p>
      </div>
    </Dialog>
  );
}

function CategoryChip({
  active,
  onClick,
  label,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] transition',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
        active
          ? 'border-indigo-400/40 bg-indigo-500/20 text-indigo-100'
          : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-100',
      )}
    >
      {icon}
      {label}
    </button>
  );
}
