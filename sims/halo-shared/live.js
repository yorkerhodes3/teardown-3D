import {device} from './device-data.mjs';
import {validateDevice} from './validate.mjs';
import {createHaloScene} from './scene.js';

const byId = (id) => document.getElementById(id);
const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const PROVENANCE_HELP = [
  ['AMD specification', 'Stated by AMD for the PRO 495 Halo or its processor.'],
  ['From Max+ 395 teardown', 'Observed on a different configuration; not confirmed for the PRO 495.'],
  ['Derived', 'Calculated from cited input facts; the calculation is shown.'],
  ['Illustrative', 'Simplified geometry used to aid understanding.'],
  ['Unknown', 'Not known for the PRO 495.'],
];

export function startHalo() {
  validateDevice(device);
  const app = byId('app');
  app.innerHTML = `
    <div class="halo-page">
      <header class="halo-header">
        <p class="halo-category">${device.category}</p>
        <h1>${device.name}</h1>
        <p class="halo-config">${device.configuration}</p>
        <p class="halo-summary">${device.summary}</p>
      </header>
      <div class="halo-actions">
        <button type="button" id="view-toggle">Text view</button>
        <button type="button" id="sources-open">Sources</button>
        <button type="button" id="about-open">About</button>
      </div>
      <p class="halo-disclaimer" role="note">${device.disclaimerShort}</p>
      <p class="webgl-status" id="webgl-status" role="status" hidden></p>
      <main>
        <div class="halo-layout" id="interactive-view">
          <section class="halo-model" aria-label="Interactive 3D model">
            <canvas id="halo-canvas" aria-label="Simplified 3D model of the AMD Ryzen AI Halo. Select a visible component to inspect it."></canvas>
            <p class="model-caption">Simplified geometry; provenance is listed with each part.</p>
          </section>
          <aside class="halo-inspector" aria-label="Teardown and part information">
            <section class="stage-section" aria-labelledby="stage-heading">
              <p class="eyebrow">TEARDOWN STAGE</p>
              <h2 id="stage-heading" tabindex="-1" aria-live="polite"></h2>
              <p id="stage-caption"></p>
              <p id="stage-notice" class="stage-notice" role="note" hidden></p>
              <div class="stage-stepper">
                <button type="button" id="previous-stage" aria-label="Previous teardown stage">Previous</button>
                <button type="button" id="next-stage" aria-label="Next teardown stage">Next</button>
              </div>
              <nav id="stage-nav" class="stage-nav" aria-label="Teardown stages"></nav>
            </section>
            <section class="parts-section" aria-labelledby="parts-heading">
              <h2 id="parts-heading">Parts</h2>
              <p>Select any part to see its role, evidence, and connections.</p>
              <div id="parts-list" class="parts-list"></div>
            </section>
            <section id="part-panel" class="part-panel" aria-live="polite" aria-label="Part details"></section>
          </aside>
        </div>
        <section id="text-view" class="text-view" aria-label="Text equivalent" tabindex="-1" hidden></section>
      </main>
      <footer class="halo-footer">${device.disclaimerShort}</footer>
      <dialog id="sources-dialog" aria-labelledby="sources-title">
        <div class="dialog-heading"><h2 id="sources-title">Sources</h2><button type="button" data-close-dialog>Close</button></div>
        <div id="sources-content"></div>
      </dialog>
      <dialog id="about-dialog" aria-labelledby="about-title">
        <div class="dialog-heading"><h2 id="about-title">About this page</h2><button type="button" data-close-dialog>Close</button></div>
        <p>${device.disclaimerFull}</p>
        <p>Connection paths are simplified and do not show circuit-level routing. Parts and facts retain source and configuration labels.</p>
        <p>Page version: ${device.version}</p>
        <h3>Provenance labels</h3>
        <ul id="provenance-help"></ul>
      </dialog>
    </div>`;

  const stageNav = byId('stage-nav');
  const partsList = byId('parts-list');
  const textView = byId('text-view');
  const panel = byId('part-panel');
  const sourcesDialog = byId('sources-dialog');
  const aboutDialog = byId('about-dialog');
  const stageButtons = [];
  let currentStage = 0;
  let selectedPart = null;
  let textMode = false;
  let scene = null;

  const sourceById = new Map(device.sources.map((source) => [source.id, source]));
  const factById = new Map(device.facts.map((fact) => [fact.id, fact]));
  const partById = new Map(device.parts.map((part) => [part.id, part]));

  function appendSourceLinks(parent, sourceIds) {
    if (!sourceIds?.length) return;
    const line = make('p', 'source-links');
    line.append(make('strong', '', 'Sources: '));
    sourceIds.forEach((id, index) => {
      const source = sourceById.get(id);
      if (!source) return;
      if (index) line.append(document.createTextNode(', '));
      const link = make('a', '', `${source.id} - ${source.publisher}`);
      link.href = source.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      line.append(link);
    });
    parent.append(line);
  }

  function sourceIdsForFact(fact, seen = new Set()) {
    if (!fact || seen.has(fact.id)) return [];
    seen.add(fact.id);
    return [...new Set([
      ...(fact.sourceIds || []),
      ...(fact.inputFactIds || []).flatMap((id) => sourceIdsForFact(factById.get(id), seen)),
    ])];
  }

  function appendFact(parent, factId) {
    const fact = factById.get(factId);
    if (!fact) return;
    const item = make('li', 'fact');
    const value = make('p');
    value.append(make('strong', '', `${fact.label}: `));
    value.append(document.createTextNode(fact.value));
    item.append(value, make('p', 'provenance', fact.provenance));
    if (fact.calculation) item.append(make('p', 'calculation', fact.calculation));
    appendSourceLinks(item, sourceIdsForFact(fact));
    parent.append(item);
  }

  function appendFacts(parent, factIds) {
    if (!factIds?.length) return;
    const list = make('ul', 'facts');
    factIds.forEach((id) => appendFact(list, id));
    parent.append(list);
  }

  function addPartButton(parent, part, label = `Select ${part.name}`) {
    const button = make('button', 'text-link', label);
    button.type = 'button';
    button.addEventListener('click', () => {
      if (textMode && scene) setTextMode(false);
      selectPart(part.id);
      if (scene) byId('stage-heading').focus();
    });
    parent.append(button);
  }

  function renderConnections(parent, part) {
    const connections = device.connections.filter((connection) =>
      connection.fromId === part.id || connection.toId === part.id,
    );
    if (!connections.length) return;
    parent.append(make('h3', '', 'Connections'));
    const list = make('ul', 'connection-list');
    for (const connection of connections) {
      const otherId = connection.fromId === part.id ? connection.toId : connection.fromId;
      const other = partById.get(otherId);
      const item = make('li');
      item.append(make('span', '', `${connection.carries}: ${connection.description} (${connection.provenance})`));
      if (other) addPartButton(item, other, `Select ${other.name}`);
      appendFacts(item, connection.factIds);
      appendSourceLinks(item, connection.sourceIds);
      list.append(item);
    }
    parent.append(list);
  }

  function renderPartPanel(part) {
    panel.replaceChildren();
    if (!part) {
      panel.append(make('h2', '', 'Part details'));
      panel.append(make('p', '', 'Select a part to see what it does.'));
      return;
    }
    const heading = make('div', 'panel-heading');
    heading.append(make('h2', '', part.name));
    const close = make('button', '', 'Clear selection');
    close.type = 'button';
    close.addEventListener('click', () => selectPart(null));
    heading.append(close);
    panel.append(heading);
    panel.append(make('p', 'part-role', `Role: ${part.role}`));
    panel.append(make('p', '', part.description));
    panel.append(make('p', 'provenance', `Count ${part.count}: ${part.countProvenance}`));
    panel.append(make('p', 'provenance', `Position: ${part.positionProvenance}`));
    if (part.explanation) {
      panel.append(make('h3', '', 'How it works'));
      panel.append(make('p', '', part.explanation));
    }
    appendFacts(panel, part.factIds);
    if (part.serviceabilityFactId && !part.factIds?.includes(part.serviceabilityFactId))
      appendFact(panel, part.serviceabilityFactId);
    renderConnections(panel, part);
    appendSourceLinks(panel, part.sourceIds);
  }

  function renderStages() {
    for (const [index, stage] of device.stages.entries()) {
      const button = stageButtons[index];
      button.setAttribute('aria-current', index === currentStage ? 'step' : 'false');
    }
    const stage = device.stages[currentStage];
    byId('stage-heading').textContent = `Stage ${stage.index}: ${stage.name}`;
    byId('stage-caption').textContent = stage.caption;
    const notice = byId('stage-notice');
    notice.textContent = stage.notice || '';
    notice.hidden = !stage.notice;
    byId('previous-stage').disabled = currentStage === 0;
    byId('next-stage').disabled = currentStage === device.stages.length - 1;
    if (scene) scene.setStage(stage);
    if (selectedPart && !stage.revealIds.includes(selectedPart.id)) {
      selectedPart = null;
      renderPartPanel(null);
      if (scene) scene.setSelected(null);
    }
  }

  function setStage(index) {
    if (!Number.isInteger(index) || index < 0 || index >= device.stages.length) return;
    currentStage = index;
    renderStages();
  }

  function selectPart(id) {
    if (id === null) {
      selectedPart = null;
      if (scene) scene.setSelected(null);
      renderPartPanel(null);
      return;
    }
    const part = partById.get(id);
    if (!part) return;
    const firstStage = device.stages.findIndex((stage) => stage.revealIds.includes(id));
    if (firstStage < 0) return;
    if (!device.stages[currentStage].revealIds.includes(id)) setStage(firstStage);
    selectedPart = part;
    if (scene) scene.setSelected(id);
    renderPartPanel(part);
    for (const button of partsList.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.partId === id ? 'true' : 'false');
    }
  }

  for (const [index, stage] of device.stages.entries()) {
    const button = make('button', 'stage-button', `${index}: ${stage.name}`);
    button.type = 'button';
    button.setAttribute('aria-current', 'false');
    button.addEventListener('click', () => setStage(index));
    stageNav.append(button);
    stageButtons.push(button);
  }

  for (const part of device.parts) {
    const button = make('button', 'part-button', part.name);
    button.type = 'button';
    button.dataset.partId = part.id;
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => selectPart(part.id));
    partsList.append(button);
  }

  byId('previous-stage').addEventListener('click', () => setStage(currentStage - 1));
  byId('next-stage').addEventListener('click', () => setStage(currentStage + 1));

  function renderSources(container, clear = true) {
    if (clear) container.replaceChildren();
    for (const source of device.sources) {
      const article = make('article', 'source-entry');
      article.append(make('h3', '', `${source.id}: ${source.title}`));
      article.append(make('p', '', `${source.publisher} | Checked ${source.checkedOn} | Covers ${source.covers}`));
      const link = make('a', '', source.url);
      link.href = source.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      article.append(link);
      container.append(article);
    }
  }
  renderSources(byId('sources-content'));

  const provenanceList = byId('provenance-help');
  for (const [label, meaning] of PROVENANCE_HELP) {
    const item = make('li');
    item.append(make('strong', '', `${label}: `), document.createTextNode(meaning));
    provenanceList.append(item);
  }

  function appendTextPart(parent, part) {
    const article = make('article', 'text-part');
    article.append(make('h3', '', part.name));
    article.append(make('p', 'part-role', `Role: ${part.role}; count provenance: ${part.countProvenance}; position provenance: ${part.positionProvenance}`));
    article.append(make('p', '', part.description));
    if (part.explanation) article.append(make('p', '', part.explanation));
    appendFacts(article, part.factIds);
    if (part.serviceabilityFactId && !part.factIds?.includes(part.serviceabilityFactId))
      appendFact(article, part.serviceabilityFactId);
    renderConnections(article, part);
    appendSourceLinks(article, part.sourceIds);
    const selectButton = make('button', 'text-link', `Select ${part.name} in the model`);
    selectButton.type = 'button';
    selectButton.addEventListener('click', () => {
      const firstStage = device.stages.findIndex((stage) => stage.revealIds.includes(part.id));
      setStage(firstStage);
      if (scene) setTextMode(false);
      selectPart(part.id);
      if (scene) byId('stage-heading').focus();
    });
    article.append(selectButton);
    parent.append(article);
  }

  function renderTextView() {
    textView.replaceChildren();
    textView.append(make('h2', '', 'Text equivalent'));
    textView.append(make('p', '', `${device.name} - ${device.configuration}. ${device.summary}`));
    for (const stage of device.stages) {
      const article = make('article', 'text-stage');
      article.append(make('h3', '', `Stage ${stage.index}: ${stage.name}`));
      article.append(make('p', '', stage.caption));
      if (stage.notice) article.append(make('p', 'stage-notice', stage.notice));
      const button = make('button', '', `View stage ${stage.index}`);
      button.type = 'button';
      button.addEventListener('click', () => {
        setStage(stage.index);
        if (scene) {
          setTextMode(false);
          byId('stage-heading').focus();
        }
      });
      article.append(button);
      textView.append(article);
    }
    textView.append(make('h2', '', 'Parts and connections'));
    for (const part of device.parts) appendTextPart(textView, part);
    textView.append(make('h2', '', 'Sources'));
    renderSources(textView, false);
    textView.append(make('p', 'halo-disclaimer', device.disclaimerFull));
  }
  renderTextView();

  function setTextMode(enabled) {
    textMode = enabled;
    byId('interactive-view').hidden = enabled;
    textView.hidden = !enabled;
    byId('view-toggle').textContent = enabled ? '3D view' : 'Text view';
    if (enabled) textView.focus();
  }
  byId('view-toggle').addEventListener('click', () => setTextMode(!textMode));
  byId('sources-open').addEventListener('click', () => sourcesDialog.showModal());
  byId('about-open').addEventListener('click', () => aboutDialog.showModal());
  app.querySelectorAll('[data-close-dialog]').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog').close());
  });

  app.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key === 'ArrowLeft') {
      setStage(currentStage - 1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      setStage(currentStage + 1);
      event.preventDefault();
    } else if (event.key === 'Escape' && selectedPart) {
      selectPart(null);
    }
  });

  renderStages();
  renderPartPanel(null);
  try {
    scene = createHaloScene(byId('halo-canvas'), selectPart);
    scene.setStage(device.stages[currentStage]);
  } catch (error) {
    console.error('Halo 3D view could not start:', error);
    byId('webgl-status').textContent = '3D is unavailable in this browser. The complete text view is open instead.';
    byId('webgl-status').hidden = false;
    byId('view-toggle').disabled = true;
    byId('interactive-view').hidden = true;
    setTextMode(true);
  }
}
