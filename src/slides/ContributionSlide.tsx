import { AlertTriangle, CheckCircle2, Wrench } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import SlideHeader from '../components/SlideHeader';

export default function ContributionSlide() {
  const { t } = useI18n();
  const c = t.contribution;

  return (
    <div>
      <SlideHeader title={c.heading} lede={c.subtitle} icon={Wrench} />

      <p className="text-ink-2 leading-relaxed prose-measure mb-7">{c.intro}</p>

      <div className="flex flex-col gap-4">
        {c.items.map((item) => (
          <article
            key={item.code}
            className="aero-glass-interactive rounded-xl p-5 sm:p-6 grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,1fr)]"
          >
            <header className="min-w-0">
              <p className="text-xs text-ink-3 mb-1">{item.area}</p>
              <h2 className="font-semibold text-ink leading-snug">{item.title}</h2>
              <p
                translate="no"
                className="mono inline-block mt-3 px-2.5 py-1 text-[0.68rem] bg-err-soft text-err rounded-md break-all"
              >
                {item.code}
              </p>
            </header>

            <section>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-ink-3 mb-2">
                <AlertTriangle size={13} className="text-warn shrink-0" aria-hidden="true" />
                <span>{c.causeLabel}</span>
              </h3>
              <p className="text-sm text-ink-2 leading-relaxed">{item.cause}</p>
            </section>

            <section>
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-add mb-2">
                <CheckCircle2 size={13} className="shrink-0" aria-hidden="true" />
                <span>{c.fixLabel}</span>
              </h3>
              <p className="text-sm text-ink leading-relaxed">{item.fix}</p>
            </section>
          </article>
        ))}
      </div>
    </div>
  );
}
