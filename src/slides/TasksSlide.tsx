import {
  CheckSquare,
  Code2,
  Globe,
  ListChecks,
  Search,
  Server,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import SlideHeader from '../components/SlideHeader';

const TASK_ICONS: LucideIcon[] = [Search, ShieldCheck, Code2, Server, Globe, CheckSquare];

export default function TasksSlide() {
  const { t } = useI18n();

  return (
    <div>
      <SlideHeader title={t.tasks.heading} lede={t.tasks.subtitle} icon={ListChecks} />

      <ol className="grid md:grid-cols-2 gap-4 lg:gap-5">
        {t.tasks.items.map((task, i) => {
          const Icon = TASK_ICONS[i] ?? CheckSquare;
          return (
            <li key={task.title} className="aero-glass-interactive rounded-xl p-5 flex gap-4">
              <div className="flex flex-col items-center gap-2 shrink-0 w-10">
                <span className="mono text-lg font-semibold text-azure tabular-nums leading-none">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-azure-soft text-azure"
                  aria-hidden="true"
                >
                  <Icon size={15} strokeWidth={1.85} />
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="font-semibold text-ink leading-snug">{task.title}</h2>
                <p className="text-sm text-ink-2 leading-relaxed mt-1.5 prose-measure">{task.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
