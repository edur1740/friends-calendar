const URL_ = 'https://kmcfprhaooklpinrkyhk.supabase.co/rest/v1/rpc/';
const KEY = 'sb_publishable_H2zP2ONfwY52utwBIp9Yog_DG2RYoRj'; // meant to be public; the group code is what protects events
const $ = id => document.getElementById(id);
const get = k => { try { return localStorage.getItem('fc-' + k) || ''; } catch { return ''; } };
const set = (k, v) => { try { localStorage.setItem('fc-' + k, v); } catch {} };
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const date = s => new Date(s + 'T00:00');
const longDay = s => date(s).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
const clock = t => new Date('2000-01-01T' + t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const el = (tag, text, props) => Object.assign(document.createElement(tag), { textContent: text ?? '' }, props);
const same = (a, b) => a.toLowerCase() === b.toLowerCase();

let code = get('code'), me = get('name'), events = [], editing = null, sel = iso(new Date()), view = new Date(), seq = 0;
view.setDate(1);

const WORDS = { 'wrong code': 'That group code is not right.', 'bad name': 'Type a name, up to 30 letters.', 'not yours': 'Only the person who added an event can change it.',
  'event gone': 'That event was deleted.', 'calendar full': 'The calendar is full. Delete some old events first.' };
async function rpc(fn, args) {
  let r;
  try {
    r = await fetch(URL_ + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code, ...args }) });
  } catch { throw new Error('No connection. Check your internet and try again.'); }
  const body = await r.text(), data = body ? JSON.parse(body) : null;
  if (!r.ok) throw Object.assign(new Error(WORDS[data?.message] || 'Something went wrong. Try again.'), { why: data?.message });
  return data;
}
async function load(force) {
  const n = ++seq, data = await rpc('fc_load', {});
  if (n !== seq) return;
  $('status').textContent = '';
  const text = JSON.stringify(data);
  if (text !== JSON.stringify(events) || force) { events = data; set('cache', text); draw(); }
}
const refresh = () => load().catch(e => { if (e.why === 'wrong code') showJoin(e.message); else $('status').textContent = e.message + ' Showing the last saved copy.'; });

const MONTHS = ['#9ad7ff', '#ff8fb1', '#7fe0a0', '#c9b6ff', '#ffd23f', '#5fd3c6', '#ff7a66', '#ffb02e', '#b5d24a', '#ff8a3d', '#e0ab86', '#ff5a5f'];
const PEOPLE = ['#ffd23f', '#9ad7ff', '#ff8fb1', '#7fe0a0', '#c9b6ff', '#ff8a3d', '#5fd3c6', '#b5d24a'];
// the same name always gets the same colour
const tint = n => PEOPLE[[...n.toLowerCase()].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7) % PEOPLE.length];

function card(e, showDay) {
  const box = el('article', '', { className: 'ev' }), when = el('div', '', { className: 'when' }), info = el('div');
  const day = date(e.day), start = e.starts ? clock(e.starts) : 'All day';
  when.append(showDay ? day.toLocaleDateString([], { month: 'short', day: 'numeric' }) : start);
  for (const t of showDay ? [day.toLocaleDateString([], { weekday: 'long' }), start] : e.ends ? ['to ' + clock(e.ends)] : []) when.append(el('small', t));
  if (showDay) when.style.setProperty('--m', MONTHS[day.getMonth()]);
  info.append(el('h3', e.title));
  if (e.place) info.append(el('p', e.place));
  if (showDay && e.ends) info.append(el('p', 'Ends ' + clock(e.ends)));
  if (e.notes) info.append(el('p', e.notes));
  const ppl = el('div', '', { className: 'ppl' });
  for (const [a, label] of [['yes', ''], ['maybe', ' (maybe)'], ['no', " (can't)"]])
    for (const p of Object.keys(e.going).filter(p => e.going[p] === a)) {
      const s = el('span'), b = el('b', [...p][0].toUpperCase());
      b.style.setProperty('--c', tint(p)); b.ariaHidden = 'true';
      s.append(b, p + label); ppl.append(s);
    }
  if (ppl.children.length) info.append(ppl);
  const mine = Object.entries(e.going).find(([p]) => same(p, me))?.[1];
  const row = el('div', '', { className: 'rsvp' });
  for (const [a, label] of [['yes', 'Going'], ['maybe', 'Maybe'], ['no', "Can't"]]) {
    const b = el('button', label); b.setAttribute('aria-pressed', mine === a);
    b.onclick = () => act(b, 'fc_rsvp', { p_name: me, p_id: e.id, p_answer: mine === a ? null : a });
    row.append(b);
  }
  box.append(when, info, row);
  if (same(e.by, me)) {
    const own = el('div', '', { className: 'own' }), d = el('button', 'Delete');
    d.onclick = () => { if (d.dataset.sure) act(d, 'fc_delete', { p_name: me, p_id: e.id }); else { d.dataset.sure = 1; d.textContent = 'Tap again to delete'; } };
    own.append(el('button', 'Edit', { onclick: () => open_(e) }), d); box.append(own);
  } else info.append(el('p', 'Added by ' + e.by));
  return box;
}
async function act(btn, fn, args) {
  btn.disabled = true;
  try { await rpc(fn, args); await load(true); } catch (e) { btn.disabled = false; $('status').textContent = e.message; if (e.why === 'event gone') refresh(); }
}
function paint(c) { document.documentElement.style.setProperty('--m', c); document.querySelector('[name=theme-color]').content = c; }
function draw() {
  const today = iso(new Date()), y = view.getFullYear(), m = view.getMonth();
  $('month').textContent = view.toLocaleDateString([], { month: 'long' }); $('year').textContent = y;
  paint(MONTHS[m]);
  const cells = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => el('span', d));
  for (let i = 0; i < view.getDay(); i++) cells.push(el('span'));
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const s = iso(new Date(y, m, d)), n = events.filter(e => e.day === s).length;
    const b = el('button', d, { className: (s === today ? 'today ' : '') + (n ? 'has ' : '') + (s === sel ? 'on' : '') });
    if (n) { const i = el('i'); for (let k = 0; k < Math.min(n, 3); k++) i.append(el('u')); b.append(i); }
    b.setAttribute('aria-label', longDay(s) + (n ? ', ' + n + (n > 1 ? ' events' : ' event') : ''));
    b.onclick = () => { sel = s; draw(); };
    cells.push(b);
  }
  $('grid').replaceChildren(...cells);
  $('dayName').textContent = longDay(sel); showMeme(sel);
  const fill = (id, list, none, showDay) => $(id).replaceChildren(...(list.length ? list.map(e => card(e, showDay)) : [el('p', none)]));
  fill('dayList', events.filter(e => e.day === sel), 'Nothing planned.');
  fill('soon', events.filter(e => e.day >= today && e.day !== sel).slice(0, 10), 'Nothing else coming up.', true);
  $('who').textContent = 'You are ' + me + '.';
}
function open_(e) {
  editing = e?.id ?? null;
  for (const k of ['title', 'starts', 'ends', 'place', 'notes']) $(k).value = e?.[k] ?? '';
  $('dlgT').textContent = e ? 'Edit event' : 'New event'; $('day').value = e?.day ?? sel; $('editErr').textContent = ''; $('dlg').showModal();
}
function showJoin(msg = '') {
  const t = new Date(); paint(MONTHS[t.getMonth()]); $('jNum').textContent = t.getDate(); $('jDay').textContent = t.toLocaleDateString([], { month: 'long' });
  $('app').hidden = true; $('join').hidden = false; $('code').value = code; $('name').value = me; $('joinErr').textContent = msg;
}
function showApp() { $('join').hidden = true; $('app').hidden = false; draw(); }

$('join').onsubmit = async ev => {
  ev.preventDefault();
  code = $('code').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); me = $('name').value.trim().replace(/\s+/g, ' ');
  if (!me) return $('joinErr').textContent = WORDS['bad name'];
  $('joinErr').textContent = 'Opening…';
  try { await load(); set('code', code); set('name', me); showApp(); } catch (e) { $('joinErr').textContent = e.message; }
};
$('edit').onsubmit = async ev => {
  ev.preventDefault();
  const v = id => $(id).value.trim();
  if (!v('title')) return $('editErr').textContent = 'Say what the event is.';
  $('save').disabled = true;
  try {
    await rpc('fc_save', { p_name: me, p_id: editing, p_title: v('title'), p_day: v('day'), p_starts: v('starts') || null, p_ends: v('ends') || null, p_place: v('place'), p_notes: v('notes') });
    sel = v('day'); view = date(sel); view.setDate(1); $('dlg').close(); await refresh();
  } catch (e) { $('editErr').textContent = e.message; }
  $('save').disabled = false;
};
$('cancel').onclick = () => $('dlg').close();
$('add').onclick = () => open_();
$('prev').onclick = () => { view.setMonth(view.getMonth() - 1); draw(); };
$('next').onclick = () => { view.setMonth(view.getMonth() + 1); draw(); };
$('now').onclick = () => { sel = iso(new Date()); view = date(sel); view.setDate(1); draw(); };
$('leave').onclick = () => showJoin();
$('invite').onclick = async () => {
  const link = location.origin + location.pathname + '#' + code;
  try { await navigator.clipboard.writeText(link); $('invite').textContent = 'Copied. Send it to a friend'; } catch { $('invite').textContent = link; }
};
let lastDay = iso(new Date());
document.addEventListener('visibilitychange', () => {
  if (document.hidden || $('app').hidden) return;
  const t = iso(new Date());
  if (t !== lastDay) { lastDay = t; if (!$('dlg').open) $('now').click(); }
  refresh();
});
// skipped while a delete is waiting for its second tap
setInterval(() => { if (!document.hidden && !$('app').hidden && !$('dlg').open && !document.querySelector('[data-sure]')) refresh(); }, 30000);

const invited = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, '');
if (invited) { history.replaceState(null, '', location.pathname); if (invited !== code) { code = invited; showJoin(); } }
if ($('join').hidden) {
  if (code && me) { try { events = JSON.parse(get('cache') || '[]'); } catch {} showApp(); refresh(); } else showJoin();
}
