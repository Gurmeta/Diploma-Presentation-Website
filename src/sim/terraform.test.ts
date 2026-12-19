import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_STATE,
  apply,
  breakManually,
  computePlan,
  destroy,
  init,
  isOnline,
  plan,
  type Config,
  type Messages,
  type SimState,
  type Step,
} from './terraform.ts';

const msg: Messages = {
  needInit: 'need-init',
  needPlan: 'need-plan',
  hintRegion: 'hint-region',
  hintQuota: 'hint-quota',
  hintSku: 'hint-sku',
  hintNginx: 'hint-nginx',
};
const good: Config = { region: 'Poland Central', size: 'Standard_D2s_v3' };

const end = (steps: Step[]) => steps[steps.length - 1].state;
const text = (steps: Step[]) => steps.flatMap((s) => s.lines.map((l) => l.text)).join('\n');

function deploy(config = good): SimState {
  const ready = end(init(INITIAL_STATE));
  return end(apply(end(plan(ready, config, msg)), config, msg));
}

test('plan needs init, apply needs plan', () => {
  assert.match(text(plan(INITIAL_STATE, good, msg)), /need-init/);
  assert.match(text(apply(INITIAL_STATE, good, msg)), /need-plan/);
});

test('successful deployment creates nine resources once', () => {
  const state = deploy();
  assert.equal(state.exists.length, 9);
  assert.ok(isOnline(state));
  assert.match(text(plan(state, good, msg)), /No changes/);
  assert.match(text(apply(end(plan(state, good, msg)), good, msg)), /need-plan/);
});

test('blocked region creates nothing', () => {
  const config = { ...good, region: 'West Europe' };
  assert.equal(deploy(config).exists.length, 0);
});

test('unavailable size leaves a partial deployment that can be finished', () => {
  const partial = deploy({ ...good, size: 'Standard_B1s' });
  assert.equal(partial.exists.length, 7);
  assert.ok(!isOnline(partial));
  const fixed = end(apply(end(plan(partial, good, msg)), good, msg));
  assert.ok(isOnline(fixed));
});

test('changing the region replaces everything', () => {
  const todo = computePlan(deploy(), { ...good, region: 'North Europe' });
  assert.equal(todo.add.length, 9);
  assert.equal(todo.destroy.length, 9);
});

test('destroy counts only what exists', () => {
  assert.match(text(destroy(INITIAL_STATE)), /No objects need to be destroyed/);
  assert.match(text(destroy(deploy())), /9 destroyed/);
});

test('NSG drift is detected and repaired in place', () => {
  const broken = breakManually(deploy(), 'http');
  assert.ok(!isOnline(broken));
  const planned = plan(broken, good, msg);
  assert.match(text(planned), /0 to add, 1 to change, 0 to destroy/);
  assert.ok(isOnline(end(apply(end(planned), good, msg))));
});

test('a deleted VM is recreated and provisioned again', () => {
  const planned = plan(breakManually(deploy(), 'vm'), good, msg);
  assert.match(text(planned), /2 to add, 0 to change, 1 to destroy/);
  assert.ok(isOnline(end(apply(end(planned), good, msg))));
});

test('a stopped nginx is invisible to plan and needs -replace', () => {
  const broken = breakManually(deploy(), 'nginx');
  const planned = plan(broken, good, msg);
  assert.match(text(planned), /No changes/);
  assert.match(text(planned), /hint-nginx/);
  assert.ok(isOnline(end(apply(end(planned), good, msg, true))));
});

test('manual changes need a healthy deployment', () => {
  assert.equal(breakManually(INITIAL_STATE, 'vm'), INITIAL_STATE);
});
