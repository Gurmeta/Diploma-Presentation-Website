import { Check, CheckCircle2 } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import SlideHeader from '../components/SlideHeader';

export default function ConclusionSlide() {
  const { t } = useI18n();
  const c = t.conclusion;

  return (
    <div>
      <SlideHeader title={c.heading} lede={c.subtitle} icon={CheckCircle2} />

      <div className="grid grid-cols-1 gap-8 lg:gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] items-start">
        <section className="aero-glass rounded-xl p-5 sm:p-6" aria-labelledby="benefits-heading">
          <h2 id="benefits-heading" className="font-semibold text-lg text-ink mb-2">
            {c.benefitsHeading}
          </h2>
          <ul>
            {c.benefits.map((b, i) => (
              <li
                key={b.title}
                className={`flex gap-3.5 py-4 ${i > 0 ? 'border-t aero-hairline' : 'pt-3'}`}
              >
                <span
                  className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-add-soft text-add"
                  aria-hidden="true"
                >
                  <Check size={14} strokeWidth={2.8} />
                </span>
                <p className="text-sm leading-relaxed text-ink-2">
                  <strong className="font-semibold text-ink">{b.title}</strong> {b.text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="aero-terminal rounded-xl p-6 lg:p-8" aria-labelledby="summary-heading">
          <h2 id="summary-heading" className="font-semibold text-white text-lg mb-3">
            {c.summaryHeading}
          </h2>
          <p className="text-sm leading-relaxed text-term-text/88">{c.summary}</p>

          <dl className="mt-7 pt-6 border-t border-white/14 grid grid-cols-3 gap-4">
            {c.stats.map((stat) => (
              <div key={stat.label}>
                <dd
                  className="font-semibold text-white leading-none tabular-nums"
                  style={{ fontSize: 'clamp(1.2rem, 0.8rem + 1.2vw, 2rem)' }}
                >
                  {stat.value}
                </dd>
                <dt className="text-[0.7rem] leading-snug text-term-text/68 mt-2">{stat.label}</dt>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
