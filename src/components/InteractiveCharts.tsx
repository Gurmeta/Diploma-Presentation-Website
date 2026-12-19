import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Activity, Calculator, Check, Cpu, Globe, HardDrive, Scale, Server, type LucideIcon } from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import FlagBadge, { type FlagCode } from './FlagBadge';

type Tab = 'comparison' | 'calculator' | 'latencies';

/** 0-100 ratings per metric, in the same order as `charts.metrics` in the dictionaries. */
const SCORES = [
  { terraform: 100, scripts: 60, manual: 10 },
  { terraform: 95, scripts: 50, manual: 5 },
  { terraform: 100, scripts: 40, manual: 0 },
  { terraform: 90, scripts: 25, manual: 0 },
  { terraform: 95, scripts: 45, manual: 15 },
];

/** Round-trip latency to Sofia in ms, same order as `charts.latency.regions`. */
const LATENCIES = [32, 45, 54, 68];
const REGION_FLAGS: FlagCode[] = ['pl', 'de', 'nl', 'ie'];
const MAX_LATENCY = 120;

// Monthly prices in EUR for Poland Central (Standard_D2s_v3)
const VM_RATE = 16.1;
const DISK_RATE_PER_GB = 0.043; // Standard LRS
const IP_RATE = 3.65; // Static Standard public IP
const BGN_PER_EUR = 1.95583;

const METHOD_COLORS = {
  terraform: 'bg-tf',
  scripts: 'bg-warn',
  manual: 'bg-err',
} as const;

function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <div>
      <div className="flex justify-between gap-4 text-sm mb-1.5">
        <span className="text-ink font-medium">{label}</span>
        <span className="mono font-semibold tabular-nums text-ink">{value}%</span>
      </div>
      <div className="h-2.5 bg-rule-soft rounded-full overflow-hidden">
        <motion.div
          initial={reduceMotion ? false : { scaleX: 0 }}
          animate={{ scaleX: value / 100 }}
          transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
          className={`h-full origin-left rounded-full aero-gloss-fill ${color}`}
        />
      </div>
    </div>
  );
}

interface SliderProps {
  icon: ReactNode;
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  minLabel: string;
  maxLabel: string;
}

function Slider({ icon, label, valueLabel, min, max, step = 1, value, onChange, minLabel, maxLabel }: SliderProps) {
  return (
    <div>
      <label className="flex justify-between items-baseline gap-4 text-sm mb-2">
        <span className="flex items-center gap-2 text-ink font-medium">
          {icon}
          {label}
        </span>
        <span className="mono font-semibold text-azure tabular-nums">{valueLabel}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value, 10))}
        className="w-full accent-azure cursor-pointer"
      />
      <div className="flex justify-between text-xs text-ink-3 mt-1 tabular-nums">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

export default function InteractiveCharts() {
  const { t } = useI18n();
  const c = t.charts;
  const reduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<Tab>('comparison');
  const [selectedMetric, setSelectedMetric] = useState<number>(0);

  const [vmCount, setVmCount] = useState<number>(1);
  const [diskSize, setDiskSize] = useState<number>(30); // GB
  const [ipCount, setIpCount] = useState<number>(1);
  const [currency, setCurrency] = useState<'EUR' | 'BGN'>('BGN');

  const money = new Intl.NumberFormat(t.ui.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const rate = currency === 'BGN' ? BGN_PER_EUR : 1;
  const unit = currency === 'BGN' ? c.calculator.unitBgn : c.calculator.unitEur;
  const vmCost = vmCount * VM_RATE * rate;
  const diskCost = diskSize * DISK_RATE_PER_GB * vmCount * rate;
  const ipCost = ipCount * IP_RATE * rate;
  const total = vmCost + diskCost + ipCost;

  const metric = c.metrics[selectedMetric];
  const score = SCORES[selectedMetric];

  const tabs: { id: Tab; label: string; icon: LucideIcon }[] = [
    { id: 'comparison', label: c.tabs.comparison, icon: Scale },
    { id: 'calculator', label: c.tabs.calculator, icon: Calculator },
    { id: 'latencies', label: c.tabs.latencies, icon: Activity },
  ];

  // Arrow keys, Home and End move between tabs (roving tabindex)
  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    e.stopPropagation();
    setActiveTab(tabs[next].id);
    document.getElementById(`tab-${tabs[next].id}`)?.focus();
  };

  return (
    <div className="w-full min-w-0">
      <div
        role="tablist"
        aria-label={t.slides[7].title}
        className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-xl aero-glass mb-7 max-w-full"
      >
        {tabs.map((tab, tabIndex) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={active}
              aria-controls={`panel-${tab.id}`}
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => onTabKeyDown(e, tabIndex)}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-2 shrink-0 whitespace-nowrap px-4 py-2 text-sm rounded-lg transition-colors cursor-pointer ${
                active ? 'text-white font-semibold' : 'text-ink-2 hover:text-ink hover:bg-azure-soft/60'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={reduceMotion ? undefined : 'charts-active-tab'}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 rounded-lg aero-btn-primary pointer-events-none"
                  aria-hidden="true"
                />
              )}
              <Icon size={15} className="relative z-10 shrink-0" aria-hidden="true" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'comparison' && (
        <div
          role="tabpanel"
          id="panel-comparison"
          aria-labelledby="tab-comparison"
          className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start"
        >
          <section className="aero-glass rounded-xl p-5">
            <h2 className="text-sm font-semibold text-ink mb-3">{c.criteria}</h2>
            <ul className="flex flex-col gap-1.5">
              {c.metrics.map((m, index) => {
                const selected = selectedMetric === index;
                return (
                  <li key={m.name}>
                    <button
                      type="button"
                      onClick={() => setSelectedMetric(index)}
                      aria-pressed={selected}
                      className={`w-full flex items-baseline justify-between gap-4 py-2.5 px-3.5 text-left rounded-lg transition-all cursor-pointer ${
                        selected
                          ? 'aero-btn-primary text-white'
                          : 'text-ink hover:bg-azure-soft/65'
                      }`}
                    >
                      <span className={selected ? 'font-semibold text-sm' : 'font-medium text-sm'}>{m.name}</span>
                      <span className={`text-xs shrink-0 ${selected ? 'text-white/80' : 'text-ink-3'}`}>
                        {m.category}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="aero-glass rounded-xl p-6">
            <p className="text-xs text-azure font-medium mb-1">{c.analysis}</p>
            <h3 className="text-xl font-semibold text-ink mb-2.5">{metric.name}</h3>
            <p className="text-sm text-ink-2 leading-relaxed prose-measure mb-7">{metric.description}</p>

            <div className="flex flex-col gap-5">
              <Bar label={c.methods.terraform} value={score.terraform} color={METHOD_COLORS.terraform} />
              <Bar label={c.methods.scripts} value={score.scripts} color={METHOD_COLORS.scripts} />
              <Bar label={c.methods.manual} value={score.manual} color={METHOD_COLORS.manual} />
            </div>

            <p className="mt-7 pt-4 border-t aero-hairline text-xs text-ink-3">{c.comparisonNote}</p>
          </section>
        </div>
      )}

      {activeTab === 'calculator' && (
        <div
          role="tabpanel"
          id="panel-calculator"
          aria-labelledby="tab-calculator"
          className="grid grid-cols-1 gap-6 lg:grid-cols-2 items-stretch"
        >
          <section className="aero-glass rounded-xl p-6 flex flex-col gap-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-semibold text-ink">{c.calculator.title}</h2>
                <p className="text-sm text-ink-3 mt-0.5">{c.calculator.hint}</p>
              </div>
              <div
                role="group"
                aria-label={c.calculator.monthly}
                className="inline-flex p-0.5 rounded-lg aero-glass shrink-0"
              >
                {(['BGN', 'EUR'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    aria-pressed={currency === code}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                      currency === code ? 'aero-btn-primary text-white' : 'text-ink-2 hover:text-ink'
                    }`}
                  >
                    {code === 'BGN' ? c.calculator.currencyBgn : c.calculator.currencyEur}
                  </button>
                ))}
              </div>
            </div>

            <Slider
              icon={<Cpu size={16} className="text-azure" aria-hidden="true" />}
              label={c.calculator.vms}
              valueLabel={c.calculator.count(vmCount)}
              min={1}
              max={5}
              value={vmCount}
              onChange={setVmCount}
              minLabel={c.calculator.count(1)}
              maxLabel={c.calculator.count(5)}
            />
            <Slider
              icon={<HardDrive size={16} className="text-azure" aria-hidden="true" />}
              label={c.calculator.disk}
              valueLabel={`${diskSize} GB`}
              min={30}
              max={250}
              step={10}
              value={diskSize}
              onChange={setDiskSize}
              minLabel="30 GB"
              maxLabel="250 GB"
            />
            <Slider
              icon={<Globe size={16} className="text-azure" aria-hidden="true" />}
              label={c.calculator.ips}
              valueLabel={c.calculator.count(ipCount)}
              min={1}
              max={3}
              value={ipCount}
              onChange={setIpCount}
              minLabel={c.calculator.count(1)}
              maxLabel={c.calculator.count(3)}
            />
          </section>

          <section className="aero-terminal rounded-xl p-6 lg:p-8 flex flex-col justify-between" aria-live="polite">
            <div>
              <p className="inline-flex items-center gap-2 text-xs text-term-text/72">
                <FlagBadge code="pl" size="sm" />
                <span>{c.calculator.pricing}</span>
              </p>
              <h3 className="text-sm font-medium text-white mt-2">{c.calculator.monthly}</h3>

              <p className="flex items-baseline gap-2 mt-3 mb-7">
                <span
                  className="font-semibold text-white tabular-nums leading-none"
                  style={{ fontSize: 'clamp(2.4rem, 1.55rem + 2.3vw, 3.6rem)' }}
                >
                  {money.format(total)}
                </span>
                <span className="text-xl text-term-text/85">{unit}</span>
                <span className="text-sm text-term-text/62">{c.calculator.perMonth}</span>
              </p>

              <dl className="border-t border-white/14 text-sm">
                {[
                  { icon: Server, label: c.calculator.rowVms(vmCount), value: vmCost },
                  { icon: HardDrive, label: c.calculator.rowDisk(diskSize, vmCount), value: diskCost },
                  { icon: Globe, label: c.calculator.rowIps(ipCount), value: ipCost },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex justify-between items-center gap-4 py-3 border-b border-white/12">
                    <dt className="flex items-center gap-2 text-term-text/82">
                      <Icon size={14} className="text-[#85c7ff]" aria-hidden="true" />
                      {label}
                    </dt>
                    <dd className="mono text-white tabular-nums">
                      {money.format(value)} {unit}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="mt-6 text-xs text-term-text/62 leading-relaxed">* {c.calculator.note}</p>
          </section>
        </div>
      )}

      {activeTab === 'latencies' && (
        <div
          role="tabpanel"
          id="panel-latencies"
          aria-labelledby="tab-latencies"
          className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start"
        >
          <section className="aero-glass rounded-xl p-6">
            <h2 className="text-xl font-semibold text-ink mb-3">{c.latency.why}</h2>
            <p className="text-sm text-ink-2 leading-relaxed prose-measure mb-5">{c.latency.lead}</p>
            <ul>
              {c.latency.points.map((point) => (
                <li key={point.title} className="flex gap-3 py-3 border-t aero-hairline text-sm">
                  <span
                    className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-add-soft text-add"
                    aria-hidden="true"
                  >
                    <Check size={13} strokeWidth={2.8} />
                  </span>
                  <p className="text-ink-2 leading-relaxed">
                    <strong className="font-semibold text-ink">{point.title}</strong> {point.text}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="aero-glass rounded-xl p-6">
            <p className="text-xs text-azure font-medium mb-1">{c.latency.chartTitle}</p>
            <h3 className="flex items-center gap-2 text-xl font-semibold text-ink mb-6">
              <FlagBadge code="bg" size="md" />
              <span>{c.latency.chartHeading}</span>
            </h3>

            <ul className="flex flex-col gap-5">
              {c.latency.regions.map((region, i) => {
                const chosen = i === 0;
                const flag = REGION_FLAGS[i] ?? 'pl';
                return (
                  <li key={region.name}>
                    <div className="flex justify-between items-center gap-4 text-sm mb-1.5">
                      <span className={`inline-flex items-center gap-2.5 min-w-0 ${chosen ? 'font-semibold text-add' : 'text-ink font-medium'}`}>
                        <FlagBadge code={flag} size="sm" />
                        <span className="truncate">{region.name}</span>
                        {chosen && (
                          <span className="text-xs font-medium text-add shrink-0">
                            · {c.latency.chosen}
                          </span>
                        )}
                      </span>
                      <span className="mono tabular-nums font-semibold shrink-0 text-ink">~{LATENCIES[i]} ms</span>
                    </div>
                    <div className="h-3 bg-rule-soft rounded-full overflow-hidden">
                      <motion.div
                        initial={reduceMotion ? false : { scaleX: 0 }}
                        animate={{ scaleX: LATENCIES[i] / MAX_LATENCY }}
                        transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full origin-left rounded-full aero-gloss-fill ${chosen ? 'bg-add' : 'bg-azure/55'}`}
                      />
                    </div>
                    <p className="text-xs text-ink-3 mt-1">{region.note}</p>
                  </li>
                );
              })}
            </ul>

            <p className="mt-7 pt-4 border-t aero-hairline text-xs text-ink-3">* {c.latency.note}</p>
          </section>
        </div>
      )}
    </div>
  );
}
