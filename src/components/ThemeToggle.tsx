import { Moon, Sun } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { useTheme } from '../theme/ThemeProvider';

export default function ThemeToggle() {
  const { t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const toDark = theme === 'light';
  const label = toDark ? t.ui.themeToDark : t.ui.themeToLight;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="aero-btn inline-flex items-center justify-center w-9 h-9 rounded-lg text-ink-2 hover:text-azure cursor-pointer shrink-0"
    >
      {toDark ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
    </button>
  );
}
