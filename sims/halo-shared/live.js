import {device} from './device-data.mjs';
import {validateDevice} from './validate.mjs';
import {createHaloScene} from './scene.js';
import {readBenchLink} from './bench.mjs';
import {createTransport} from './transport.js';
import {createSchematics} from './schematic.js';

const byId = (id) => document.getElementById(id);
const make = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const PROVENANCE_HELP = [
  ['AMD specification', 'Stated by AMD for the PRO 495 Halo or its processor.'],
  ['AMD architecture reference', 'A documented architectural function, not confirmation of the layout or count on this PRO 495.'],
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
        <div><p class="halo-category">${device.category} / Desktop workbench</p>
        <h1>${device.name} <span>· Teardown</span></h1>
        <p class="halo-config">${device.configuration}</p></div>
        <div class="halo-actions">
          <button type="button" id="view-toggle">Text view</button><button type="button" id="sources-open">Sources</button>
          <button type="button" id="about-open">About &amp; credits</button><button type="button" id="copy-link">Copy link</button>
        </div>
      </header>
      <div id="link-message" class="link-message" role="status" hidden></div>
      <p class="webgl-status" id="webgl-status" role="status" hidden></p>
      <main>
        <div class="halo-layout" id="interactive-view">
          <aside class="left-column" aria-label="Stage and transport">
            <section class="stage-section" aria-labelledby="stage-heading">
              <p class="eyebrow">Teardown stage</p>
              <div class="stage-id"><b id="stage-number"></b><span>/ 06</span></div>
              <h2 id="stage-heading" tabindex="-1" aria-live="polite"></h2>
              <p id="stage-caption"></p>
            </section>
            <section class="console-card stack-card"><h2 class="eyebrow">Layer index · schematic</h2><div id="layer-index"></div></section>
            <section class="console-card spec-card"><h2 class="eyebrow">Device specifications</h2><dl id="spec-values"></dl><small>AMD specification · not measured usage</small></section>
            <section class="console-card transport-card" aria-label="Teardown playback">
              <div class="button-row">
                <button type="button" id="play-bench">Explode</button>
                <button type="button" id="previous-stage" aria-label="Previous teardown stage">Previous</button>
                <button type="button" id="next-stage" aria-label="Next teardown stage">Next</button>
              </div>
              <div class="range-control"><label for="level">Teardown level</label> <span id="level-value" aria-hidden="true"></span><input id="level" type="range" min="0" max="6" step=".01" value="0"></div>
              <div class="range-control"><label for="speed">Speed</label> <span id="speed-value" aria-hidden="true">1×</span><input id="speed" type="range" min="0" max="4" value="2" step="1" aria-valuetext="1×"></div>
            </section>
          </aside>
          <section class="halo-model" aria-label="Interactive 3D model">
            <div class="model-top"><span class="eyebrow">Desktop · assembly view</span>
              <button type="button" id="inside-block" aria-haspopup="dialog" hidden>Inside this block</button>
              <button type="button" id="tour-toggle">Start tour</button>
              <button type="button" id="chrome-toggle" aria-pressed="false">Hide panels</button></div>
            <canvas id="halo-canvas" aria-label="AMD Ryzen AI Halo on the desktop work surface. Drag to orbit, scroll or pinch to zoom, or use the camera buttons."></canvas>
            <div id="leader-layer"><svg aria-hidden="true"></svg></div>
            <p id="return-note" class="return-note" role="status" hidden>Tour · Reassembling the desktop</p>
          </section>
          <div class="stage-rail"><div id="underside-cue" class="underside-cue" role="note"></div>
            <p id="stage-notice" class="stage-notice" role="note" hidden></p>
            <nav id="stage-nav" class="stage-nav" aria-label="Teardown stages"></nav>
            <p class="bench-hint">Drag to orbit · Scroll to zoom · ← → stages · H panels</p>
          </div>
          <aside class="halo-inspector" aria-label="Teardown and part information">
            <section class="console-card inspect-card"><h2 class="eyebrow">Inspect</h2>
              <label class="picker">Choose a component<select id="part-picker"></select></label>
              <details id="part-sheet" open><summary>Component details</summary>
                <section id="part-panel" class="part-panel" aria-live="polite" aria-label="Part details"></section>
              </details>
            </section>
            <section class="console-card parts-section" aria-labelledby="parts-heading">
              <h2 id="parts-heading" class="eyebrow">Component inventory</h2>
              <div id="parts-list" class="parts-list"></div>
              <small>Drawn counts: AMD spec · 395 reference · Ill. illustrative</small>
            </section>
            <section class="console-card view-options" aria-label="View options">
              <h2 class="eyebrow">Camera</h2><div id="camera-buttons" class="button-row"></div>
              <h2 class="eyebrow">Overlays</h2><div class="button-row">
                <button id="labels-toggle" aria-pressed="true">Labels</button>
                <button id="isolate-toggle" aria-pressed="false" disabled>Isolate</button>
                <button id="fan-toggle" aria-pressed="false" aria-describedby="fan-note">Fans</button></div>
              <small id="fan-note">Animation only - not airflow or fan speed</small>
            </section>
          </aside>
        </div>
        <section id="text-view" class="text-view" aria-label="Text equivalent" tabindex="-1" hidden></section>
      </main>
      <footer class="halo-footer">${device.disclaimerShort} <button id="footer-about">About &amp; credits</button></footer>
      <dialog id="architecture-dialog" aria-labelledby="architecture-title"></dialog>
      <dialog id="sources-dialog" aria-labelledby="sources-title">
        <div class="dialog-heading"><h2 id="sources-title">Sources</h2><button type="button" data-close-dialog>Close</button></div>
        <div id="sources-content"></div>
      </dialog>
      <dialog id="about-dialog" aria-labelledby="about-title">
        <div class="dialog-heading"><h2 id="about-title">About this page</h2><button type="button" data-close-dialog>Close</button></div>
        <p>${device.disclaimerFull}</p>
        <p>Connection paths are simplified and do not show circuit-level routing. Parts and facts retain source and configuration labels.</p>
        <p>Page version: ${device.version}</p>
        <h3>Credits</h3>
        <p>Desktop console and exploded-stage design: <a href="https://github.com/yorkerhodes3/teardown-3D/tree/main/sims/lenovo-shared">the Lenovo teardown by yorkerhodes3 and contributors</a>. Built on <a href="https://github.com/elvarofficial/teardown">elvarofficial/teardown</a> and the <a href="https://github.com/whaleyxbt/claude-motion">claude-motion</a> runtime and visual review conventions.</p>
        <p>The <a href="https://github.com/yorkerhodes3/teardown-3D/pull/7">first Halo implementation</a> supplied the sourced inventory, stable part IDs and accessible text view retained here. AMD and TechPowerUp are hardware references, not project sponsors. The procedural drawings are illustrative, not CAD.</p>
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
  const architectureDialog = byId('architecture-dialog');
  const schematics = createSchematics(architectureDialog, device, {make, appendSourceLinks, appendFacts});
  const stageButtons = [];
  let currentStage = 0;
  let level = 0, speed = 1, isolated = false, labels = true, fans = false, transport;
  let selectedPart = null;
  let textMode = false;
  let scene = null;

  const sourceById = new Map(device.sources.map((source) => [source.id, source]));
  const factById = new Map(device.facts.map((fact) => [fact.id, fact]));
  const partById = new Map(device.parts.map((part) => [part.id, part]));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 767px)');
  const entry = readBenchLink(new URL(location.href),device);
  const picker = byId('part-picker'), sheet=byId('part-sheet');
  sheet.open=!mobile.matches;
  const speeds=[.25,.5,1,1.5,2];

  function saveAddress() {
    const url=new URL(location.href);
    const q=url.protocol==='file:'?new URLSearchParams():url.searchParams;
    q.set('stage',String(currentStage));
    if(selectedPart)q.set('part',selectedPart.id);else q.delete('part');
    if(url.protocol==='file:')url.hash=q.toString();
    if(url.href!==location.href)history.replaceState(null,'',url);
  }

  function appendSourceLinks(parent, sourceIds, label = 'Sources: ') {
    if (!sourceIds?.length) return;
    const line = make('p', 'source-links');
    line.append(make('strong', '', label));
    sourceIds.forEach((id, index) => {
      const source = sourceById.get(id);
      if (!source) return;
      if (index) line.append(document.createTextNode(', '));
      const record = make('button', 'source-record', source.id);
      record.type = 'button';
      record.dataset.sourceId = id;
      record.setAttribute('aria-label', `View source record ${id}: ${source.title}`);
      record.setAttribute('aria-haspopup', 'dialog');
      const link = make('a', '', source.publisher);
      link.href = source.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `Open ${source.title} on ${source.publisher}`);
      line.append(record, document.createTextNode(' · '), link);
    });
    parent.append(line);
  }

  function appendFact(parent, factId) {
    const fact = factById.get(factId);
    if (!fact) return;
    const item = make('li', 'fact');
    const value = make('p');
    value.append(make('strong', '', `${fact.label}: `));
    value.append(document.createTextNode(fact.value));
    item.append(value, make('p', 'provenance', fact.provenance));
    if (fact.checkedOn) item.append(make('p', '', `Evidence rechecked: ${fact.checkedOn}`));
    if (fact.calculation) {
      item.append(make('p', 'calculation', fact.calculation));
      const inputs = make('details', 'derivation');
      inputs.append(make('summary', '', 'Inputs and their provenance'));
      appendFacts(inputs, fact.inputFactIds);
      item.append(inputs);
    }
    appendSourceLinks(item, fact.sourceIds, fact.provenance === 'Unknown' ? 'Sources checked: ' : 'Sources: ');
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
      if (textMode) {
        focusText(byId(`text-${part.id}`));
        return;
      }
      selectPart(part.id);
      panel.focus();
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
    panel.tabIndex=-1;
    panel.scrollTop=0;
    if (!part) {
      const step=device.tourSteps.find(s=>s.stage===currentStage);
      const focus=partById.get(step?.partId || 'enclosure');
      panel.append(make('h3','',focus.name),make('p','',focus.description));
      for(const id of focus.factIds.slice(0,2)){
        const fact=factById.get(id);
        const line=make('p','inspect-fact');
        line.append(make('strong','',fact.value),make('small','',fact.provenance));panel.append(line);
      }
      panel.append(make('p', 'inspect-help', 'Select a part to inspect its evidence and connections.'));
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
    byId('stage-number').textContent=String(stage.index).padStart(2,'0');
    byId('stage-heading').textContent = stage.name;
    byId('stage-heading').setAttribute('aria-label',`Stage ${stage.index}: ${stage.name}`);
    byId('stage-caption').textContent = stage.caption;
    const cue = byId('underside-cue');
    cue.hidden = currentStage > 2;
    if (!cue.hidden) renderUndersideCue(cue, currentStage);
    const notice = byId('stage-notice');
    notice.textContent = stage.notice || '';
    notice.hidden = !stage.notice;
    for(const button of byId('layer-index').children)
      button.setAttribute('aria-current',Number(button.dataset.stage)===currentStage?'step':'false');
    if (selectedPart && !stage.revealIds.includes(selectedPart.id)) selectPart(null);
    else if(!selectedPart)renderPartPanel(null);
    updateInside();
  }

  function renderUndersideCue(container, stage) {
    const cue = device.undersideCue;
    const title = make('strong', '', `${cue.title}. `);
    if (stage === 0) title.prepend(make('span', 'outbound-only', 'Next: '));
    if(container.id==='underside-cue') container.replaceChildren(title,make('span','outbound-only',cue.description),make('span','return-only',cue.returnDescription));
    else container.replaceChildren(title,document.createTextNode(`${cue.description} On return: ${cue.returnDescription}`));
    appendSourceLinks(container, cue.sourceIds);
  }

  function currentSchematic() {
    return schematics.forPart(selectedPart?.id || device.tourSteps.find(step => step.stage === 6).partId);
  }
  function updateInside() {
    byId('inside-block').hidden = currentStage !== 6 || !currentSchematic();
  }
  byId('inside-block').onclick = () => {
    transport.input();
    schematics.open(currentSchematic());
  };

  function setStage(value, instant=false) {
    level=Math.max(0,Math.min(device.stages.length-1,value));
    const index=Math.round(level);
    if(index!==currentStage){
      currentStage=index;renderStages();saveAddress();
    }
    byId('level').value=String(level);byId('level-value').textContent=`${level.toFixed(2)} / 6`;
    byId('level').setAttribute('aria-valuetext', `${level.toFixed(2)} of 6: ${device.stages[index].name}`);
    byId('previous-stage').disabled=level<=0;byId('next-stage').disabled=level>=6;
    if(transport?.mode!=='play')byId('play-bench').textContent=level>=6?'Assemble':'Explode';
    scene?.setLevel(level,instant,speed);
  }

  function selectPart(id) {
    const part = id ? partById.get(id) : null;
    if (part && !device.stages[currentStage].revealIds.includes(id)) setStage(part.firstStage);
    selectedPart = part;
    byId('interactive-view').classList.toggle('has-selection',!!part);
    if(!part)isolated=false;
    byId('isolate-toggle').disabled=!part;
    byId('isolate-toggle').setAttribute('aria-pressed',String(isolated));
    picker.value=id || '';
    if(part)sheet.open=true;
    scene?.select(id,isolated);
    renderPartPanel(part);
    updateInside();
    for (const button of partsList.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.dataset.partId === id ? 'true' : 'false');
    }
    saveAddress();
    transport?.idle();
  }

  const layerSketches=[
    'M4 8l23-6 21 5-23 7z M4 8v5l21 6 23-7V7 M25 14v5',
    'M3 11l23-6 19 5-22 6z M6 5l4-1m27-2 4 1m-21 0 4-1m-4 16 4 1',
    'M7 13l26-10 11 4-26 10z M17 11l5-2 6 2-5 2z M25 8l5-2 5 2-5 2z',
    'M3 10l22-8 22 6-21 10z M10 10l7-2 4 1-7 3z M26 9l8-3 5 2-8 3z',
    'M3 11l23-8 20 5-20 9z M14 10a5 2.4 0 1 0 10 0a5 2.4 0 1 0-10 0 M27 7a5 2.4 0 1 0 10 0a5 2.4 0 1 0-10 0',
    'M5 10l20-8 20 6-20 10z M17 10l9-4 9 3-10 5z M10 10l3-1m22-2 3-1m-12 9 3-1',
    'M5 10l20-8 20 6-20 10z M12 11l8-4 3 1-8 4z M19 12l10-5 6 2-10 5z M29 13l8-4 3 1-8 4z',
  ];
  for (const [index, stage] of device.stages.entries()) {
    const button = make('button', 'stage-button', stage.name);
    button.type = 'button';
    button.setAttribute('aria-label',`${index}: ${stage.name}`);
    button.setAttribute('aria-current', 'false');
    button.addEventListener('click', () => setStage(index));
    stageNav.append(button);
    stageButtons.push(button);
    const layer=make('button','layer-button');
    layer.dataset.stage=String(index);layer.type='button';
    layer.innerHTML=`<svg width="45" height="19" viewBox="0 0 51 21" aria-hidden="true"><path d="${layerSketches[index]}"/></svg>`;
    layer.append(make('span','',stage.name),make('small','',String(index).padStart(2,'0')));
    layer.onclick=()=>setStage(index);byId('layer-index').append(layer);
  }
  picker.add(new Option('Choose a component',''));
  picker.onchange=()=>selectPart(picker.value || null);
  const keys=['Auto','Front','Side','Top','Rear'];
  const camera = name=>{
    for(const b of byId('camera-buttons').children)b.setAttribute('aria-pressed',String(b.textContent===name));
    scene?.camera(name);
  };
  for(const name of keys){
    const b=make('button','',name);b.type='button';b.onclick=()=>camera(name);byId('camera-buttons').append(b);
  }
  camera('Auto');
  for(const id of ['f-size','f-memory','f-cpu','f-memory-bandwidth']){
    const fact=factById.get(id), cell=make('div');
    cell.append(make('dt','',fact.label),make('dd','',fact.value));byId('spec-values').append(cell);
  }
  for (const part of device.parts) {
    const button = make('button', 'part-button', part.name);
    button.type = 'button';
    button.dataset.partId = part.id;
    const key={'AMD specification':'AMD','From Max+ 395 teardown':'395','Illustrative':'Ill.'}[part.countProvenance] || part.countProvenance;
    const qty=make('small','',`${part.count}× · ${key}`);
    qty.title=`Drawn count: ${part.count} (${part.countProvenance})`;
    button.setAttribute('aria-description', qty.title);
    button.append(qty);
    picker.add(new Option(part.name,part.id));
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => selectPart(part.id));
    partsList.append(button);
  }

  byId('previous-stage').onclick=()=>setStage(Math.ceil(level)-1);
  byId('next-stage').onclick=()=>setStage(Math.floor(level)+1);
  byId('level').oninput=e=>setStage(Number(e.target.value),true);
  byId('speed').oninput=e=>{
    speed=speeds[Number(e.target.value)];byId('speed-value').textContent=`${speed}×`;
    e.target.setAttribute('aria-valuetext',`${speed}×`);transport.speed(speed);
  };
  byId('labels-toggle').onclick=()=>{
    labels=!labels;byId('labels-toggle').setAttribute('aria-pressed',String(labels));scene.overlays(labels,fans);
  };
  byId('fan-toggle').onclick=()=>{
    fans=!fans;byId('fan-toggle').setAttribute('aria-pressed',String(fans));scene.overlays(labels,fans);
  };
  byId('isolate-toggle').onclick=()=>{
    if(!selectedPart)return;
    isolated=!isolated;byId('isolate-toggle').setAttribute('aria-pressed',String(isolated));scene.select(selectedPart.id,isolated);
  };
  byId('chrome-toggle').onclick=()=>{
    const hidden=byId('interactive-view').classList.toggle('clean-view');
    byId('chrome-toggle').textContent=hidden?'Show panels':'Hide panels';
    byId('chrome-toggle').setAttribute('aria-pressed',String(hidden));
  };

  function renderSources(container, clear = true) {
    if (clear) container.replaceChildren();
    for (const source of device.sources) {
      const article = make('article', 'source-entry');
      if (container.id === 'sources-content') {
        article.id = `source-${source.id}`;
        article.tabIndex = -1;
      }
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
  app.addEventListener('click', event => {
    const record = event.target.closest('button[data-source-id]');
    if (!record) return;
    sourcesDialog.showModal();
    byId(`source-${record.dataset.sourceId}`).focus();
  });

  const provenanceList = byId('provenance-help');
  for (const [label, meaning] of PROVENANCE_HELP) {
    const item = make('li');
    item.append(make('strong', '', `${label}: `), document.createTextNode(meaning));
    provenanceList.append(item);
  }

  function appendTextPart(parent, part) {
    const article = make('article', 'text-part');
    article.id=`text-${part.id}`;article.tabIndex=-1;
    article.dataset.textPart=part.id;
    article.append(make('h3', '', part.name));
    article.append(make('p', 'part-role', `Role: ${part.role}; drawn count ${part.count}: ${part.countProvenance}; position: ${part.positionProvenance}`));
    article.append(make('p', '', part.description));
    if (part.explanation) article.append(make('p', '', part.explanation));
    appendFacts(article, part.factIds);
    if (part.serviceabilityFactId && !part.factIds?.includes(part.serviceabilityFactId))
      appendFact(article, part.serviceabilityFactId);
    renderConnections(article, part);
    appendSourceLinks(article, part.sourceIds);
    const schematic = schematics.forPart(part.id);
    if (schematic) {
      const read = make('button', 'text-link', `Read schematic: ${schematic.title}`);
      read.type = 'button';
      read.onclick = () => {
        const section = byId(`text-map-${schematic.id}`);
        section.open = true;
        section.querySelector('summary').focus();
      };
      article.append(read);
    }
    const selectButton = make('button', 'text-link model-link', `Select ${part.name} in the model`);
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

  function focusText(target) {
    if (target.dataset.textPart) selectPart(target.dataset.textPart);
    if (target.dataset.textStage !== undefined) {
      selectPart(null);
      setStage(Number(target.dataset.textStage),true);
    }
    target.focus();
  }

  function renderTextView() {
    textView.replaceChildren();
    textView.append(make('h2', '', 'Text equivalent'));
    textView.append(make('p', '', `${device.name} - ${device.configuration}. ${device.summary}`));
    const jump=make('select');jump.setAttribute('aria-label','Jump to stage or part');
    jump.add(new Option('Jump to stage or part',''));
    for(const s of device.stages)jump.add(new Option(`Stage ${s.index}: ${s.name}`,`text-stage-${s.index}`));
    for(const p of device.parts)jump.add(new Option(p.name,`text-${p.id}`));
    jump.add(new Option('Architecture schematics', 'text-architecture'));
    jump.onchange=()=>{if(jump.value)focusText(byId(jump.value));};textView.append(jump);
    for (const stage of device.stages) {
      const article = make('article', 'text-stage');
      article.id=`text-stage-${stage.index}`;article.tabIndex=-1;
      article.dataset.textStage=String(stage.index);
      article.append(make('h3', '', `Stage ${stage.index}: ${stage.name}`));
      article.append(make('p', '', stage.caption));
      if (stage.index <= 2) {
        const cue = make('div', 'underside-cue');
        renderUndersideCue(cue, stage.index);
        article.append(cue);
      }
      if (stage.notice) article.append(make('p', 'stage-notice', stage.notice));
      const button = make('button', 'model-link', `View stage ${stage.index}`);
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
    schematics.appendText(textView);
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
    scene?.active(!enabled);
    if (enabled) textView.focus();
    transport?.idle();
  }
  byId('view-toggle').addEventListener('click', () => setTextMode(!textMode));
  byId('sources-open').addEventListener('click', () => sourcesDialog.showModal());
  byId('about-open').addEventListener('click', () => aboutDialog.showModal());
  byId('footer-about').onclick=()=>aboutDialog.showModal();
  for(const dialog of [aboutDialog,sourcesDialog,architectureDialog])dialog.addEventListener('close',()=>transport?.idle());
  app.querySelectorAll('[data-close-dialog]').forEach((button) => {
    button.addEventListener('click', () => button.closest('dialog').close());
  });

  const message=byId('link-message');
  function notify(text){
    const dismiss=make('button','','Dismiss');
    dismiss.onclick=()=>{message.hidden=true;byId('copy-link').focus();};
    message.replaceChildren(document.createTextNode(text+' '),dismiss);message.hidden=false;
  }
  byId('copy-link').onclick=async()=>{
    saveAddress();
    try {await navigator.clipboard.writeText(location.href);notify('Link copied.');}
    catch {
      notify('Copy this link manually: ');
      const field=make('input');field.readOnly=true;field.value=location.href;field.setAttribute('aria-label','Link to this view');
      message.append(field);field.focus();field.select();
    }
  };
  transport=createTransport({steps:device.tourSteps,getLevel:()=>level,getPose:()=>scene.displayedLevel(),
    move:setStage,inspect:selectPart,homeCamera:()=>camera('Auto'),motion,
    blocked:()=>!scene || textMode || !!selectedPart || sourcesDialog.open || aboutDialog.open || architectureDialog.open || document.hidden,
    changed(mode, returning){
      const note=byId('return-note');
      note.hidden=!returning;
      if(returning){
        const label=returning==='stop'?'Stopping · Closing to the upright box'
          : returning==='start'?'Returning to the upright box to start the tour':'Tour · Reassembling the desktop';
        if(note.textContent!==label)note.textContent=label;
      }
      byId('tour-toggle').textContent=mode==='tour'?'Stop tour':'Start tour';
      byId('tour-toggle').setAttribute('aria-pressed',String(mode==='tour'));
      byId('play-bench').textContent=mode==='play'?'Pause':level>=6?'Assemble':'Explode';
    }});
  byId('tour-toggle').onclick=()=>transport.toggleTour();
  byId('play-bench').onclick=()=>transport.play();
  for(const event of ['pointerdown','wheel','keydown','focusin'])
    document.addEventListener(event,e=>{
      if(e.target.closest?.('#tour-toggle,#play-bench') || (transport.mode==='play' && e.target.closest?.('#speed')))return;
      if(event==='keydown' && e.key===' ' && !e.target.closest?.('button,a,input,select,summary'))return;
      if(event==='keydown' && (e.ctrlKey || e.metaKey || e.altKey))return;
      transport.input();
    },{capture:true,passive:true});
  motion.addEventListener('change',()=>{transport.input();setStage(level,true);});
  document.addEventListener('visibilitychange',()=>transport.visibility(document.hidden));
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if(!scene || textMode || sourcesDialog.open || aboutDialog.open || architectureDialog.open)return;
    if (event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key === 'ArrowLeft') {
      setStage(Math.ceil(level) - 1);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      setStage(Math.floor(level) + 1);
      event.preventDefault();
    } else if (event.key === 'Escape' && selectedPart) {
      selectPart(null);
    } else if (/^[1-5]$/.test(event.key)) camera(keys[Number(event.key)-1]);
    else if(event.key.toLowerCase()==='h')byId('chrome-toggle').click();
    else if(event.key.toLowerCase()==='i')byId('isolate-toggle').click();
    else if(event.key===' ' && !event.target.closest('button,a,summary')){event.preventDefault();transport.play();}
  });

  renderStages();
  renderPartPanel(null);
  try {
    scene = createHaloScene(byId('halo-canvas'),byId('leader-layer'),selectPart);
  } catch (error) {
    console.error('Halo 3D view could not start:', error);
    byId('webgl-status').textContent = '3D is unavailable in this browser. The complete text view is open instead.';
    byId('webgl-status').hidden = false;
    byId('view-toggle').disabled = true;
    byId('interactive-view').hidden = true;
    for(const button of textView.querySelectorAll('.model-link'))button.hidden=true;
    setTextMode(true);
  }
  setStage(entry.stage,true);
  if(entry.part)selectPart(entry.part);
  if(entry.invalid)notify('Unknown stage or component. Showing stage 0.');
  if (scene) transport.init(entry.linked);
  else if (entry.linked) byId(entry.part ? `text-${entry.part}` : `text-stage-${entry.stage}`).focus();
}
