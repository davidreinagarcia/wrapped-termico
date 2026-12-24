import story from './story.js';
import { field } from './field.js';
import { drawRecap } from './recap.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('stage'), pages = $('pages'), timer = $('timer'), next = $('next'), back = $('back');
const art = field($('field'), calm);
let at = -1, busy = false, token = 0;

document.title = story.title;
if (story.mark) $('mark').style.backgroundImage = `url(${story.mark})`;

// h('p.f', {style}, ...hijos). El texto admite **negrita**; nunca se interpreta HTML.
function h(sel, attrs = {}, ...kids) {
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag);
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, v);
  for (const k of kids.flat()) {
    if (k == null || k === false) continue;
    if (k instanceof Node) el.append(k);
    else String(k).split('**').forEach((s, i) => s && el.append(i % 2 ? Object.assign(document.createElement('b'), { textContent: s }) : s));
  }
  return el;
}
const i = n => `--i:${n}`;
const body = (t, d) => t && h('p.f', { style: d ? `--d:${d}ms` : null }, t);
const img = (src, alt, sel = 'img', style) => src && h(sel, { src, alt: alt || '', draggable: 'false', style });
const fmt = (n, d = 0) => n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });

// Cada plantilla devuelve [elemento, ms hasta que aparece "siguiente"].
const T = {
  teaser: s => [h('section.page', {}, h('h1.r', {}, s.title), body(s.body)), 2600],
  stat: s => [h('section.page', {}, h('h2.light.r', {}, s.title), body(s.body)), 3400],
  count(s) {
    const d = s.decimals || 0, final = fmt(s.value, d), num = h('div.num', { 'aria-label': final });
    const el = h('section.page', {}, s.label && h('div.label.r', {}, s.label), num, s.unit && h('div.unit.r', { style: i(1) }, s.unit), body(s.body, 1700));
    num.style.setProperty('--fs', Math.min(210, 560 / final.length));
    const t0 = performance.now() + 250, my = token;
    const tick = t => {
      if (my !== token && !num.isConnected) return;
      const x = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / 1950)), e = x * x * (3 - 2 * x);
      num.textContent = x === 1 ? final : fmt(s.value * e, d);
      if (x < 1) requestAnimationFrame(tick);
    };
    tick(performance.now());
    return [el, 3400];
  },
  list: s => [h('section.page.list', {}, h('h2.r', {}, s.title), h('ol', {}, s.rows.map((r, n) =>
    h('li.row.r', { style: i(n + 1) }, h('span', {}, String(n + 1)), img(r.image, ''), h('div', {}, h('b', {}, r.name), r.note && h('small', {}, r.note)))))), 4200],
  bars(s) {
    const max = Math.max(...s.rows.map(r => r.value));
    return [h('section.page.bars', {}, h('h2.r', {}, s.title), h('ul', {}, s.rows.map((r, n) => h('li', {},
      h('div', {}, h('span', {}, r.name), h('span', {}, r.text || fmt(r.value))), h('i', { style: `--w:${r.value / max * 100}%;${i(n)}` })))), body(s.body, 1400)), 4200];
  },
  media: s => [h('section.page.media', {}, img(s.image, s.alt, 'img.pop'), h('h2.r', { style: i(2) }, s.title), body(s.body)), 3600],
  full: s => [h('section.page.full', {}, img(s.image, s.alt), h('h2.r', { style: i(2) }, s.title), body(s.body)), 3600],
  card(s) {
    const c = h('button.card', { 'aria-label': `${s.name}. Girar`, 'aria-pressed': 'false' },
      h('span.face', {}, img(s.image, s.alt), s.rank && h('em', {}, String(s.rank)), h('strong', {}, s.name), h('dl', {}, (s.stats || []).map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))),
      h('span.face.back', { 'aria-hidden': 'true' }, h('p', {}, s.back)));
    c.onclick = () => {
      const on = c.classList.toggle('on');
      c.setAttribute('aria-pressed', on);
      c.children[0].setAttribute('aria-hidden', on);
      c.children[1].setAttribute('aria-hidden', !on);
    };
    return [h('section.page', {}, s.title && h('h2.r', {}, s.title), h(s.rank === 1 ? 'div.cardwrap.first' : 'div.cardwrap.pop', { style: i(1) }, c), body(s.hint || 'Tócalo para girarlo')), 3600];
  },
  heat(s) {
    const ramp = [null, 0, 2, 4, 7].map(n => n == null ? '#2b2b2b' : key(s).ramp[n + (n < 2 ? 1 : 0)]);
    const cells = s.rows.flatMap((r, y) => [...r].map((c, x) => c === '-' ? h('i.no') : h(y === s.mark[0] && x === s.mark[1] ? 'i.rec' : 'i', { style: `background:${ramp[c]};--d:${300 + x * 90 + y * 25}ms` })));
    return [h('section.page.heat', {}, h('h2.light.r', {}, s.title), h('div.grid', { role: 'img', 'aria-label': 'Calendario de horas de estudio por día' },
      h('div.days', {}, [...'LMXJVSD'].map(d => h('span', {}, d))), h('div.cells', {}, cells), h('div.months', {}, ['octubre', 'noviembre', 'diciembre'].map(m => h('span', {}, m)))), body(s.body, 1700)), 4200];
  },
  weeks(s) {
    const cols = Object.values(s.legend), max = Math.max(...s.data.map(w => w.reduce((a, b) => a + b)));
    return [h('section.page.weeks', {}, h('h2.light.r', {}, s.title), h('div.plot', { role: 'img', 'aria-label': s.alt || 'Horas de estudio por semana' },
      s.data.map((w, x) => h('div.col', { style: i(x) }, x === s.peak[0] && h('em.f', {}, s.peak[1]), h('div.stack', {}, w.map((v, n) => v ? h('i', { style: `height:${v / max * 100}%;background:${cols[n]}` }) : null)), h('span', {}, s.labels[x])))),
      h('ul.legend.f', {}, Object.entries(s.legend).map(([k, c]) => h('li', { style: `--c:${c}` }, k)))), 4200];
  },
  pack(s) {
    const b = h('button.pack', { 'aria-label': 'Abrir el sobre' }, h('span.strip'), h('span.bodyp', {}, s.title.map(t => h('b', {}, t)), s.foot && h('small', {}, s.foot)));
    b.onclick = () => { if (b.classList.contains('rip')) return; b.classList.add('rip'); setTimeout(() => go(at + 1), calm ? 50 : 850); };
    return [h('section.page', {}, h('div.pop', {}, b), body(s.hint)), 2400];
  },
  letter: s => [h('section.page.letter', {}, s.lines.map((l, n) => h('p.r', { style: i(n * 5) }, l)), h('div.sig.r', { style: i(s.lines.length * 5) }, s.sign)), 1500 + s.lines.length * 500],
  recap(s) {
    const cv = h('canvas', { role: 'img', 'aria-label': s.alt || 'Tarjeta resumen' });
    drawRecap(cv, s, key(s)).catch(console.error);
    const b = h('button.pill.f', {}, s.button || 'Guardar imagen');
    b.onclick = () => cv.toBlob(async blob => {
      const file = new File([blob], 'wrapped.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
      const a = h('a', { href: URL.createObjectURL(blob), download: 'wrapped.png' }); a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
    return [h('section.page.recap', {}, h('div.pop', {}, cv), b), 1800];
  },
};
const key = s => story.themes[s.theme];

function go(n) {
  if (busy || n < 0 || n >= story.pages.length || n === at) return;
  const rev = n < at, old = pages.lastElementChild, s = story.pages[n], my = ++token;
  busy = true; at = n;
  stage.style.setProperty('--key', key(s).key);
  art.set(s.art || 'arcs', key(s).ramp, s.type === 'full' ? 0 : s.dim ?? 1);
  const [el, ms] = T[s.type](s);
  el.classList.add('in'); el.classList.toggle('rev', rev);
  if (old) { old.classList.remove('in'); old.classList.add('out'); old.classList.toggle('rev', rev); old.inert = true; }
  pages.append(el);
  setTimeout(() => { old?.remove(); busy = false; }, calm ? 20 : 390);
  back.hidden = n === 0;
  next.classList.remove('on');
  timer.className = ''; void timer.offsetWidth;
  timer.style.setProperty('--t', (s.ms || ms) + 'ms'); timer.classList.add('run');
  setTimeout(() => { if (my !== token) return; timer.className = 'off'; if (n < story.pages.length - 1) next.classList.add('on'); }, calm ? 50 : s.ms || ms);
  for (const p of story.pages.slice(n + 1, n + 3)) if (p.image) new Image().src = p.image;
  history.replaceState(null, '', '#' + (n + 1));
}

next.onclick = () => go(at + 1);
back.onclick = () => go(at - 1);
addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) go(at + 1);
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) go(at - 1);
  else if (e.key === ' ' && !e.target.closest('button')) go(at + 1);
});
let down = null, wheel = 0;
stage.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY, e.target.closest('button')] : null; });
stage.addEventListener('pointercancel', () => { down = null; });
stage.addEventListener('pointerup', e => {
  if (!down) return;
  const [x, y, btn] = down, dy = e.clientY - y, dx = e.clientX - x; down = null;
  if (Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx)) return go(at + (dy < 0 ? 1 : -1));
  if (btn || Math.hypot(dx, dy) > 12) return;
  const r = stage.getBoundingClientRect();
  go(at + ((e.clientX - r.left) / r.width < .3 ? -1 : 1));
});
addEventListener('wheel', e => { const t = Date.now(); if (Math.abs(e.deltaY) < 12 || t - wheel < 700) return; wheel = t; go(at + Math.sign(e.deltaY)); }, { passive: true });

if (story.audio) {
  const a = new Audio(story.audio), b = $('sound'); a.loop = true; a.volume = .6; b.hidden = false;
  const show = on => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Silenciar música' : 'Activar música'); };
  b.onclick = () => a.paused ? a.play().then(() => show(true), () => {}) : (a.pause(), show(false));
}
document.fonts.ready.then(() => go(Math.min(story.pages.length, Math.max(1, parseInt(location.hash.slice(1)) || 1)) - 1));
