import { BookOpen, CheckCircle, Network, Quote, Target, TrendingUp, type LucideIcon } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import SlideHeader from '../components/SlideHeader';

const ICONS: LucideIcon[] = [BookOpen, CheckCircle, Network, TrendingUp];

export default function GoalSlide() {
  const { t } = useI18n();

  return (
    <div>
      <SlideHeader title={t.goal.heading} lede={t.goal.subtitle} icon={Target} />

      <blockquote
        className="aero-glass rounded-xl p-6 lg:p-9 text-ink max-w-[54rem] leading-[1.45] text-pretty relative overflow-hidden"
        style={{ fontSize: 'clamp(1.12rem, 0.88rem + 0.9vw, 1.7rem)' }}
      >
        <Quote size={26} className="text-azure/65 mb-3" strokeWidth={1.6} aria-hidden="true" />
        <p>
          {t.goal.quote.map((part, i) =>
            part.strong ? (
              <strong key={i} className="font-semibold text-azure">
                {part.text}
              </strong>
            ) : (
              <span key={i}>{part.text}</span>
            ),
          )}
        </p>
      </blockquote>

      <ul className="mt-8 grid md:grid-cols-2 gap-4 lg:gap-5">
        {t.goal.subgoals.map((goal, i) => {
          const Icon = ICONS[i] ?? CheckCircle;
          return (
            <li key={goal.title} className="aero-glass-interactive rounded-xl p-5 flex gap-4">
              <span
                className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-azure-soft text-azure shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <Icon size={19} strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <h2 className="font-semibold text-ink leading-snug">{goal.title}</h2>
                <p className="text-sm text-ink-2 leading-relaxed mt-1.5 prose-measure">{goal.text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
