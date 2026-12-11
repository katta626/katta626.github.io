// Hand-drawn flowcharts on a whiteboard panel.
// Each <figure class="wb" data-flow="name"> is filled from the spec of that name in flows.js.
// The layout is recomputed from the panel width: a snake of rows on wide screens, one column on phones.
import rough from 'roughjs';
import { FLOWS } from './flows.js';

const NS = 'http://www.w3.org/2000/svg';
const FONT = 20;          // label size in px
const LINE = 23;          // label line height
const PADX = 14, PADY = 12;
const GAPX = 54;
const gapY = (cols) => (cols === 1 ? 30 : 46);
const GPAD = 12;          // padding inside a group bracket
const GGAP = 12;          // gap between boxes inside a group
const MAXW = 230, MINW = 170;

const INK = {
  data: '#1f4fb4',    // blue marker: data and instruments
  step: '#26262a',    // black marker: processing steps
  check: '#c26a00',   // orange marker: checks and loops
  result: '#c22f2f',  // red marker: results
};

const measure = document.createElement('canvas').getContext('2d');
const setFont = () => { measure.font = `500 ${FONT}px Caveat, 'Comic Sans MS', cursive`; };

function wrap(text, width) {
  setFont();
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (line && measure.measureText(test).width > width) { out.push(line); line = word; }
      else line = test;
    }
    out.push(line);
  }
  return out;
}

const el = (name, attrs = {}) => {
  const n = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  return n;
};

// Measure every item for a given box width.
function measureItems(spec, bw) {
  return spec.steps.map((s) => {
    if (s.group) {
      const inner = bw - 2 * GPAD;
      const boxes = s.group.map((g) => {
        const lines = wrap(g.t, inner - 2 * PADX);
        return { ...g, lines, w: inner, h: lines.length * LINE + 2 * PADY };
      });
      const h = boxes.reduce((a, b) => a + b.h, 0) + GGAP * (boxes.length - 1) + 2 * GPAD + (s.label ? LINE : 0);
      return { group: true, label: s.label, boxes, w: bw, h };
    }
    const lines = wrap(s.t, bw - 2 * PADX);
    return { ...s, lines, w: bw, h: lines.length * LINE + 2 * PADY };
  });
}

function layout(spec, width) {
  let cols = Math.max(1, Math.min(spec.steps.length, Math.floor((width + GAPX) / (MINW + GAPX))));
  cols = Math.min(cols, spec.maxCols || 4);
  const bw = Math.min(MAXW, (width - GAPX * (cols - 1)) / cols);
  const items = measureItems(spec, bw);
  const rows = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
  const gridW = cols * bw + (cols - 1) * GAPX;
  const x0 = (width - gridW) / 2;
  let y = 8;
  rows.forEach((row, r) => {
    const rh = Math.max(...row.map((it) => it.h));
    row.forEach((it, c) => {
      const col = r % 2 === 0 ? c : cols - 1 - c;
      it.x = x0 + col * (bw + GAPX);
      it.y = y + (rh - it.h) / 2;
      it.row = r;
    });
    y += rh + gapY(cols);
  });
  return { items, cols, height: y - gapY(cols) + 10 };
}

function drawLabel(g, lines, cx, top, color) {
  const t = el('text', { x: cx, y: top, 'text-anchor': 'middle', fill: color, class: 'wb-label' });
  lines.forEach((line, i) => {
    const span = el('tspan', { x: cx, dy: i === 0 ? FONT * 0.82 : LINE });
    span.textContent = line;
    t.appendChild(span);
  });
  g.appendChild(t);
}

function drawBox(rc, g, b, x, y, seed) {
  const color = INK[b.k || 'step'];
  const filled = b.k === 'data' || b.k === 'result';
  g.appendChild(rc.rectangle(x, y, b.w, b.h, {
    stroke: color, strokeWidth: b.k === 'result' ? 2.4 : 1.8, roughness: 1.3, bowing: 1.2, seed,
    fill: filled ? color : undefined, fillStyle: 'hachure', fillWeight: 0.7, hachureGap: 9,
    hachureAngle: -41 + (seed % 9), fillOpacity: 0.12,
  }));
  // keep the hachure light so the marker text stays readable
  g.lastChild.querySelectorAll('path').forEach((p, i) => { if (filled && i === 0) p.setAttribute('stroke-opacity', '0.22'); });
  drawLabel(g, b.lines, x + b.w / 2, y + PADY, color);
}

function arrow(rc, g, a, b, seed) {
  const [x1, y1] = a, [x2, y2] = b;
  g.appendChild(rc.line(x1, y1, x2, y2, { stroke: INK.step, strokeWidth: 1.6, roughness: 1.1, bowing: 1.5, seed }));
  const ang = Math.atan2(y2 - y1, x2 - x1), L = 11, spread = 0.45;
  for (const s of [-1, 1]) {
    g.appendChild(rc.line(x2, y2, x2 - L * Math.cos(ang + s * spread), y2 - L * Math.sin(ang + s * spread),
      { stroke: INK.step, strokeWidth: 1.6, roughness: 0.6, seed: seed + s + 3 }));
  }
}

// Points where an arrow leaves item a and enters item b.
function joints(a, b) {
  if (a.row !== b.row) return [[a.x + a.w / 2, a.y + a.h + 4], [b.x + b.w / 2, b.y - 5]];
  if (b.x > a.x) return [[a.x + a.w + 4, a.y + a.h / 2], [b.x - 5, b.y + b.h / 2]];
  return [[a.x - 4, a.y + a.h / 2], [b.x + b.w + 5, b.y + b.h / 2]];
}

function render(fig, spec) {
  const host = fig.querySelector('.wb-board');
  const width = Math.round(host.clientWidth);
  if (!width || width === fig._w) return;
  fig._w = width;
  const { items, height } = layout(spec, width);

  const svg = el('svg', { width, height, viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-labelledby': fig._titleId });
  const rc = rough.svg(svg);
  let seed = 7;

  items.forEach((it, i) => {
    const g = el('g', { class: 'wb-node', style: `--i:${i}` });
    if (it.group) {
      g.appendChild(rc.rectangle(it.x, it.y, it.w, it.h, {
        stroke: '#7a7a80', strokeWidth: 1.2, roughness: 1.6, strokeLineDash: [7, 6], seed: seed++,
      }));
      let y = it.y + GPAD;
      if (it.label) {
        const t = el('text', { x: it.x + it.w / 2, y: y + FONT * 0.8, 'text-anchor': 'middle', class: 'wb-label wb-small', fill: '#6b6b70' });
        t.textContent = it.label;
        g.appendChild(t);
        y += LINE;
      }
      it.boxes.forEach((b) => { drawBox(rc, g, b, it.x + GPAD, y, seed++); y += b.h + GGAP; });
    } else {
      drawBox(rc, g, it, it.x, it.y, seed++);
    }
    svg.appendChild(g);
    if (i > 0) {
      const a = el('g', { class: 'wb-node', style: `--i:${i - 0.5}` });
      const [p, q] = joints(items[i - 1], it);
      arrow(rc, a, p, q, seed++);
      svg.insertBefore(a, g);
    }
  });

  host.replaceChildren(svg);
}

function build(fig) {
  const spec = FLOWS[fig.dataset.flow];
  if (!spec) return;
  const id = `wb-${fig.dataset.flow}`;
  fig._titleId = `${id}-t`;
  fig.innerHTML = '';
  const head = document.createElement('figcaption');
  head.className = 'wb-title';
  head.id = fig._titleId;
  head.textContent = spec.title;
  const board = document.createElement('div');
  board.className = 'wb-board';
  // the same steps as a list, for screen readers and if scripts fail to draw
  const list = document.createElement('ol');
  list.className = 'sr-only';
  spec.steps.forEach((s) => {
    const li = document.createElement('li');
    li.textContent = s.group ? `${s.label ? `${s.label}: ` : ''}${s.group.map((g) => g.t.replace(/\n/g, ' ')).join('; ')}` : s.t.replace(/\n/g, ' ');
    list.appendChild(li);
  });
  fig.append(head, board, list);
  if (spec.note) {
    const note = document.createElement('p');
    note.className = 'wb-note';
    note.textContent = spec.note;
    fig.appendChild(note);
  }
  render(fig, spec);
  let t;
  new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => render(fig, spec), 120); }).observe(board);
}

const figs = [...document.querySelectorAll('[data-flow]')];
// Draw once the handwriting font is ready, so labels wrap at their real width.
Promise.race([document.fonts.load(`500 ${FONT}px Caveat`), new Promise((r) => setTimeout(r, 1500))])
  .finally(() => figs.forEach(build));

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('drawn'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -12% 0px' });
figs.forEach((f) => io.observe(f));
