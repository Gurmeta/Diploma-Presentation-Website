import logo from '../assets/utp-logo.jpg';
import { useI18n } from '../i18n/I18nProvider';

export default function VutpLogo() {
  const { t } = useI18n();

  return (
    <div className="flex items-center gap-3 select-none min-w-0">
      <img src={logo} alt={t.ui.logoAlt} className="logo-img h-11 w-auto object-contain shrink-0" />
      <div className="flex flex-col leading-tight pl-1 min-w-0">
        <span className="font-semibold text-ink tracking-wide whitespace-nowrap">{t.ui.universityShort}</span>
        <span className="hidden sm:block text-[0.68rem] text-ink-3 leading-snug max-w-[11rem] truncate">
          {t.ui.universityName}
        </span>
      </div>
    </div>
  );
}
