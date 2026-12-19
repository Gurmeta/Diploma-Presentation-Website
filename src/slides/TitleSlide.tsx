import { Award, GraduationCap, MapPin } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import PlanPanel from '../components/PlanPanel';
import TechLogo from '../components/TechLogo';
import FlagBadge from '../components/FlagBadge';

const STACK = [
  {
    name: 'Terraform',
    items: [{ path: 'terraform/terraform-original.svg', fallback: 'terraform' as const }],
  },
  {
    name: 'Microsoft Azure',
    items: [{ path: 'azure/azure-original.svg', fallback: 'azure' as const }],
  },
  {
    name: 'NGINX',
    items: [{ path: 'nginx/nginx-original.svg', fallback: 'nginx' as const }],
  },
  {
    name: 'HTML · CSS · JS',
    items: [
      { path: 'html5/html5-original.svg', fallback: 'web' as const },
      { path: 'css3/css3-original.svg', fallback: 'web' as const },
      { path: 'javascript/javascript-original.svg', fallback: 'web' as const },
    ],
  },
];

export default function TitleSlide() {
  const { t } = useI18n();
  const p = t.people;

  return (
    <div className="grid grid-cols-1 gap-8 lg:gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] items-center">
      <div>
        <div className="flex items-center gap-2.5 text-sm font-medium text-azure mb-4">
          <FlagBadge code="bg" size="sm" />
          <span>{t.title.kicker}</span>
        </div>

        <h1
          className="font-semibold text-ink tracking-[-0.025em] leading-[1.08] text-balance wrap-anywhere"
          style={{ fontSize: 'clamp(1.95rem, 1.15rem + 2.85vw, 3.35rem)' }}
        >
          {t.title.heading}
        </h1>

        <p className="slide-lede mt-5">{t.title.subtitle}</p>

        <ul aria-label={t.title.stack} className="mt-7 flex flex-wrap gap-2.5 text-sm text-ink">
          {STACK.map((group) => (
            <li
              key={group.name}
              className="aero-glass-interactive inline-flex items-center gap-2 px-3 py-2 rounded-lg"
            >
              <span className="inline-flex items-center gap-1.5">
                {group.items.map((logo) => (
                  <TechLogo key={logo.path} path={logo.path} fallback={logo.fallback} size={18} />
                ))}
              </span>
              <span className="font-medium text-[0.82rem] whitespace-nowrap">{group.name}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-8 aero-glass rounded-xl p-5 sm:p-6 grid sm:grid-cols-2 gap-x-8 gap-y-5">
          <div className="flex gap-3">
            <span
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-azure-soft text-azure shrink-0 mt-0.5"
              aria-hidden="true"
            >
              <GraduationCap size={18} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <dt className="text-xs text-ink-3 mb-0.5">{p.studentLabel}</dt>
              <dd className="font-semibold text-[1.02rem] leading-snug text-ink">{p.studentName}</dd>
              <dd className="text-sm text-ink-2 mt-0.5">{p.program}</dd>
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
              <dd className="text-sm text-ink-2 mt-1">{p.department}</dd>
              <dd className="flex items-center gap-1.5 text-xs text-ink-3 mt-1">
                <MapPin size={12} className="shrink-0" aria-hidden="true" />
                <span>{p.place}</span>
              </dd>
            </div>
          </div>
        </dl>
      </div>

      <div className="lg:pt-2">
        <PlanPanel />
      </div>
    </div>
  );
}
