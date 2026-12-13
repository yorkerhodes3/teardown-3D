import test from 'node:test';
import assert from 'node:assert/strict';
import {device} from './device-data.mjs';
import {validateDevice} from './validate.mjs';

const copy = () => structuredClone(device);

test('Halo data validates all seven stages and source-linked components', () => {
  const result = validateDevice(copy());
  assert.equal(result.stages.length, 7);
  assert.equal(result.parts.length, 24);
  assert.equal(result.tourSteps.length, 7);
});

test('only sources older than 30 UTC calendar days warn; stale data still validates', () => {
  const d = copy(), warnings = [];
  d.sources.forEach(s => { s.checkedOn = '2028-03-31'; });
  d.sources[0].checkedOn = '2028-02-29'; // 31 days, including leap day
  d.sources[1].checkedOn = '2028-03-01'; // exactly 30
  assert.equal(validateDevice(d, {asOf: '2028-03-31', warn: w => warnings.push(w)}), d);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /S-01.*2028-02-29.*31 days/);
  d.sources[0].checkedOn = '2028-04-01';
  assert.throws(() => validateDevice(d, {asOf: '2028-03-31'}), /S-01.checkedOn cannot postdate/);
});

test('a derivation may be the only consumer of an input fact', () => {
  const d = copy();
  const derived = d.facts.find(f => f.provenance === 'Derived');
  const input = {...d.facts.find(f => f.id === derived.inputFactIds[0]), id: 'input-only'};
  d.facts.push(input);
  derived.inputFactIds[0] = input.id;
  assert.doesNotThrow(() => validateDevice(d));
});

for (const [label, change, error] of [
  ['duplicate part ids', (d) => { d.parts[1].id = d.parts[0].id; }, /id is missing or duplicated/],
  ['unknown provenance source', (d) => { d.facts[0].sourceIds = ['missing']; }, /unknown id/],
  ['broken stage reference', (d) => { d.stages[0].revealIds[0] = 'missing'; }, /unknown part/],
  ['part opening at the wrong stage', (d) => { d.parts.find(p => p.id === 'memory-packages').firstStage = 4; }, /firstStage must match/],
  ['incomplete projected anchor', (d) => { d.parts.find(p => p.id === 'memory-packages').geometry.instances[0].pop(); }, /finite position/],
  ['missing disassembly notice', (d) => { delete d.stages[3].notice; }, /notice is required/],
  ['unrevealed part', (d) => { d.stages.forEach((stage) => { stage.revealIds = stage.revealIds.filter((id) => id !== 'ssd'); }); }, /is not revealed/],
  ['invalid connection endpoint', (d) => { d.connections[0].toId = 'missing'; }, /unknown part/],
  ['derived fact without calculation', (d) => { delete d.facts.find((fact) => fact.provenance === 'Derived').calculation; }, /calculation is required/],
  ['impossible date in a source record', d => { d.sources[0].checkedOn = '2026-02-30'; }, /S-01.checkedOn must be a real ISO calendar date/],
  ['part claiming AMD geometry on 395-only evidence', d => { const p = d.parts.find(p => p.id === 'enclosure'); p.sourceIds = ['S-04']; }, /enclosure.sourceIds do not support the scope/],
  ['connection claiming a 395 teardown on SKU specs alone', d => { d.connections.find(c => c.id === 'cpu-to-io').sourceIds = ['S-03']; }, /cpu-to-io.sourceIds do not support the scope/],
  ['circular derivation', d => { const f = d.facts.find(f => f.provenance === 'Derived'); f.inputFactIds = [f.id]; }, /inputFactIds contains a circular derivation/],
  ['invisible unused fact', d => { d.facts.push({...d.facts[0], id:'unshown'}); }, /unshown.references is unused/],
  ['tour missing a stage', (d) => { d.tourSteps = d.tourSteps.filter((step) => step.stage !== 6); }, /does not visit stage 6/],
  ['return time missing from the final step', d => { delete d.tourSteps.at(-1).returnSeconds; }, /positive reassembly duration/],
  ['return time on an opening step', d => { d.tourSteps[1].returnSeconds = 12; }, /belongs only to the final tour step/],
  ['logical node colliding with a physical part ID', (d) => { d.architecture.nodes[0].id = 'memory-packages'; }, /unique stable schematic identifier/],
  ['logical node without a physical parent', (d) => { d.architecture.nodes[0].partId = 'absent'; }, /unknown physical parent/],
  ['edge with an unknown endpoint', (d) => { d.architecture.edges[0].to = 'absent'; }, /endpoints must be distinct existing nodes/],
  ['graph edge not drawable in its view', (d) => { d.architecture.views[0].edges.push('zen-load'); }, /cannot draw both endpoints/],
  ['a discontinuity in a worked example', (d) => { d.architecture.views.find(v => v.example).example.steps.splice(1, 1); }, /not a connected route/],
  ['tile drill-down with an unknown target', (d) => { d.architecture.views[0].zoom.view = 'absent'; }, /unique detail view/],
  ['architecture-family source offered as a product specification', (d) => { d.architecture.nodes[0].sourceIds = ['S-09']; }, /do not support the scope/],
]) {
  test(`rejects ${label}`, () => {
    assert.throws(() => validateDevice(copyAndChange(change)), error);
  });
}

function copyAndChange(change) {
  const result = copy();
  change(result);
  return result;
}
