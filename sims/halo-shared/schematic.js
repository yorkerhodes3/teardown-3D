// Native buttons are the diagram nodes. Draw the arrows to their actual edges so
// wrapped labels and touch targets keep their meaning at different widths.
export function createSchematics(dialog, device, {make, appendFacts, appendSourceLinks}) {
  const {architecture: graph} = device;
  const nodes = new Map(graph.nodes.map(n => [n.id, n]));
  const edges = new Map(graph.edges.map(e => [e.id, e]));
  const views = new Map(graph.views.map(v => [v.id, v]));
  const entries = graph.views.filter(v => v.parts);
  const forPart = id => entries.find(v => v.parts.includes(id));
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}) => {
    const el = document.createElementNS(svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  };
  const button = (text, fn, className = '') => {
    const el = make('button', className, text);
    el.type = 'button';
    el.onclick = fn;
    return el;
  };
  const header = make('div', 'arch-heading');
  const titles = make('div');
  const title = make('h2');
  title.id = 'architecture-title';
  title.tabIndex = -1;
  titles.append(make('p', 'eyebrow', 'Stage 06 / Architecture schematic'), title);
  header.append(titles, button('Close schematic', () => dialog.close()));
  const nav = make('nav', 'arch-tabs');
  nav.setAttribute('aria-label', 'Choose an architecture block');
  const crumb = button('← Back to tile array', backToArray, 'arch-back');
  const summary = make('p', 'arch-intro');
  const product = make('div', 'arch-keyfacts');
  const notice = make('p', 'arch-notice', graph.notice);
  const split = make('div', 'arch-split');
  const figure = make('figure', 'arch-figure');
  const board = make('div', 'arch-board');
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Selectable schematic blocks');
  const wires = svg('svg', {'aria-hidden': 'true', class: 'arch-wires'});
  const defs = svg('defs');
  const marker = svg('marker', {id: 'arch-tip', viewBox: '0 0 8 8', refX: '7', refY: '4', markerWidth: '7', markerHeight: '7', orient: 'auto', markerUnits: 'userSpaceOnUse'});
  marker.append(svg('path', {d: 'M0 0 L8 4 L0 8 Z', fill: '#35605a'}));
  defs.append(marker);
  const strokes = svg('g');
  wires.append(defs, strokes);
  figure.append(board, make('figcaption', '', 'Select a block to inspect it. Arrowheads show direction. Dashed: control or read request. Solid: data or reply.'));
  const inspector = make('section', 'arch-inspect');
  inspector.tabIndex = -1;
  inspector.setAttribute('aria-label', 'Selected logical block');
  inspector.setAttribute('aria-live', 'polite');
  split.append(figure, inspector);
  const example = make('div');
  const evidence = make('section', 'arch-evidence');
  dialog.append(header, nav, crumb, summary, product, notice, split, example, evidence,
    button('Return to teardown', () => dialog.close(), 'arch-return'));
  const tabs = entries.map(v => {
    const tab = button(v.tab, () => render(v), 'arch-tab');
    nav.append(tab);
    return tab;
  });
  let view, selected;
  const cells = new Map();
  const parentOf = v => graph.views.find(parent => parent.zoom?.view === v.id);

  function edgeText(e) {
    return `${nodes.get(e.from).name} → ${nodes.get(e.to).name} (${e.kind}): ${e.description}`;
  }

  function appendExample(parent, v) {
    if (!v.example) return;
    const section = make('section', 'arch-example');
    section.append(make('p', 'eyebrow', 'Illustrative · static example'), make('h3', '', v.example.title), make('p', '', v.example.description));
    const list = make('ol', 'arch-steps');
    for (const id of v.example.steps) {
      const step = make('li', '', edgeText(edges.get(id)));
      step.dataset.edgeId = id;
      list.append(step);
    }
    section.append(list);
    parent.append(section);
  }

  function appendEvidence(parent, v, includeFacts) {
    parent.append(make('h3', '', 'Evidence and scope'));
    if (includeFacts) appendFacts(parent, v.factIds);
    parent.append(make('p', '', 'References for this view; the drawn arrangement and arrows are illustrative.'));
    appendSourceLinks(parent, v.sourceIds);
  }

  function describe(parent, n) {
    parent.append(make('p', '', n.description), make('p', 'provenance', `${n.provenance} · ${n.scope}`));
    appendSourceLinks(parent, n.sourceIds);
  }

  function inspect(id, reveal = false) {
    selected = id;
    const n = nodes.get(id);
    for (const [key, cell] of cells) {
      if (key !== view.zoom?.node) cell.setAttribute('aria-pressed', String(key === id));
      cell.classList.toggle('chosen', key === id);
    }
    for (const path of strokes.children) {
      const e = edges.get(path.dataset.edgeId);
      path.classList.toggle('chosen', e.from === id || e.to === id);
    }
    inspector.replaceChildren(make('p', 'eyebrow', 'Inspect / logical block'), make('h3', '', n.name));
    describe(inspector, n);
    const list = make('ul', 'arch-links');
    for (const key of view.edges) {
      const e = edges.get(key);
      if (e.from === id || e.to === id) list.append(make('li', '', edgeText(e)));
    }
    inspector.append(make('h4', '', 'Connections · illustrative'), list,
      button('Back to diagram', () => cells.get(id).focus(), 'arch-to-diagram'));
    if (reveal && matchMedia('(max-width:767px)').matches) {
      inspector.focus({preventScroll: true});
      inspector.scrollIntoView({block: 'nearest'});
    }
  }

  function drawWires() {
    if (!view || !dialog.open || !board.clientWidth) return;
    const box = board.getBoundingClientRect();
    const rects = new Map([...cells].map(([id, cell]) => [id, cell.getBoundingClientRect()]));
    const links = view.edges.map(id => edges.get(id));
    const paths = links.map(e => {
      const a = rects.get(e.from), b = rects.get(e.to);
      const ax = a.left - box.left + a.width / 2, bx = b.left - box.left + b.width / 2;
      const ay = a.top - box.top + a.height / 2, by = b.top - box.top + b.height / 2;
      const lane = links.some(other => other.from === e.to && other.to === e.from) ? 5 : 0;
      let d;
      if (Math.abs(ay - by) < 1) {
        const sign = Math.sign(bx - ax);
        d = `M${ax + sign * a.width / 2} ${ay + sign * lane} H${bx - sign * (b.width / 2 + 1)}`;
      } else {
        const sign = Math.sign(by - ay);
        const start = ay + sign * a.height / 2, end = by - sign * (b.height / 2 + 1);
        // Give a diagonal branch its own port rather than drawing over the
        // arrowhead of a vertical input (for example scalar and operand paths).
        const branch = Math.abs(ax - bx) > 1 ? Math.sign(bx - ax) * Math.min(16, b.width / 5) : 0;
        d = `M${ax + sign * lane + branch} ${start} V${(start + end) / 2} H${bx + sign * lane - branch} V${end}`;
      }
      const path = svg('path', {d, 'marker-end': 'url(#arch-tip)', 'data-edge-id': e.id});
      path.classList.toggle('dashed', e.kind === 'control' || e.kind === 'request');
      path.classList.toggle('chosen', e.from === selected || e.to === selected);
      return path;
    });
    strokes.replaceChildren(...paths);
  }

  function tileExcerpt() {
    const art = svg('svg', {viewBox: '0 0 124 48', 'aria-hidden': 'true', class: 'arch-array-excerpt'});
    art.append(svg('path', {d: 'M3 12H121 M3 36H121 M26 4V44 M62 4V44 M98 4V44', fill: 'none', stroke: '#697e77'}));
    for (const x of [26, 62, 98]) for (const y of [12, 36]) {
      const sample = x === 62 && y === 12;
      art.append(svg('rect', {x: x - 11, y: y - 8, width: 22, height: 16, rx: 1, fill: sample ? '#276c5e' : '#d4dfda', stroke: sample ? '#194b40' : '#758980'}));
      art.append(svg('path', {d: `M${x - 6} ${y - 3}h12 m-12 5h7`, stroke: sample ? '#fff' : '#84968d'}));
    }
    return art;
  }

  function render(v, focusId) {
    view = v;
    const parent = parentOf(v);
    title.textContent = v.title;
    crumb.hidden = !parent;
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(entries[i] === (parent || v))));
    summary.textContent = v.summary;
    product.replaceChildren();
    appendFacts(product, v.factIds);
    product.hidden = !v.factIds.length;
    cells.clear();
    board.replaceChildren(wires);
    board.style.gridTemplateColumns = `repeat(${v.rows[0].length}, minmax(0, 1fr))`;
    if (v.enclosure) {
      const boundary = make('div', 'arch-boundary');
      boundary.style.gridArea = `${v.enclosure.firstRow} / 1 / ${v.rows.length + 1} / ${v.rows[0].length + 1}`;
      boundary.append(make('span', '', v.enclosure.label));
      board.append(boundary);
    }
    v.rows.forEach((row, y) => row.forEach((id, x) => {
      if (!id) return;
      const n = nodes.get(id), zoom = v.zoom?.node === id;
      const cell = button('', () => zoom ? render(views.get(v.zoom.view)) : inspect(id, true), 'arch-node');
      cell.style.gridArea = `${y + 1} / ${x + 1}`;
      cell.dataset.nodeId = id;
      cell.title = zoom ? 'Open the representative tile schematic' : 'Inspect this function and its connections';
      const glyph = zoom ? tileExcerpt() : make('i', `arch-symbol ${n.kind}`);
      glyph.setAttribute('aria-hidden', 'true');
      cell.append(glyph, make('strong', '', n.name), make('small', '', zoom ? 'Open tile →' : n.scope));
      cells.set(id, cell);
      board.append(cell);
    }));
    example.replaceChildren();
    appendExample(example, v);
    evidence.replaceChildren();
    appendEvidence(evidence, v, false);
    inspect(focusId || v.focus);
    dialog.scrollTop = 0;
    if (dialog.open) {
      drawWires();
      (focusId ? cells.get(focusId) : title).focus({preventScroll: true});
    }
  }
  function backToArray() {
    const parent = parentOf(view);
    render(parent, parent.zoom.node);
  }
  dialog.addEventListener('cancel', event => {
    if (parentOf(view)) { event.preventDefault(); backToArray(); }
  });
  new ResizeObserver(drawWires).observe(board);

  function appendText(parent) {
    const heading = make('h2', '', 'Architecture schematics');
    heading.id = 'text-architecture';
    heading.tabIndex = -1;
    parent.append(heading, make('p', '', graph.notice));
    for (const v of graph.views) {
      const section = make('details', 'arch-text');
      section.id = `text-map-${v.id}`;
      section.append(make('summary', '', v.title), make('p', '', v.summary));
      const list = make('dl');
      for (const id of v.rows.flat().filter(Boolean)) {
        const n = nodes.get(id), detail = make('dd');
        describe(detail, n);
        list.append(make('dt', '', n.name), detail);
      }
      const links = make('ul');
      for (const id of v.edges) links.append(make('li', '', edgeText(edges.get(id))));
      section.append(list, make('h3', '', 'Connections · illustrative'), links);
      if (v.zoom) section.append(button(`Read inside: ${views.get(v.zoom.view).title}`, () => {
        const detail = document.getElementById(`text-map-${v.zoom.view}`);
        detail.open = true;
        detail.querySelector('summary').focus();
      }));
      appendExample(section, v);
      appendEvidence(section, v, true);
      parent.append(section);
    }
  }
  return {
    forPart, appendText,
    open(v) {
      render(v);
      dialog.showModal();
      title.focus({preventScroll: true});
      drawWires();
    },
  };
}
