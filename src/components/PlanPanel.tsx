import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Plus, RotateCcw, Terminal } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useI18n } from '../i18n/I18nProvider';

const RESOURCES = [
  'azurerm_resource_group.main',
  'azurerm_virtual_network.main',
  'azurerm_subnet.main',
  'azurerm_network_security_group.main',
  'azurerm_subnet_network_security_group_association.main',
  'azurerm_public_ip.main',
  'azurerm_network_interface.main',
  'azurerm_linux_virtual_machine.main',
  'null_resource.web_provisioning',
];

const STEP_MS = 280;
const START_DELAY_MS = 600;

/**
 * The title slide's one animated moment: the nine resources of the thesis
 * infrastructure go from "to create" to "created", like a terraform apply.
 */
export default function PlanPanel() {
  const { t } = useI18n();
  const reduceMotion = useReducedMotion();
  const [created, setCreated] = useState<number>(reduceMotion ? RESOURCES.length : 0);
  const timersRef = useRef<number[]>([]);

  const play = useCallback(() => {
    timersRef.current.forEach(window.clearTimeout);
    timersRef.current = [];
    setCreated(0);
    RESOURCES.forEach((_, i) => {
      timersRef.current.push(window.setTimeout(() => setCreated(i + 1), START_DELAY_MS + i * STEP_MS));
    });
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    play();
    const timers = timersRef;
    return () => timers.current.forEach(window.clearTimeout);
  }, [play, reduceMotion]);

  const done = created === RESOURCES.length;

  return (
    <figure className="aero-terminal rounded-xl overflow-hidden" aria-label={t.title.planCaption}>
      <figcaption className="aero-terminal-header flex items-center justify-between gap-3 px-4 py-3 text-[0.72rem] text-term-text/85">
        <span className="inline-flex items-center gap-2 mono truncate">
          <Terminal size={13} className="text-[#85c7ff] shrink-0" aria-hidden="true" />
          <span>terraform apply</span>
        </span>
        <button
          type="button"
          onClick={play}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/8 hover:bg-white/15 text-term-text/90 hover:text-white border border-white/12 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <RotateCcw size={12} aria-hidden="true" />
          <span>{t.title.planReplay}</span>
        </button>
      </figcaption>

      <ul className="mono text-[0.72rem] leading-6 px-4 py-3.5">
        {RESOURCES.map((name, i) => {
          const isCreated = i < created;
          return (
            <li
              key={name}
              className="flex items-center justify-between gap-3 py-0.5 transition-opacity duration-200"
            >
              <span className={`inline-flex items-center gap-2 truncate ${isCreated ? 'text-[#7ce0ab]' : 'text-term-text/72'}`}>
                {isCreated ? (
                  <Check size={12} strokeWidth={2.8} className="shrink-0" aria-hidden="true" />
                ) : (
                  <Plus size={12} strokeWidth={2.2} className="shrink-0 opacity-70" aria-hidden="true" />
                )}
                <span translate="no" className="truncate">{name}</span>
              </span>
              <span className={`shrink-0 text-[0.68rem] tabular-nums ${isCreated ? 'text-[#7ce0ab]' : 'text-term-text/58'}`}>
                {isCreated ? t.title.planCreated : t.title.planCreate}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="px-4 py-3 border-t border-white/12 bg-white/[0.03]">
        <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden mb-2.5">
          <div
            className="h-full bg-[#6cb4f0] aero-gloss-fill transition-transform duration-300 ease-out origin-left"
            style={{ transform: `scaleX(${created / RESOURCES.length})` }}
          />
        </div>
        <p className={`mono text-[0.7rem] ${done ? 'text-[#7ce0ab]' : 'text-term-text/68'}`}>
          {done ? 'Apply complete! Resources: 9 added, 0 changed, 0 destroyed.' : 'Plan: 9 to add, 0 to change, 0 to destroy.'}
        </p>
      </div>
    </figure>
  );
}
