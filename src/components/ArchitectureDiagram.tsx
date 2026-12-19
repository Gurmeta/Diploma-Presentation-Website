import { useState, type KeyboardEvent } from 'react';
import { ADDRESS, HCL, type ResourceId } from '../data/resources';
import { useI18n } from '../i18n/I18nProvider';

export type NodeStatus = 'up' | 'pending' | 'drift' | 'off';

const W = 160;
const H = 52;

const POSITIONS: Record<ResourceId, [number, number]> = {
  rg: [20, 14],
  vnet: [20, 86],
  subnet: [210, 86],
  assoc: [400, 86],
  nsg: [590, 86],
  ip: [20, 196],
  nic: [210, 196],
  vm: [400, 196],
  web: [590, 196],
};

const EDGES = [
  'M180 112 H210', // vnet - subnet
  'M370 112 H400', // subnet - association
  'M590 112 H560', // nsg - association
  'M290 138 V196', // subnet - nic
  'M180 222 H210', // ip - nic
  'M370 222 H400', // nic - vm
  'M560 222 H590', // vm - web
  'M100 290 V248', // internet - public ip
];

const STATUS_CLASS: Record<NodeStatus, string> = {
  up: 'fill-add-soft stroke-add',
  pending: 'fill-azure-soft stroke-azure',
  drift: 'fill-err-soft stroke-err',
  off: 'fill-surface stroke-rule',
};

const SHORT: Record<ResourceId, string> = {
  rg: 'Resource Group',
  vnet: 'VNet 10.0.0.0/16',
  subnet: 'Subnet 10.0.1.0/24',
  assoc: 'NSG ↔ Subnet',
  nsg: 'NSG 80 · 443 · 22',
  ip: 'Public IP (Static)',
  nic: 'Network Interface',
  vm: 'Ubuntu 22.04 VM',
  web: 'Nginx + website',
};

export default function ArchitectureDiagram({ statuses }: { statuses: Record<ResourceId, NodeStatus> }) {
  const { t } = useI18n();
  const s = t.showcase;
  const [selected, setSelected] = useState<ResourceId | null>(null);

  const onKeyDown = (e: KeyboardEvent, id: ResourceId) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    // keep the deck from treating Enter and Space as "next slide"
    e.preventDefault();
    e.stopPropagation();
    setSelected(id);
  };

  return (
    <div>
      <div className="overflow-x-auto panel-scroll px-3 pt-3" data-no-swipe>
        <svg viewBox="0 0 770 310" className="w-full min-w-[34rem] h-auto" role="group" aria-label={s.diagramHeading}>
          <rect x="8" y="6" width="754" height="262" rx="14" className="fill-none stroke-rule" strokeDasharray="6 5" />
          {EDGES.map((d) => (
            <path key={d} d={d} className="fill-none stroke-ink-3" strokeWidth="1.5" />
          ))}
          <text x="112" y="298" className="fill-ink-2 text-[13px]">
            Internet · 80 / 443 / 22
          </text>
          {(Object.keys(POSITIONS) as ResourceId[]).map((id) => {
            const [x, y] = POSITIONS[id];
            const status = statuses[id];
            return (
              <g
                key={id}
                role="button"
                tabIndex={0}
                aria-pressed={selected === id}
                aria-label={`${s.nodes[id].title}: ${s.status_[status]}`}
                onClick={() => setSelected(id)}
                onKeyDown={(e) => onKeyDown(e, id)}
                className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[4] [&:hover>rect]:stroke-[3]"
              >
                <rect
                  x={x}
                  y={y}
                  width={W}
                  height={H}
                  rx="10"
                  strokeWidth={selected === id ? 3 : 1.5}
                  className={`${STATUS_CLASS[status]} transition-colors duration-300`}
                />
                <text x={x + W / 2} y={y + 23} textAnchor="middle" className="fill-ink text-[13.5px] font-semibold">
                  {SHORT[id]}
                </text>
                <text x={x + W / 2} y={y + 40} textAnchor="middle" className="fill-ink-2 text-[11px]">
                  {s.status_[status]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="px-4 py-3.5 border-t aero-hairline" aria-live="polite">
        {selected ? (
          <>
            <h3 className="font-semibold text-ink text-sm">{s.nodes[selected].title}</h3>
            <p className="text-sm text-ink-2 mt-1 leading-relaxed">{s.nodes[selected].text}</p>
            <p className="text-xs text-ink-3 mt-3 mb-1.5">
              {s.codeLabel} · <span className="mono break-all">{ADDRESS[selected]}</span>
            </p>
            <pre
              translate="no"
              className="aero-terminal mono rounded-lg p-3 text-[0.68rem] leading-relaxed overflow-auto max-h-56 panel-scroll"
            >
              {HCL[selected]}
            </pre>
          </>
        ) : (
          <p className="text-sm text-ink-3">{s.pickNode}</p>
        )}
      </div>
    </div>
  );
}
