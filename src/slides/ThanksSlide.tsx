import { Award, Building2, GraduationCap, MapPin } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import FlagBadge from '../components/FlagBadge';
import edelweissMacro from '../assets/images/edelweiss_macro_pearl_1797718400975.jpg';

export default function ThanksSlide() {
  const { t } = useI18n();
  const p = t.people;

  return (
    <div className="py-4 lg:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] gap-8 lg:gap-12 items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-azure mb-4">
            <FlagBadge code="bg" size="sm" />
            <span>{p.place}</span>
          </div>

          <h1
            className="font-semibold text-ink tracking-[-0.025em] leading-[1.06] text-balance"
            style={{ fontSize: 'clamp(2.2rem, 1.25rem + 3.6vw, 4rem)' }}
          >
            {t.thanks.heading}
          </h1>
          <p className="slide-lede mt-5">{t.thanks.text}</p>
        </div>

        <div className="flex justify-start lg:justify-end">
          <div className="aero-glass rounded-2xl p-2.5 max-w-[16rem] w-full">
            <div className="overflow-hidden rounded-xl aspect-square bg-paper">
              <img
                src={edelweissMacro}
                alt="Alpine edelweiss"
                className="w-full h-full object-cover"
                width={320}
                height={320}
                decoding="async"
              />
            </div>
          </div>
        </div>
      </div>

      <dl className="mt-10 aero-glass rounded-xl p-6 grid sm:grid-cols-3 gap-x-8 gap-y-6">
        <div className="flex gap-3">
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-azure-soft text-azure shrink-0 mt-0.5"
            aria-hidden="true"
          >
            <GraduationCap size={18} strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <dt className="text-xs text-ink-3 mb-0.5">{p.studentLabel}</dt>
            <dd className="font-semibold text-ink">{p.studentName}</dd>
            <dd className="mono text-xs text-ink-3 mt-1 tabular-nums">{p.facultyNo}</dd>
          </div>
        </div>

        <div className="flex gap-3">
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-azure-soft text-azure shrink-0 mt-0.5"
            aria-hidden="true"
          >
            <Award size={18} strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <dt className="text-xs text-ink-3 mb-0.5">{p.supervisorLabel}</dt>
            <dd className="font-semibold leading-snug text-ink">{p.supervisorName}</dd>
          </div>
        </div>

        <div className="flex gap-3">
          <span
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-azure-soft text-azure shrink-0 mt-0.5"
            aria-hidden="true"
          >
            <Building2 size={18} strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <dt className="text-xs text-ink-3 mb-0.5">{t.thanks.departmentLabel}</dt>
            <dd className="font-semibold text-ink">{p.shortDepartment}</dd>
            <dd className="flex items-center gap-1.5 text-xs text-ink-3 mt-1">
              <MapPin size={12} className="shrink-0" aria-hidden="true" />
              <span>{p.place}</span>
            </dd>
          </div>
        </div>
      </dl>
    </div>
  );
}
