/**
 * Browser-only model of the Terraform workflow used by the demo slide.
 * Commands are pure: they return timed steps, each with the log lines and the state after it.
 */
import { ADDRESS, RESOURCE_IDS, type ResourceId } from '../data/resources.ts';

// 203.0.113.0/24 is reserved for documentation, so it never points to a real host.
export const DEMO_IP = '203.0.113.10';

export type LineType = 'info' | 'success' | 'error' | 'input';
export interface Line {
  text: string;
  type: LineType;
}

export interface Config {
  region: string;
  size: string;
}

export interface Drift {
  http: boolean;
  nginx: boolean;
  vm: boolean;
}

export type DriftKind = keyof Drift;

export interface SimState {
  initialized: boolean;
  planned: boolean;
  exists: readonly ResourceId[];
  region: string | null;
  size: string | null;
  drift: Drift;
}

export interface Step {
  delay: number;
  lines: Line[];
  state: SimState;
}

export interface Messages {
  needInit: string;
  needPlan: string;
  hintRegion: string;
  hintQuota: string;
  hintSku: string;
  hintNginx: string;
}

export interface Plan {
  add: ResourceId[];
  change: ResourceId[];
  destroy: ResourceId[];
}

const NO_DRIFT: Drift = { http: false, nginx: false, vm: false };

export const INITIAL_STATE: SimState = {
  initialized: false,
  planned: false,
  exists: [],
  region: null,
  size: null,
  drift: NO_DRIFT,
};

const ALLOWED_REGION = 'Poland Central';
const AVAILABLE_SIZE = 'Standard_D2s_v3';

const SECONDS: Record<ResourceId, number> = {
  rg: 26, vnet: 27, nsg: 21, ip: 18, subnet: 19, assoc: 22, nic: 32, vm: 43, web: 46,
};

/** Resources that Terraform can create in parallel, in dependency order. */
const WAVES: ResourceId[][] = [['rg'], ['ip', 'vnet', 'nsg'], ['subnet'], ['assoc', 'nic'], ['vm'], ['web']];

const info = (text: string): Line => ({ text, type: 'info' });
const ok = (text: string): Line => ({ text, type: 'success' });
const err = (text: string): Line => ({ text, type: 'error' });

export function isOnline(state: SimState): boolean {
  return state.exists.length === RESOURCE_IDS.length && !state.drift.http && !state.drift.nginx;
}

export function computePlan(state: SimState, config: Config, replaceWeb = false): Plan {
  // A new location forces every resource to be replaced
  if (state.exists.length > 0 && state.region !== config.region) {
    return { add: [...RESOURCE_IDS], change: [], destroy: [...state.exists] };
  }
  const has = (id: ResourceId) => state.exists.includes(id);
  const add = RESOURCE_IDS.filter((id) => !has(id));
  const change: ResourceId[] = [];
  const destroy: ResourceId[] = [];
  if (state.drift.http && has('nsg')) change.push('nsg');
  if (has('vm') && state.size !== config.size) change.push('vm');
  // web_provisioning is tied to the VM id, so a new VM replaces it
  if (has('web') && (add.includes('vm') || replaceWeb)) {
    add.push('web');
    destroy.push('web');
  }
  return { add, change, destroy };
}

const summary = (p: Plan) => `Plan: ${p.add.length} to add, ${p.change.length} to change, ${p.destroy.length} to destroy.`;
const isEmpty = (p: Plan) => p.add.length + p.change.length + p.destroy.length === 0;

export function init(state: SimState): Step[] {
  return [
    {
      delay: 0,
      lines: [info('Initializing the backend...'), info('Initializing provider plugins...')],
      state,
    },
    {
      delay: 800,
      lines: [
        info('- Reusing previous version of hashicorp/azurerm from the dependency lock file'),
        info('- Reusing previous version of hashicorp/null from the dependency lock file'),
        ok('- Using previously-installed hashicorp/azurerm v3.117.1'),
        ok('- Using previously-installed hashicorp/null v3.2.4'),
        ok('Terraform has been successfully initialized!'),
      ],
      state: { ...state, initialized: true },
    },
  ];
}

export function plan(state: SimState, config: Config, msg: Messages): Step[] {
  if (!state.initialized) return [{ delay: 0, lines: [err(msg.needInit)], state }];

  const result = computePlan(state, config);
  const lines: Line[] = [];
  if (state.drift.http) lines.push(info('Note: Objects have changed outside of Terraform (azurerm_network_security_group.main)'));
  if (state.drift.vm) lines.push(info('Note: Objects have changed outside of Terraform (azurerm_linux_virtual_machine.main)'));

  if (isEmpty(result)) {
    lines.push(ok('No changes. Your infrastructure matches the configuration.'));
    if (state.drift.nginx) lines.push(info(msg.hintNginx));
  } else {
    lines.push(info('Terraform will perform the following actions:'));
    for (const id of RESOURCE_IDS) {
      const added = result.add.includes(id);
      const destroyed = result.destroy.includes(id);
      if (added && destroyed) lines.push(info(`-/+ ${ADDRESS[id]} must be replaced`));
      else if (added) lines.push(ok(`  + ${ADDRESS[id]} will be created`));
      else if (result.change.includes(id)) lines.push(info(`  ~ ${ADDRESS[id]} will be updated in-place`));
    }
    lines.push(ok(summary(result)));
  }

  return [{ delay: 900, lines, state: { ...state, planned: !isEmpty(result) } }];
}

export function apply(state: SimState, config: Config, msg: Messages, replaceWeb = false): Step[] {
  if (!replaceWeb && !state.planned) return [{ delay: 0, lines: [err(msg.needPlan)], state }];

  const todo = computePlan(state, config, replaceWeb);
  const steps: Step[] = [];
  let current: SimState = { ...state, planned: false };
  const push = (lines: Line[], delay = 900) => steps.push({ delay, lines, state: current });
  push([info(summary(todo))], 300);

  if (todo.destroy.length > 0) {
    current = {
      ...current,
      exists: current.exists.filter((id) => !todo.destroy.includes(id)),
    };
    push(todo.destroy.map((id) => info(`${ADDRESS[id]}: Destruction complete`)));
  }

  const sizeError = (): Line[] | null => {
    if (config.size === 'Standard_B2ls_v2') {
      return [
        err('Error: Code="OperationNotAllowed" Message="The subscription has a core limit of 0 for standardBsv2Family Cores."'),
        info(msg.hintQuota),
      ];
    }
    if (config.size !== AVAILABLE_SIZE) {
      return [
        err(`Error: Code="SkuNotAvailable" Message="The requested VM size ${config.size} is currently not available in location polandcentral."`),
        info(msg.hintSku),
      ];
    }
    return null;
  };

  if (todo.add.length > 0 && config.region !== ALLOWED_REGION) {
    push([
      info(`${ADDRESS.rg}: Creating...`),
      err('Error: RequestDisallowedByPolicy: Resource creation disallowed by subscriber policy.'),
      err('↳ Reason: Allowed regions policy restricts deployments to specific zones.'),
      info(msg.hintRegion),
    ]);
    return steps;
  }

  if (todo.change.includes('nsg')) {
    current = { ...current, drift: { ...current.drift, http: false } };
    push([ok(`${ADDRESS.nsg}: Modifications complete after 4s`)]);
  }

  if (todo.change.includes('vm')) {
    const failure = sizeError();
    if (failure) {
      push(failure);
      return steps;
    }
    current = { ...current, size: config.size };
    push([ok(`${ADDRESS.vm}: Modifications complete after 51s`)]);
  }

  for (const wave of WAVES) {
    const ids = wave.filter((id) => todo.add.includes(id));
    if (ids.length === 0) continue;

    const creating = ids.map((id) => info(`${ADDRESS[id]}: Creating...`));
    if (ids.includes('vm')) {
      const failure = sizeError();
      if (failure) {
        push([...creating, ...failure]);
        return steps;
      }
    }

    const remote = ids.includes('web')
      ? [
          info(`${ADDRESS.web} (remote-exec): Connecting to ${DEMO_IP} via SSH...`),
          ok(`${ADDRESS.web} (remote-exec): Connected!`),
          info(`${ADDRESS.web} (remote-exec): Setting up nginx...`),
          ok(`${ADDRESS.web} (remote-exec): ✓ Diploma website deployed!`),
        ]
      : [];

    current = {
      ...current,
      exists: [...current.exists, ...ids],
      region: config.region,
      size: ids.includes('vm') ? config.size : current.size,
      drift: {
        http: ids.includes('nsg') ? false : current.drift.http,
        nginx: ids.includes('web') ? false : current.drift.nginx,
        vm: ids.includes('vm') ? false : current.drift.vm,
      },
    };
    push([...creating, ...remote, ...ids.map((id) => ok(`${ADDRESS[id]}: Creation complete after ${SECONDS[id]}s`))]);
  }

  push(
    [
      ok(`Apply complete! Resources: ${todo.add.length} added, ${todo.change.length} changed, ${todo.destroy.length} destroyed.`),
      info('Outputs:'),
      ok(`  public_ip_address = "${DEMO_IP}"`),
      ok('  resource_group_name = "diploma-website-iac-automation-development-rg"'),
      ok('  total_cost_estimate = "Approx 16.10-18.60€/month with Standard_D2s_v3 VM"'),
      ok('  virtual_machine_name = "diploma-website-iac-automation-vm"'),
      ok(`  website_url = "http://${DEMO_IP}"`),
    ],
    400,
  );
  return steps;
}

export function destroy(state: SimState): Step[] {
  const count = state.exists.length;
  const cleared: SimState = { ...INITIAL_STATE, initialized: state.initialized };
  if (count === 0) {
    return [{ delay: 0, lines: [ok('No changes. No objects need to be destroyed.')], state: cleared }];
  }
  return [
    { delay: 0, lines: [info('Destroying resources...')], state: { ...state, planned: false } },
    {
      delay: 1100,
      lines: [
        ...[...state.exists].reverse().map((id) => info(`${ADDRESS[id]}: Destruction complete`)),
        ok(`Destroy complete! Resources: ${count} destroyed.`),
      ],
      state: cleared,
    },
  ];
}

/** A manual change made outside Terraform. Only possible on a healthy deployment. */
export function breakManually(state: SimState, kind: DriftKind): SimState {
  if (!isOnline(state)) return state;
  const drift = { ...state.drift, [kind]: true };
  if (kind !== 'vm') return { ...state, planned: false, drift };
  return { ...state, planned: false, drift, size: null, exists: state.exists.filter((id) => id !== 'vm') };
}
