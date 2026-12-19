import { LANGS, useI18n, type Lang } from '../i18n/I18nProvider';
import FlagBadge, { type FlagCode } from './FlagBadge';

const META: Record<Lang, { short: string; full: string; flag: FlagCode }> = {
  bg: { short: 'BG', full: 'Български', flag: 'bg' },
  en: { short: 'EN', full: 'English', flag: 'gb' },
};

export default function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.ui.languageLabel}
      className="inline-flex items-center p-0.5 rounded-lg aero-glass shrink-0"
    >
      {LANGS.map((code) => {
        const active = code === lang;
        const item = META[code];
        return (
          <button
            key={code}
            type="button"
            lang={code}
            onClick={() => setLang(code)}
            aria-pressed={active}
            aria-label={item.full}
            title={item.full}
            className={`inline-flex items-center gap-1.5 px-2 py-1.5 text-[0.72rem] font-semibold tracking-wide rounded-[6px] transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
              active
                ? 'aero-btn-primary text-white'
                : 'text-ink-2 hover:text-ink hover:bg-azure-soft'
            }`}
          >
            <FlagBadge code={item.flag} size="sm" />
            <span>{item.short}</span>
          </button>
        );
      })}
    </div>
  );
}
