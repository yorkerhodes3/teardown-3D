const PROVENANCE = new Set([
  'AMD specification',
  'AMD architecture reference',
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
  if (required && (!Array.isArray(values) || values.length === 0)) fail(item.id, field, 'must name at least one reference');
  for (const value of values || []) if (!known.has(value)) fail(item.id, field, `references unknown id "${value}"`);
};

function validateArchitecture(device, partIds, connectionIds, useSources, useFacts, checkScope) {
  const graph = device.architecture;
  for (const field of ['nodes', 'edges', 'views']) {
    if (!Array.isArray(graph?.[field]) || !graph[field].length) fail(device.id, `architecture.${field}`, 'must be a nonempty list');
  }
  const nodeIds = ids(graph.nodes, 'node'), edgeIds = ids(graph.edges, 'edge'), viewIds = ids(graph.views, 'view');
  const addressable = new Set([...partIds, ...connectionIds]);
  for (const id of [...nodeIds, ...edgeIds, ...viewIds]) {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || addressable.has(id)) fail(id, 'id', 'must be a unique stable schematic identifier');
    addressable.add(id);
  }
  for (const n of graph.nodes) {
    if (!partIds.has(n.partId)) fail(n.id, 'partId', 'references an unknown physical parent');
    if (!['AMD specification', 'AMD architecture reference', 'Illustrative'].includes(n.provenance)) fail(n.id, 'provenance', 'is unsupported');
    if (!n.name || !n.scope || !n.description) fail(n.id, 'description', 'needs a name, scope and explanation');
    if (!['memory', 'compute', 'control', 'transfer', 'array'].includes(n.kind)) fail(n.id, 'kind', 'is not a supported block symbol');
    useSources(n);
    checkScope(n);
  }
  for (const e of graph.edges) {
    if (!nodeIds.has(e.from) || !nodeIds.has(e.to) || e.from === e.to) fail(e.id, 'endpoints', 'must be distinct existing nodes');
    if (!['data', 'control', 'request', 'return'].includes(e.kind) || !e.description) fail(e.id, 'kind', 'needs a named payload and a supported direction type');
  }
  const edges = new Map(graph.edges.map(e => [e.id, e]));
  const usedNodes = new Set(), usedEdges = new Set(), entryParts = new Set(), nested = new Set();
  const packageStage = new Set(device.stages.find(s => s.index === 6)?.revealIds);
  for (const view of graph.views) {
    if (!view.title || !view.summary || (view.parts && (!view.tab || !view.parts.length))) fail(view.id, 'title', 'needs an accessible view and entry label');
    for (const part of view.parts || []) {
      if (!packageStage.has(part) || entryParts.has(part)) fail(view.id, 'parts', `requires an unambiguous stage-six entry for "${part}"`);
      entryParts.add(part);
    }
    if (!view.rows?.length || !view.rows[0]?.length || view.rows.some(row => !Array.isArray(row) || row.length !== view.rows[0].length))
      fail(view.id, 'rows', 'must be a nonempty rectangular grid');
    if (view.enclosure && (!view.enclosure.label || !Number.isInteger(view.enclosure.firstRow) || view.enclosure.firstRow < 1 || view.enclosure.firstRow > view.rows.length))
      fail(view.id, 'enclosure', 'must label a boundary inside the drawing');
    const cells = view.rows.flat().filter(id => id !== null), visible = new Set(cells);
    if (visible.size !== cells.length || !visible.has(view.focus)) fail(view.id, 'rows', 'must place each node once and include the default focus');
    for (const id of visible) {
      if (!nodeIds.has(id)) fail(view.id, 'rows', `references unknown node "${id}"`);
      usedNodes.add(id);
    }
    references(view, 'edges', edgeIds, true);
    if (new Set(view.edges).size !== view.edges.length) fail(view.id, 'edges', 'must draw each addressed connection only once');
    if (!Array.isArray(view.factIds)) fail(view.id, 'factIds', 'must list product facts separately from architecture references');
    for (const id of view.edges) {
      const e = edges.get(id);
      if (!visible.has(e.from) || !visible.has(e.to)) fail(view.id, 'edges', `cannot draw both endpoints of "${id}"`);
      usedEdges.add(id);
    }
    if (view.zoom) {
      const child = graph.views.find(v => v.id === view.zoom.view);
      if (!visible.has(view.zoom.node) || !view.parts || !child || child.parts || nested.has(child.id))
        fail(view.id, 'zoom', 'must connect a visible node to a unique detail view');
      nested.add(child.id);
    }
    if (view.example) {
      const {steps} = view.example;
      if (!steps?.length) fail(view.id, 'example.steps', 'must trace at least one edge');
      let end;
      for (const id of steps) {
        const e = edges.get(id);
        if (!view.edges.includes(id) || (end && end !== e.from)) fail(view.id, 'example.steps', `is not a connected route at "${id}"`);
        end = e.to;
      }
    }
    useSources(view);
    useFacts(view);
  }
  for (const v of graph.views) if (!v.parts && !nested.has(v.id)) fail(v.id, 'view', 'cannot be opened');
  for (const id of nodeIds) if (!usedNodes.has(id)) fail(id, 'node', 'is unused');
  for (const id of edgeIds) if (!usedEdges.has(id)) fail(id, 'edge', 'is unused');
}

const calendarDay = (id, field, value) => {
  const ms = Date.parse(`${value}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value)
    fail(id, field, 'must be a real ISO calendar date');
  return ms / 86_400_000;
};

// Only the publisher supplies a date. Opening a saved HTML file later must
// neither audit against the visitor's clock nor make a network request.
export function validateDevice(device, {asOf, warn = console.warn} = {}) {
  const buildDay = asOf === undefined ? undefined : calendarDay('build', 'asOf', asOf);
  const sourceIds = ids(device.sources, 'source');
  const factIds = ids(device.facts, 'fact');
  const partIds = ids(device.parts, 'part');
  const connectionIds = ids(device.connections, 'connection');
  const stageIds = new Set(device.stages.map((stage) => stage.index));
  const referencedFacts = new Set(device.factIds || []);
  const referencedSources = new Set();
  references(device, 'factIds', factIds);
  const useSources = item => {
    references(item, 'sourceIds', sourceIds, true);
    item.sourceIds.forEach(id => referencedSources.add(id));
  };
  const useFacts = item => {
    references(item, 'factIds', factIds);
    for (const id of item.factIds || []) referencedFacts.add(id);
  };
  const checkScope = (item, provenance = item.provenance) => {
    const scopes = provenance === 'AMD specification' ? ['PRO 495', 'Both']
      : provenance === 'AMD architecture reference' ? ['Architecture family']
      : provenance === 'From Max+ 395 teardown' ? ['Max+ 395', 'Both'] : null;
    if (scopes && !device.sources.some(s => item.sourceIds?.includes(s.id) && scopes.includes(s.covers)))
      fail(item.id, 'sourceIds', `do not support the scope "${provenance}"`);
  };

  if (device.stages.length !== 7 || device.stages.some((stage, i) => stage.index !== i))
    fail(device.id, 'stages', 'must define indices 0 through 6 exactly once');

  for (const source of device.sources) {
    if (!/^https:\/\//.test(source.url)) fail(source.id, 'url', 'must use HTTPS');
    const day = calendarDay(source.id, 'checkedOn', source.checkedOn);
    if (buildDay !== undefined) {
      if (day > buildDay) fail(source.id, 'checkedOn', `cannot postdate the build (${asOf})`);
      if (buildDay - day > 30) warn(`Halo source ${source.id}: checked ${source.checkedOn} (${buildDay - day} days ago); recheck before release.`);
    }
    if (!['PRO 495', 'Max+ 395', 'Both', 'Architecture family'].includes(source.covers)) fail(source.id, 'covers', 'is unsupported');
  }

  for (const fact of device.facts) {
    if (!PROVENANCE.has(fact.provenance)) fail(fact.id, 'provenance', 'is unsupported');
    if (fact.checkedOn !== undefined) calendarDay(fact.id, 'checkedOn', fact.checkedOn);
    references(fact, 'sourceIds', sourceIds, ['AMD specification', 'From Max+ 395 teardown'].includes(fact.provenance));
    checkScope(fact);
    for (const sourceId of fact.sourceIds || []) referencedSources.add(sourceId);
    if (fact.provenance === 'Derived') {
      if (!fact.calculation) fail(fact.id, 'calculation', 'is required for derived facts');
      references(fact, 'inputFactIds', factIds, true);
    } else if (fact.inputFactIds?.length) fail(fact.id, 'inputFactIds', 'are only valid for a derived fact');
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
    checkScope(part, part.countProvenance);
    checkScope(part, part.positionProvenance);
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
    checkScope(connection);
    for (const factId of connection.factIds || []) referencedFacts.add(factId);
    for (const sourceId of connection.sourceIds || []) referencedSources.add(sourceId);
  }

  if (!device.undersideCue?.title || !device.undersideCue.description || !device.undersideCue.returnDescription)
    fail(device.id, 'undersideCue', 'requires opening and closing orientation explanations');
  useSources({id: 'undersideCue', ...device.undersideCue});
  validateArchitecture(device, partIds, connectionIds, useSources, useFacts, checkScope);
  const factById = new Map(device.facts.map(fact => [fact.id, fact]));
  const resolving = new Set(), used = new Set();
  function resolveFact(id) {
    if (used.has(id)) return;
    if (resolving.has(id)) fail(id, 'inputFactIds', 'contains a circular derivation');
    resolving.add(id);
    for (const input of factById.get(id).inputFactIds || []) resolveFact(input);
    resolving.delete(id);
    used.add(id);
  }
  for (const id of referencedFacts) resolveFact(id);
  for (const id of factIds) if (!used.has(id)) fail(id, 'references', 'is unused');
  for (const source of sourceIds) if (!referencedSources.has(source)) fail(source, 'references', 'is unused');

  const tourStages = new Set();
  for (const [i, step] of device.tourSteps.entries()) {
    if (step.order !== i) fail(`tour-${i}`, 'order', 'must be consecutive from zero');
    if (!stageIds.has(step.stage)) fail(`tour-${i}`, 'stage', 'references an unknown stage');
    if (step.partId && !partIds.has(step.partId)) fail(`tour-${i}`, 'partId', 'references an unknown part');
    if (!Number.isFinite(step.seconds) || step.seconds <= 0) fail(`tour-${i}`, 'seconds', 'must be positive');
    if (step.returnSeconds !== undefined && i !== device.tourSteps.length - 1)
      fail(`tour-${i}`, 'returnSeconds', 'belongs only to the final tour step');
    tourStages.add(step.stage);
  }
  for (const stage of stageIds) if (!tourStages.has(stage)) fail(device.id, 'tourSteps', `does not visit stage ${stage}`);
  const last = device.tourSteps.at(-1);
  if (device.tourSteps[0].stage !== 0 || last.stage !== device.stages.at(-1).index)
    fail(device.id, 'tourSteps', 'must open assembled and finish at the deepest stage before reassembly');
  if (!Number.isFinite(last.returnSeconds) || last.returnSeconds <= 0)
    fail(`tour-${last.order}`, 'returnSeconds', 'must be a positive reassembly duration');

  return device;
}
