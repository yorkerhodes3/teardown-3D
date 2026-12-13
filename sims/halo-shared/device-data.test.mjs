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
  ['tour missing a stage', (d) => { d.tourSteps = d.tourSteps.filter((step) => step.stage !== 6); }, /does not visit stage 6/],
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
