import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  AlertCircle,
  Check,
  CheckCircle,
  Circle,
  Globe,
  Lock,
  Maximize2,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Terminal,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nProvider';
import { getMatrixHtml } from '../utils/matrixHtml';
import FlagBadge, { type FlagCode } from './FlagBadge';

type LineType = 'info' | 'success' | 'error' | 'input';

interface TerminalLine {
  text: string;
  type: LineType;
}

interface AzureResources {
  rg: boolean;
  vnet: boolean;
  nsg: boolean;
  ip: boolean;
  vm: boolean;
  nginx: boolean;
}

type Preset = 'policy' | 'quota' | 'ok';

const NO_RESOURCES: AzureResources = { rg: false, vnet: false, nsg: false, ip: false, vm: false, nginx: false };

// Shell prompt and demo address shown in the simulated terminal and browser.
// 203.0.113.0/24 is reserved for documentation, so it never points to a real host.
const TERMINAL_PROMPT = 'student@vutp MINGW64 ~/diploma/infrastructure $ ';
const DEMO_IP = '203.0.113.10';
const DIAGRAM_URL = `${import.meta.env.BASE_URL}architecture-diagram.png`;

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

  // Pending simulation timers, cleared when the slide is left
  const timersRef = useRef<number[]>([]);
  const schedule = useCallback((fn: () => void, ms: number) => {
    timersRef.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const timers = timersRef;
    return () => timers.current.forEach(window.clearTimeout);
  }, []);

  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    { text: '=== Azure + Terraform IaC Terminal Sandbox ===', type: 'info' },
    { text: s.welcome, type: 'info' },
    { text: TERMINAL_PROMPT, type: 'input' },
  ]);
  const [selectedRegion, setSelectedRegion] = useState<string>('West Europe');
  const [selectedSize, setSelectedSize] = useState<string>('Standard_B2ls_v2');
  const [isDeploying, setIsDeploying] = useState<boolean>(false);
  const [deploymentStep, setDeploymentStep] = useState<number>(0); // 0: uninitiated, 1: initialized, 2: planned, 3: deployed
  const [isDiagramOpen, setIsDiagramOpen] = useState<boolean>(false);
  const [imgLoadError, setImgLoadError] = useState<boolean>(false);
  const [azureResources, setAzureResources] = useState<AzureResources>(NO_RESOURCES);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isDiagramOpen) setImgLoadError(false);
  }, [isDiagramOpen]);

  useEffect(() => {
    if (!isDiagramOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDiagramOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDiagramOpen]);

  // Keep the newest terminal line in view
  useEffect(() => {
    const el = terminalEndRef.current?.parentElement;
    if (el) el.scrollTop = el.scrollHeight;
  }, [terminalLines]);

  const append = (text: string, type: LineType) => {
    setTerminalLines((prev) => [...prev, { text, type }]);
  };

  const handleClear = () => {
    setTerminalLines([
      { text: s.cleared, type: 'info' },
      { text: TERMINAL_PROMPT, type: 'input' },
    ]);
  };

  const runInit = () => {
    if (isDeploying) return;
    append('terraform init', 'input');
    append('Initializing the backend...', 'info');
    append('Initializing provider plugins...', 'info');

    schedule(() => {
      append('- Reusing previous version of hashicorp/azurerm from the dependency lock file', 'info');
      append('- Reusing previous version of hashicorp/null from the dependency lock file', 'info');
      append('- Using previously-installed hashicorp/azurerm v3.117.1', 'success');
      append('- Using previously-installed hashicorp/null v3.2.4', 'success');
      append('Terraform has been successfully initialized!', 'success');
      append(TERMINAL_PROMPT, 'input');
      setDeploymentStep(1);
    }, 800);
  };

  const runPlan = () => {
    if (isDeploying) return;
    append('terraform plan', 'input');
    if (deploymentStep < 1) {
      append(s.needInit, 'error');
      append(TERMINAL_PROMPT, 'input');
      return;
    }

    append('Terraform used the selected providers to generate the following execution plan.', 'info');

    schedule(() => {
      append('Terraform will perform the following actions:', 'info');
      [
        'azurerm_linux_virtual_machine.main',
        'azurerm_network_interface.main',
        'azurerm_network_security_group.main',
        'azurerm_public_ip.main',
        'azurerm_resource_group.main',
        'azurerm_subnet.main',
        'azurerm_subnet_network_security_group_association.main',
        'azurerm_virtual_network.main',
        'null_resource.web_provisioning',
      ].forEach((name) => append(`  + ${name} will be created`, 'success'));
      append('Plan: 9 to add, 0 to change, 0 to destroy.', 'success');
      append(TERMINAL_PROMPT, 'input');
      setDeploymentStep(2);
    }, 1000);
  };

  const runApply = () => {
    if (isDeploying) return;
    if (deploymentStep < 2) {
      append('terraform apply', 'input');
      append(s.needPlan, 'error');
      append(TERMINAL_PROMPT, 'input');
      return;
    }

    setIsDeploying(true);
    append('terraform apply -auto-approve', 'input');
    append('Terraform used the selected providers to generate the following execution plan...', 'info');

    schedule(() => {
      append('azurerm_resource_group.main: Creating...', 'info');

      // Region policy error
      if (selectedRegion === 'West Europe' || selectedRegion === 'North Europe') {
        schedule(() => {
          append('Error: RequestDisallowedByPolicy: Resource creation disallowed by subscriber policy.', 'error');
          append('↳ Reason: Allowed regions policy restricts deployments to specific zones.', 'error');
          append(s.hintRegion, 'info');
          append(TERMINAL_PROMPT, 'input');
          setIsDeploying(false);
        }, 1000);
        return;
      }

      setAzureResources((prev) => ({ ...prev, rg: true }));
      append('azurerm_resource_group.main: Creation complete after 26s', 'success');

      schedule(() => {
        append('azurerm_public_ip.main: Creating...', 'info');
        append('azurerm_virtual_network.main: Creating...', 'info');
        append('azurerm_network_security_group.main: Creating...', 'info');

        append('azurerm_public_ip.main: Creation complete after 18s', 'success');
        setAzureResources((prev) => ({ ...prev, ip: true }));

        append('azurerm_network_security_group.main: Creation complete after 21s', 'success');
        setAzureResources((prev) => ({ ...prev, nsg: true }));

        append('azurerm_virtual_network.main: Creation complete after 27s', 'success');
        setAzureResources((prev) => ({ ...prev, vnet: true }));

        schedule(() => {
          append('azurerm_subnet.main: Creating...', 'info');
          append('azurerm_subnet.main: Creation complete after 19s', 'success');

          append('azurerm_subnet_network_security_group_association.main: Creating...', 'info');
          append('azurerm_network_interface.main: Creating...', 'info');

          append('azurerm_subnet_network_security_group_association.main: Creation complete after 22s', 'success');
          append('azurerm_network_interface.main: Creation complete after 32s', 'success');

          schedule(() => {
            append('azurerm_linux_virtual_machine.main: Creating...', 'info');

            if (selectedSize === 'Standard_B2ls_v2') {
              append('Error: Code="OperationNotAllowed" Message="The subscription has a core limit of 0 for standardBsv2Family Cores."', 'error');
              append(s.hintQuota, 'info');
              append(TERMINAL_PROMPT, 'input');
              setIsDeploying(false);
              return;
            }

            if (selectedSize === 'Standard_B1s') {
              append('Error: Code="SkuNotAvailable" Message="The requested VM size Standard_B1s is currently not available in location polandcentral."', 'error');
              append(s.hintSku, 'info');
              append(TERMINAL_PROMPT, 'input');
              setIsDeploying(false);
              return;
            }

            setAzureResources((prev) => ({ ...prev, vm: true }));
            append('azurerm_linux_virtual_machine.main: Creation complete after 43s', 'success');

            schedule(() => {
              const remote = 'null_resource.web_provisioning (remote-exec):';
              append('null_resource.web_provisioning: Creating...', 'info');
              append("null_resource.web_provisioning: Provisioning with 'remote-exec'...", 'info');
              append(`${remote} Connecting to remote host via SSH...`, 'info');
              append(`${remote}   Host: ${DEMO_IP}`, 'info');
              append(`${remote} Connected!`, 'success');
              append(`${remote} 0% [Working]`, 'info');
              append(`${remote} Fetched 46.1 MB in 8s (6026 kB/s)`, 'info');
              append(`${remote} Unpacking nginx (1.30.2-1~jammy) ...`, 'info');
              append(`${remote} Setting up nginx (1.30.2-1~jammy) ...`, 'info');
              append(`${remote} ✓ Nginx is active`, 'success');
              append(`${remote} ✓ Diploma website deployed!`, 'success');
              append('null_resource.web_provisioning: Creation complete after 46s', 'success');

              setAzureResources((prev) => ({ ...prev, nginx: true }));
              append('Apply complete! Resources: 9 added, 0 changed, 0 destroyed.', 'success');
              append('Outputs:', 'info');
              append(`  public_ip_address = "${DEMO_IP}"`, 'success');
              append('  resource_group_name = "diploma-website-iac-automation-development-rg"', 'success');
              append('  total_cost_estimate = "Approx 16.10-18.60€/month with Standard_D2s_v3 VM"', 'success');
              append('  virtual_machine_name = "diploma-website-iac-automation-vm"', 'success');
              append(`  website_url = "http://${DEMO_IP}"`, 'success');
              append(TERMINAL_PROMPT, 'input');
              setIsDeploying(false);
              setDeploymentStep(3);
            }, 1500);
          }, 1200);
        }, 1000);
      }, 1000);
    }, 1000);
  };

  const runDestroy = () => {
    if (isDeploying) return;
    append('terraform destroy -auto-approve', 'input');
    append('Destroying resources...', 'info');

    schedule(() => {
      append('azurerm_linux_virtual_machine.main: Destroying...', 'info');
      append('azurerm_public_ip.main: Destroying...', 'info');
      append('azurerm_subnet.main: Destroying...', 'info');
      append('azurerm_resource_group.main: Destroying...', 'info');
      append('Destroy complete! Resources: 9 destroyed.', 'success');
      append(TERMINAL_PROMPT, 'input');

      setAzureResources(NO_RESOURCES);
      setDeploymentStep(0);
    }, 1000);
  };

  const applyPreset = (preset: Preset) => {
    if (preset === 'policy') {
      setSelectedRegion('West Europe');
      setSelectedSize('Standard_B1s');
    } else if (preset === 'quota') {
      setSelectedRegion('Poland Central');
      setSelectedSize('Standard_B2ls_v2');
    } else {
      setSelectedRegion('Poland Central');
      setSelectedSize('Standard_D2s_v3');
    }
    append(s.presetLoaded[preset], preset === 'ok' ? 'success' : 'info');
    setDeploymentStep(0);
    setAzureResources(NO_RESOURCES);
  };

  const resourceRows: { key: keyof AzureResources; label: string }[] = [
    { key: 'rg', label: s.resources.rg },
    { key: 'vnet', label: s.resources.vnet },
    { key: 'nsg', label: s.resources.nsg },
    { key: 'ip', label: s.resources.ip },
    { key: 'vm', label: s.resources.vm },
    { key: 'nginx', label: s.resources.nginx },
  ];

  const activeRegionFlag = REGION_FLAGS[selectedRegion] ?? 'pl';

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
                  className="aero-btn flex items-center gap-2.5 text-left text-[0.8rem] px-3 py-2.5 rounded-lg cursor-pointer"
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
              value={selectedRegion}
              onChange={(e) => {
                setSelectedRegion(e.target.value);
                setDeploymentStep(0);
              }}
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
              value={selectedSize}
              onChange={(e) => {
                setSelectedSize(e.target.value);
                setDeploymentStep(0);
              }}
              className="aero-select w-full text-sm px-2.5 py-2 rounded-lg focus-visible:outline-azure"
            >
              <option value="Standard_B1s">{s.sizeOptions.b1s}</option>
              <option value="Standard_B2ls_v2">{s.sizeOptions.b2}</option>
              <option value="Standard_D2s_v3">{s.sizeOptions.d2}</option>
            </select>
          </label>
        </section>

        <section className="aero-glass rounded-xl p-4 sm:p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink mb-3">
            <Activity size={15} className="text-azure shrink-0" aria-hidden="true" />
            <span>{s.monitorHeading}</span>
          </h2>
          <ul className="border-t aero-hairline">
            {resourceRows.map(({ key, label }) => {
              const up = azureResources[key];
              return (
                <li key={key} className="flex items-center justify-between gap-3 py-2 border-b border-rule-soft text-sm">
                  <span className={up ? 'text-ink font-medium' : 'text-ink-3'}>{label}</span>
                  <span className={`inline-flex items-center gap-1 text-xs font-medium ${up ? 'text-add' : 'text-ink-3'}`}>
                    {up ? <Check size={14} strokeWidth={2.8} /> : <Circle size={10} />}
                    <span className="sr-only">{up ? t.title.planCreated : t.title.planCreate}</span>
                  </span>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => setIsDiagramOpen(true)}
            className="aero-btn group mt-4 flex w-full items-center gap-3 text-left text-sm rounded-lg p-2 cursor-pointer"
            title={s.openDiagram}
          >
            <img
              src={DIAGRAM_URL}
              alt=""
              className="h-14 w-20 object-cover object-top rounded-md border aero-hairline bg-white shrink-0"
              width={80}
              height={56}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.visibility = 'hidden';
              }}
            />
            <span className="flex-1 leading-snug text-ink font-medium text-[0.8rem]">{s.openDiagram}</span>
            <Maximize2 size={14} className="text-ink-3 group-hover:text-azure shrink-0" aria-hidden="true" />
          </button>
        </section>
      </div>

      {/* Right: simulated Aero browser and smoked sapphire VAIO terminal */}
      <div className="flex flex-col gap-5 min-w-0">
        <div className="aero-glass rounded-xl overflow-hidden flex flex-col h-[21rem]">
          <div className="flex items-center gap-3 px-3.5 py-2.5 border-b aero-hairline bg-white/35 dark:bg-white/5">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="w-2.5 h-2.5 rounded-full bg-[#e37d75]/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#e5bc69]/85" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#74c48f]/85" />
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-ink-2 truncate">
              <Globe size={12} className="text-azure shrink-0" aria-hidden="true" />
              <span className="truncate">{s.browserTab}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2 border-b aero-hairline bg-white/45 dark:bg-white/[0.04]">
            <Lock size={13} className="text-azure shrink-0" aria-hidden="true" />
            <span className="mono text-xs text-ink-2 truncate">
              {azureResources.nginx ? `http://${DEMO_IP}/` : 'about:blank'}
            </span>
          </div>

          <div className="grow relative bg-white/55 dark:bg-[#0e1f33]/75">
            {azureResources.nginx ? (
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
                <span
                  className="mt-4 inline-block px-4 py-1.5 aero-btn-primary text-white text-sm rounded-lg select-none"
                  aria-hidden="true"
                >
                  {s.reload}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="aero-terminal rounded-xl overflow-hidden flex flex-col h-[22rem]">
          <div className="aero-terminal-header flex items-center justify-between gap-3 px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-white">
              <Terminal size={13} className="text-[#85c7ff] shrink-0" aria-hidden="true" />
              <span>{s.terminalTitle}</span>
            </span>
            <div className="flex items-center gap-4 text-term-text/78">
              <span aria-live="polite" className="hidden sm:inline">
                {s.status}: {isDeploying ? s.statusBusy : s.statusIdle}
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="px-2 py-0.5 rounded bg-white/8 hover:bg-white/16 border border-white/12 text-term-text hover:text-white transition-colors cursor-pointer"
              >
                {s.clear}
              </button>
            </div>
          </div>

          <div
            className="mono grow overflow-y-auto px-4 py-3 text-[0.72rem] leading-relaxed panel-scroll select-text"
            role="log"
            translate="no"
          >
            {terminalLines.map((line, idx) => (
              <div key={idx} className={`${LINE_STYLE[line.type]} whitespace-pre-wrap break-words`}>
                {line.text}
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          <div className="px-4 py-3 border-t border-white/14 bg-white/[0.03] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={runInit}
                disabled={isDeploying}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mono rounded-lg border border-white/18 bg-white/10 text-term-text hover:bg-white/18 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play size={11} aria-hidden="true" />
                terraform init
              </button>
              <button
                type="button"
                onClick={runPlan}
                disabled={isDeploying}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mono rounded-lg border border-white/18 bg-white/10 text-term-text hover:bg-white/18 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play size={11} aria-hidden="true" />
                terraform plan
              </button>
              <button
                type="button"
                onClick={runApply}
                disabled={isDeploying}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mono rounded-lg aero-btn-primary cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play size={11} aria-hidden="true" />
                terraform apply -auto-approve
              </button>
              <button
                type="button"
                onClick={runDestroy}
                disabled={isDeploying}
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

      <AnimatePresence>
        {isDiagramOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-[#081526]/68 overscroll-contain"
            onClick={() => setIsDiagramOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={s.diagramHeading}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="aero-glass rounded-2xl max-w-6xl w-full flex flex-col overflow-hidden h-[88vh]"
            >
              <div className="flex items-start justify-between gap-4 px-5 py-4 border-b aero-hairline">
                <div>
                  <h3 className="font-semibold text-ink">{s.diagramHeading}</h3>
                  <p className="text-xs text-ink-3 mt-0.5">{s.diagramSub}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDiagramOpen(false)}
                  className="aero-btn inline-flex items-center justify-center w-9 h-9 rounded-lg text-ink-2 hover:text-ink cursor-pointer shrink-0"
                  aria-label={s.close}
                  autoFocus
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grow overflow-auto p-4 sm:p-6 bg-white/95 flex items-center justify-center">
                {imgLoadError ? (
                  <p className="text-sm text-[#4f6c88]">{s.diagramMissing}</p>
                ) : (
                  <img
                    src={DIAGRAM_URL}
                    alt={s.diagramAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgLoadError(true)}
                    className="max-w-full max-h-full object-contain"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
