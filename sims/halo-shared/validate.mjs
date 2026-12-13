const PROVENANCE = new Set([
  'AMD specification',
  'From Max+ 395 teardown',
  'Derived',
  'Illustrative',
  'Unknown',
]);
const ROLES = new Set([
  'enclosure', 'fastener', 'board', 'storage', 'memory', 'package', 'cpu', 'io-die',
  'gpu', 'npu', 'memory-controller', 'network', 'io', 'power', 'cooling', 'battery',
]);
const CARRIES = new Set(['data', 'power', 'heat', 'display']);

const fail = (id, field, reason) => {
  throw new Error(`Halo data: ${id}.${field} ${reason}`);
};

const ids = (items, kind) => {
  const found = new Set();
  for (const item of items) {
    if (!item.id || found.has(item.id)) fail(item.id || kind, 'id', 'is missing or duplicated');
    found.add(item.id);
  }
  return found;
};

const references = (item, field, known, required = false) => {
  const values = item[field];
  if (required && (!Array.isArray(values) || values.length === 0)) fail(item.id, field, 'must name at least one source');
  for (const value of values || []) if (!known.has(value)) fail(item.id, field, `references unknown id "${value}"`);
};

export function validateDevice(device) {
  const sourceIds = ids(device.sources, 'source');
  const factIds = ids(device.facts, 'fact');
  const partIds = ids(device.parts, 'part');
  const connectionIds = ids(device.connections, 'connection');
  const stageIds = new Set(device.stages.map((stage) => stage.index));
  const referencedFacts = new Set(device.factIds || []);
  const referencedSources = new Set();
  references(device, 'factIds', factIds);

  if (device.stages.length !== 7 || [...stageIds].sort().some((stage, i) => stage !== i))
    fail(device.id, 'stages', 'must define indices 0 through 6 exactly once');

  for (const source of device.sources) {
    if (!/^https:\/\//.test(source.url)) fail(source.id, 'url', 'must use HTTPS');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(source.checkedOn)) fail(source.id, 'checkedOn', 'must be an ISO date');
    if (!['PRO 495', 'Max+ 395', 'Both'].includes(source.covers)) fail(source.id, 'covers', 'is unsupported');
  }

  for (const fact of device.facts) {
    if (!PROVENANCE.has(fact.provenance)) fail(fact.id, 'provenance', 'is unsupported');
    references(fact, 'sourceIds', sourceIds, ['AMD specification', 'From Max+ 395 teardown'].includes(fact.provenance));
    for (const sourceId of fact.sourceIds || []) referencedSources.add(sourceId);
    if (fact.provenance === 'Derived') {
      if (!fact.calculation) fail(fact.id, 'calculation', 'is required for derived facts');
      references(fact, 'inputFactIds', factIds, true);
    }
  }

  const revealed = new Set();
  for (const stage of device.stages) {
    const listed = new Set();
    for (const id of stage.revealIds) {
      if (!partIds.has(id)) fail(`stage-${stage.index}`, 'revealIds', `references unknown part "${id}"`);
      if (listed.has(id)) fail(`stage-${stage.index}`, 'revealIds', `duplicates part "${id}"`);
      listed.add(id);
      revealed.add(id);
    }
    if (stage.index >= 3 && !stage.notice) fail(`stage-${stage.index}`, 'notice', 'is required for stages 3 through 6');
  }

  for (const part of device.parts) {
    if (!ROLES.has(part.role)) fail(part.id, 'role', 'is unsupported');
    if (!Number.isInteger(part.count) || part.count < 1) fail(part.id, 'count', 'must be a positive integer');
    if (!PROVENANCE.has(part.countProvenance) || !PROVENANCE.has(part.positionProvenance))
      fail(part.id, 'provenance', 'must label count and position');
    references(part, 'sourceIds', sourceIds, [part.countProvenance, part.positionProvenance].some((p) => ['AMD specification', 'From Max+ 395 teardown'].includes(p)));
    references(part, 'factIds', factIds);
    for (const factId of part.factIds || []) referencedFacts.add(factId);
    if (part.serviceabilityFactId) referencedFacts.add(part.serviceabilityFactId);
    for (const sourceId of part.sourceIds || []) referencedSources.add(sourceId);
    if (part.serviceabilityFactId && !factIds.has(part.serviceabilityFactId))
      fail(part.id, 'serviceabilityFactId', 'references an unknown fact');
    if (part.parentId && !partIds.has(part.parentId)) fail(part.id, 'parentId', `references unknown part "${part.parentId}"`);
    if (!revealed.has(part.id)) fail(part.id, 'stage', 'is not revealed by any stage');
    if (device.stages.findIndex(stage => stage.revealIds.includes(part.id)) !== part.firstStage)
      fail(part.id, 'firstStage', 'must match its earliest reveal');
    if (!part.geometry || !['box', 'cylinder'].includes(part.geometry.shape))
      fail(part.id, 'geometry', 'must use a supported shape');
    if (part.geometry.size?.length !== 3 || !part.geometry.size.every((n) => Number.isFinite(n) && n > 0))
      fail(part.id, 'geometry.size', 'must contain positive finite dimensions');
    if (part.geometry.position?.length !== 3 || !part.geometry.position.every(Number.isFinite))
      fail(part.id, 'geometry.position', 'must contain finite coordinates');
    if (part.geometry.instances && (
      part.geometry.instances.length !== part.count ||
      part.geometry.instances.some((position) => position.length !== 3 || !position.every(Number.isFinite))
    )) fail(part.id, 'geometry.instances', 'must provide one finite position per drawn unit');
  }

  for (const connection of device.connections) {
    if (!partIds.has(connection.fromId)) fail(connection.id, 'fromId', 'references an unknown part');
    if (!partIds.has(connection.toId)) fail(connection.id, 'toId', 'references an unknown part');
    if (connection.fromId === connection.toId) fail(connection.id, 'toId', 'must differ from fromId');
    if (!CARRIES.has(connection.carries)) fail(connection.id, 'carries', 'is unsupported');
    if (!PROVENANCE.has(connection.provenance)) fail(connection.id, 'provenance', 'is unsupported');
    references(connection, 'factIds', factIds);
    references(connection, 'sourceIds', sourceIds, ['AMD specification', 'From Max+ 395 teardown'].includes(connection.provenance));
    for (const factId of connection.factIds || []) referencedFacts.add(factId);
    for (const sourceId of connection.sourceIds || []) referencedSources.add(sourceId);
  }

  for (const fact of factIds) if (!referencedFacts.has(fact)) fail(fact, 'references', 'is unused');
  for (const source of sourceIds) if (!referencedSources.has(source)) fail(source, 'references', 'is unused');

  const tourStages = new Set();
  for (const [i, step] of device.tourSteps.entries()) {
    if (step.order !== i) fail(`tour-${i}`, 'order', 'must be consecutive from zero');
    if (!stageIds.has(step.stage)) fail(`tour-${i}`, 'stage', 'references an unknown stage');
    if (step.partId && !partIds.has(step.partId)) fail(`tour-${i}`, 'partId', 'references an unknown part');
    if (!Number.isFinite(step.seconds) || step.seconds <= 0) fail(`tour-${i}`, 'seconds', 'must be positive');
    tourStages.add(step.stage);
  }
  for (const stage of stageIds) if (!tourStages.has(stage)) fail(device.id, 'tourSteps', `does not visit stage ${stage}`);

  return device;
}
