import { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle,
  Globe,
  Lock,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Terminal,
  Trash2,
  Unplug,
  Wrench,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { RESOURCE_IDS, type ResourceId } from '../data/resources';
import {
  DEMO_IP,
  INITIAL_STATE,
  apply,
  breakManually,
  computePlan,
  destroy,
  init,
  isOnline,
  plan,
  type DriftKind,
  type Line,
  type LineType,
  type SimState,
  type Step,
} from '../sim/terraform';
import { getMatrixHtml } from '../utils/matrixHtml';
import ArchitectureDiagram, { type NodeStatus } from './ArchitectureDiagram';
import FlagBadge, { type FlagCode } from './FlagBadge';

type Preset = 'policy' | 'quota' | 'ok';

const TERMINAL_PROMPT = 'student@vutp MINGW64 ~/diploma/infrastructure $ ';

const LINE_STYLE: Record<LineType, string> = {
  error: 'text-[#ff9c92]',
  success: 'text-[#7ce0ab]',
  input: 'text-[#89c6ff] font-medium',
  info: 'text-term-text/88',
};

const PRESET_STYLE: Record<Preset, { icon: typeof AlertCircle; soft: string; text: string; flag: FlagCode }> = {
  policy: { icon: AlertCircle, soft: 'bg-warn-soft', text: 'text-warn', flag: 'nl' },
  quota: { icon: XCircle, soft: 'bg-err-soft', text: 'text-err', flag: 'pl' },
  ok: { icon: CheckCircle, soft: 'bg-add-soft', text: 'text-add', flag: 'pl' },
};

const REGION_FLAGS: Record<string, FlagCode> = {
  'West Europe': 'nl',
  'North Europe': 'ie',
  'Poland Central': 'pl',
};

export default function InteractiveShowcase() {
  const { t } = useI18n();
  const s = t.showcase;

  const [lines, setLines] = useState<Line[]>([
    { text: '=== Azure + Terraform IaC Terminal Sandbox ===', type: 'info' },
    { text: s.welcome, type: 'info' },
    { text: TERMINAL_PROMPT, type: 'input' },
  ]);
  const [region, setRegion] = useState('West Europe');
  const [size, setSize] = useState('Standard_B2ls_v2');
  const [sim, setSim] = useState<SimState>(INITIAL_STATE);
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<'diagram' | 'site'>('diagram');
  const logRef = useRef<HTMLDivElement>(null);

  // Pending simulation timers, cleared when the slide is left
  const timersRef = useRef<number[]>([]);
  useEffect(() => {
    const timers = timersRef;
    return () => timers.current.forEach(window.clearTimeout);
  }, []);

  // Keep the newest terminal line in view
  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const append = (...next: Line[]) => setLines((prev) => [...prev, ...next]);

  const run = (command: string, steps: Step[]) => {
    append({ text: command, type: 'input' });
    setBusy(true);
    let at = 0;
    steps.forEach((step, i) => {
      at += step.delay;
      timersRef.current.push(
        window.setTimeout(() => {
          append(...step.lines);
          setSim(step.state);
          if (i === steps.length - 1) {
            append({ text: TERMINAL_PROMPT, type: 'input' });
            setBusy(false);
          }
        }, at),
      );
    });
  };

  const config = { region, size };

  const handleClear = () =>
    setLines([
      { text: s.cleared, type: 'info' },
      { text: TERMINAL_PROMPT, type: 'input' },
    ]);

  // A changed variable makes the previous plan stale
  const changeConfig = (set: (value: string) => void, value: string) => {
    set(value);
    setSim((prev) => ({ ...prev, planned: false }));
  };

  const applyPreset = (preset: Preset) => {
    setRegion(preset === 'policy' ? 'West Europe' : 'Poland Central');
    setSize(preset === 'policy' ? 'Standard_B1s' : preset === 'quota' ? 'Standard_B2ls_v2' : 'Standard_D2s_v3');
    setSim(INITIAL_STATE);
    append({ text: s.presetLoaded[preset], type: preset === 'ok' ? 'success' : 'info' });
  };

  const breakIt = (kind: DriftKind) => {
    setSim((prev) => breakManually(prev, kind));
    append({ text: s.drift.done[kind], type: 'error' }, { text: TERMINAL_PROMPT, type: 'input' });
  };

  const online = isOnline(sim);
  const todo = sim.planned ? computePlan(sim, config) : null;
  const statuses = Object.fromEntries(
    RESOURCE_IDS.map((id): [ResourceId, NodeStatus] => {
      const drifted =
        (id === 'nsg' && sim.drift.http) || (id === 'web' && sim.drift.nginx) || (id === 'vm' && sim.drift.vm);
      if (drifted) return [id, 'drift'];
      if (todo?.add.includes(id) || todo?.change.includes(id)) return [id, 'pending'];
      return [id, sim.exists.includes(id) ? 'up' : 'off'];
    }),
  ) as Record<ResourceId, NodeStatus>;

  const activeRegionFlag = REGION_FLAGS[region] ?? 'pl';
  const secondaryButton =
    'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mono rounded-lg border border-white/18 bg-white/10 text-term-text hover:bg-white/18 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] items-start">
      {/* Left: scenarios, terraform.tfvars and the resource monitor */}
      <div className="flex flex-col gap-5 min-w-0">
        <section className="aero-glass rounded-xl p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ink mb-3">{s.presetsHeading}</h2>
          <div className="flex flex-col gap-2">
            {(['policy', 'quota', 'ok'] as const).map((preset) => {
              const style = PRESET_STYLE[preset];
              const Icon = style.icon;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  disabled={busy}
                  className="aero-btn flex items-center gap-2.5 text-left text-[0.8rem] px-3 py-2.5 rounded-lg cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-md shrink-0 ${style.soft} ${style.text}`}>
                    <Icon size={14} aria-hidden="true" />
                  </span>
                  <span className="flex-1 leading-snug text-ink">{s.presets[preset]}</span>
                  <FlagBadge code={style.flag} size="sm" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="aero-glass rounded-xl p-4 sm:p-5 flex flex-col gap-3.5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <SlidersHorizontal size={15} className="text-azure shrink-0" aria-hidden="true" />
            <code className="text-[0.78rem]" translate="no">{s.tfvars}</code>
          </h2>

          <label className="block">
            <span className="flex items-center justify-between gap-2 text-xs text-ink-3 mb-1.5">
              <span>{s.locationLabel}</span>
              <FlagBadge code={activeRegionFlag} size="sm" />
            </span>
            <select
              value={region}
              disabled={busy}
              onChange={(e) => changeConfig(setRegion, e.target.value)}
              className="aero-select w-full text-sm px-2.5 py-2 rounded-lg focus-visible:outline-azure"
            >
              <option value="West Europe">{s.regionOptions.west}</option>
              <option value="North Europe">{s.regionOptions.north}</option>
              <option value="Poland Central">{s.regionOptions.poland}</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs text-ink-3 block mb-1.5">{s.sizeLabel}</span>
            <select
              value={size}
              disabled={busy}
              onChange={(e) => changeConfig(setSize, e.target.value)}
              className="aero-select w-full text-sm px-2.5 py-2 rounded-lg focus-visible:outline-azure"
            >
              <option value="Standard_B1s">{s.sizeOptions.b1s}</option>
              <option value="Standard_B2ls_v2">{s.sizeOptions.b2}</option>
              <option value="Standard_D2s_v3">{s.sizeOptions.d2}</option>
            </select>
          </label>
        </section>

        <section className="aero-glass rounded-xl p-4 sm:p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink mb-1.5">
            <Unplug size={15} className="text-azure shrink-0" aria-hidden="true" />
            <span>{s.drift.heading}</span>
          </h2>
          <p className="text-xs text-ink-3 mb-3 leading-relaxed">{online ? s.drift.hint : s.drift.locked}</p>
          <div className="flex flex-col gap-2">
            {(['http', 'vm', 'nginx'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => breakIt(kind)}
                disabled={busy || !online}
                className="aero-btn text-left text-[0.8rem] px-3 py-2.5 rounded-lg cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {s.drift.actions[kind]}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Right: simulated Aero browser and smoked sapphire VAIO terminal */}
      <div className="flex flex-col gap-5 min-w-0">
        <div className="aero-glass rounded-xl overflow-hidden">
          <div role="group" aria-label={s.viewLabel} className="flex gap-1.5 px-3 py-2 border-b aero-hairline">
            {(['diagram', 'site'] as const).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                aria-pressed={view === id}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  view === id ? 'aero-btn-primary text-white' : 'text-ink-2 hover:text-ink hover:bg-azure-soft'
                }`}
              >
                {s.views[id]}
                {id === 'site' && online && <span className="w-2 h-2 rounded-full bg-add" aria-hidden="true" />}
              </button>
            ))}
          </div>

          {view === 'diagram' ? (
            <ArchitectureDiagram statuses={statuses} />
          ) : (
            <div className="flex flex-col h-[21rem]">
              <div className="flex items-center gap-2 px-3.5 py-2 border-b aero-hairline">
                <Lock size={13} className="text-azure shrink-0" aria-hidden="true" />
                <span className="mono text-xs text-ink-2 truncate">
                  {online ? `http://${DEMO_IP}/` : 'about:blank'}
                </span>
              </div>
              <div className="grow relative bg-white/55 dark:bg-[#0e1f33]/75">
                {online ? (
                  <iframe
                    srcDoc={getMatrixHtml(t, DEMO_IP)}
                    title={s.iframeTitle}
                    className="w-full h-full border-0 absolute inset-0"
                    sandbox="allow-scripts"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 text-center px-6">
                    <Globe size={28} className="text-azure/50 mb-1" strokeWidth={1.5} aria-hidden="true" />
                    <h3 className="text-lg font-semibold text-ink">{s.offlineTitle}</h3>
                    <p className="text-sm text-ink-3">{s.offlineText(DEMO_IP)}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="aero-terminal rounded-xl overflow-hidden flex flex-col h-[22rem]">
          <div className="aero-terminal-header flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-white">
              <Terminal size={13} className="text-[#85c7ff] shrink-0" aria-hidden="true" />
              <span>{s.terminalTitle}</span>
            </span>
            <div className="flex items-center gap-4 text-term-text/78">
              <span aria-live="polite" className="hidden sm:inline">
                {s.status}: {busy ? s.statusBusy : s.statusIdle}
              </span>
              <button
                type="button"
                onClick={handleClear}
                disabled={busy}
                className="px-2 py-0.5 rounded bg-white/8 hover:bg-white/16 border border-white/12 text-term-text hover:text-white transition-colors cursor-pointer"
              >
                {s.clear}
              </button>
            </div>
          </div>

          <div
            ref={logRef}
            className="mono grow overflow-y-auto px-4 py-3 text-[0.72rem] leading-relaxed panel-scroll select-text"
            role="log"
            translate="no"
          >
            {lines.map((line, idx) => (
              <div key={idx} className={`${LINE_STYLE[line.type]} whitespace-pre-wrap break-words`}>
                {line.text}
              </div>
            ))}
          </div>

          {sim.drift.nginx && (
            <div className="px-4 pt-3">
              <button
                type="button"
                onClick={() =>
                  run(
                    'terraform apply -replace=null_resource.web_provisioning -auto-approve',
                    apply(sim, config, s, true),
                  )
                }
                disabled={busy}
                className={secondaryButton}
              >
                <Wrench size={11} aria-hidden="true" />
                apply -replace=null_resource.web_provisioning
              </button>
            </div>
          )}

          <div className="px-4 py-3 border-t border-white/14 bg-white/[0.03] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => run('terraform init', init(sim))}
                disabled={busy}
                className={secondaryButton}
              >
                <Play size={11} aria-hidden="true" />
                terraform init
              </button>
              <button
                type="button"
                onClick={() => run('terraform plan', plan(sim, config, s))}
                disabled={busy}
                className={secondaryButton}
              >
                <Play size={11} aria-hidden="true" />
                terraform plan
              </button>
              <button
                type="button"
                onClick={() => run('terraform apply -auto-approve', apply(sim, config, s))}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mono rounded-lg aero-btn-primary cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play size={11} aria-hidden="true" />
                terraform apply -auto-approve
              </button>
              <button
                type="button"
                onClick={() => run('terraform destroy -auto-approve', destroy(sim))}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mono rounded-lg border border-[#d46962]/45 bg-[#662622]/65 text-[#ffd1cc] hover:bg-[#7d2e29]/80 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Trash2 size={11} aria-hidden="true" />
                terraform destroy
              </button>
            </div>
            <p className="text-[0.68rem] text-term-text/60 flex items-center gap-1.5">
              <RefreshCw size={11} aria-hidden="true" />
              {s.hint}
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
