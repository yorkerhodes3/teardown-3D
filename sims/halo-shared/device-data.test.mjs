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
  ['missing disassembly notice', (d) => { delete d.stages[3].notice; }, /notice is required/],
  ['unrevealed part', (d) => { d.stages.forEach((stage) => { stage.revealIds = stage.revealIds.filter((id) => id !== 'ssd'); }); }, /is not revealed/],
  ['invalid connection endpoint', (d) => { d.connections[0].toId = 'missing'; }, /unknown part/],
  ['derived fact without calculation', (d) => { delete d.facts.find((fact) => fact.provenance === 'Derived').calculation; }, /calculation is required/],
  ['tour missing a stage', (d) => { d.tourSteps = d.tourSteps.filter((step) => step.stage !== 6); }, /does not visit stage 6/],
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
