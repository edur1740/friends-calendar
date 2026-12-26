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

let code = get('code'), me = get('name'), token = get('token'), boss = false, claim = false, events = [], editing = null, sel = iso(new Date()), view = new Date(), seq = 0;
view.setDate(1);

const WORDS = { 'wrong code': 'That group code is not right.', 'bad name': 'Type a name, up to 30 letters.', 'not yours': 'Only the person who added an event can change it.',
  'event gone': 'That event was deleted.', 'calendar full': 'The calendar is full. Delete some old events first.',
  'not your message': 'Only the person who sent a message can delete it.', 'bad message': 'That message could not be sent.', 'slow down': 'Too many messages at once. Wait a few seconds.',
  'blocked': 'The owner removed your account from this calendar.', 'signed out': 'You are signed out. Sign in again.', 'not owner': 'Only the owner can do that.',
  'bad code': 'Use 4 to 24 letters and numbers.', 'code taken': 'Another group already uses that code. Pick a different one.', 'no such person': 'That account is gone.',
  'wrong password': 'That name and password do not match.', 'wrong old': 'That is not your password now.', 'short password': 'Use at least 8 characters.', 'name taken': 'Someone already has that name. Pick another, or sign in if it is you.',
  'wrong setup': 'That owner code is not right, or it was already used.', 'too many tries': 'Too many wrong tries. Wait 10 minutes and try again.', 'group full': 'This group has no room for more accounts.',
  'files full': 'The chat is out of file space. Delete some old photos or videos first.' };
// signing in and up work without a token; everything else needs one
const rpc = (fn, args) => call(fn, { p_token: token, ...args });
async function call(fn, args) {
  let r;
  try {
    r = await fetch(URL_ + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  } catch { throw new Error('No connection. Check your internet and try again.'); }
  const body = await r.text(), data = body ? JSON.parse(body) : null;
  if (!r.ok) throw Object.assign(new Error(WORDS[data?.message] || 'Something went wrong. Try again.'), { why: data?.message });
  if (data?.error) throw Object.assign(new Error(WORDS[data.error] || 'Something went wrong. Try again.'), { why: data.error });
  return data;
}
async function load(force) {
  const n = ++seq, data = await rpc('fc_load', {});
  if (n !== seq) return;
  $('status').textContent = '';
  const who = data.me, was = me + boss + claim; me = who.name; boss = who.owner; claim = who.claim; code = who.code; members = data.people || []; set('people', JSON.stringify(members)); set('name', me); set('code', code);
  const text = JSON.stringify(data.events);
  if (text !== JSON.stringify(events) || was !== me + boss + claim || roster.key !== members.join('\n') || force) { events = data.events; set('cache', text); draw(); }
}
const refresh = () => load().catch(e => { if (['signed out', 'blocked'].includes(e.why)) kicked(e); else $('status').textContent = e.message + ' Showing the last saved copy.'; });

// four colours a month: the top, the chat, the buttons, the account page
const MONTHS = [
  ['#9ad7ff', '#ffd23f', '#ff8fb1', '#c9b6ff'], ['#ff8fb1', '#9ad7ff', '#ffd23f', '#b5d24a'], ['#7fe0a0', '#ffd23f', '#ff9a56', '#c9b6ff'],
  ['#c9b6ff', '#7fe0a0', '#ffd23f', '#ff9a56'], ['#ffd23f', '#ff8fb1', '#7fe0a0', '#9ad7ff'], ['#5fd3c6', '#ffd23f', '#ff8a76', '#c9b6ff'],
  ['#ff7a66', '#9ad7ff', '#ffd23f', '#7fe0a0'], ['#ffb02e', '#5fd3c6', '#ff8fb1', '#c9b6ff'], ['#b5d24a', '#c9b6ff', '#ff9a56', '#9ad7ff'],
  ['#ff8a3d', '#c9b6ff', '#b5d24a', '#ffd23f'], ['#e0ab86', '#5fd3c6', '#ffd23f', '#ff9a56'], ['#ff5a5f', '#5aa9ff', '#ffd23f', '#7fe0a0']];
const PEOPLE = ['#ffd23f', '#9ad7ff', '#ff8fb1', '#7fe0a0', '#c9b6ff', '#ff8a3d', '#45c9ba', '#b5d24a', '#7f9dff', '#ef7fe6', '#e0ab86', '#d3dae2'];
// Everyone gets their own colour, handed out in the order accounts were made, so it never changes and every phone agrees.
let colours = new Map(), members = [];
const tint = n => colours.get(n.toLowerCase()) || PEOPLE[0];
function roster() {
  const names = new Set([me, ...events.flatMap(e => [e.by, ...Object.keys(e.going)]), ...[...msgs.values()].map(x => x.m.by)].map(n => n.toLowerCase()));
  const key = members.join('\n'); if (key === roster.key && [...names].every(n => colours.has(n))) return;
  roster.key = key; const used = new Set(); colours = new Map();
  members.forEach((n, i) => { colours.set(n.toLowerCase(), PEOPLE[i % PEOPLE.length]); used.add(i % PEOPLE.length); });
  // names without an account yet
  for (const n of [...names].filter(n => !colours.has(n)).sort()) {
    let k = [...n].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7) % PEOPLE.length;
    if (used.size < PEOPLE.length) while (used.has(k)) k = (k + 1) % PEOPLE.length;
    used.add(k); colours.set(n, PEOPLE[k]);
  }
  for (const x of document.querySelectorAll('[data-who]')) x.style.setProperty('--c', tint(x.dataset.who));
}

const face = (n, tag = 'b') => { const b = el(tag, [...n][0].toUpperCase(), { className: 'face' }); b.dataset.who = n; b.style.setProperty('--c', tint(n)); b.ariaHidden = 'true'; return b; };
const said = (e, a) => Object.keys(e.going).filter(p => e.going[p] === a);
const myAnswer = e => Object.entries(e.going).find(([p]) => same(p, me))?.[1];

function card(e) {
  const box = el('article', '', { className: 'ev' }); box.dataset.who = e.by; box.style.setProperty('--c', tint(e.by));
  box.append(el('p', e.starts ? clock(e.starts) + (e.ends ? ' to ' + clock(e.ends) : '') : 'All day', { className: 'when' }), el('h3', e.title));
  if (e.place) box.append(el('p', e.place, { className: 'place' }));
  if (e.notes) box.append(el('p', e.notes));
  const ppl = el('div', '', { className: 'ppl' });
  for (const [a, label] of [['yes', 'Going'], ['maybe', 'Maybe'], ['no', "Can't"]]) {
    const who = said(e, a); if (!who.length) continue;
    const row = el('div', '', { className: a }), f = el('span', '', { className: 'faces' });
    f.append(...who.slice(0, 6).map(p => face(p))); row.append(f, el('span', label + ': ' + who.join(', '))); ppl.append(row);
  }
  box.append(ppl);
  const mine = myAnswer(e), row = el('div', '', { className: 'rsvp' });
  for (const [a, label] of [['yes', 'Going'], ['maybe', 'Maybe'], ['no', "Can't"]]) {
    const b = el('button', label); b.setAttribute('aria-pressed', mine === a);
    b.onclick = () => act(b, 'fc_rsvp', { p_id: e.id, p_answer: mine === a ? null : a });
    row.append(b);
  }
  box.append(row);
  if (e.by && (boss || same(e.by, me))) {
    if (!same(e.by, me)) box.append(el('p', 'Added by ' + e.by, { className: 'by' }));
    const own = el('div', '', { className: 'own' }), d = el('button', 'Delete');
    d.onclick = () => { if (d.dataset.sure) act(d, 'fc_delete', { p_id: e.id }); else { d.dataset.sure = 1; d.textContent = 'Tap again to delete'; } };
    own.append(el('button', 'Edit', { onclick: () => open_(e) }), d); box.append(own);
  } else box.append(el('p', 'Added by ' + e.by, { className: 'by' }));
  return box;
}
// a line under "Coming up": tap it to open that day
const goTo = day => { sel = day; view = date(day); view.setDate(1); draw(); $('dayName').scrollIntoView({ block: 'center' }); };
function holidayRow(e) {
  const b = el('button', '', { className: 'soon' }), d = date(e.day), tile = el('span', '', { className: 'tile party' }), info = el('span', '', { className: 'info' });
  tile.append(el('small', d.toLocaleDateString([], { month: 'short' })), el('b', d.getDate()));
  info.append(el('strong', e.holiday.map(h => h.name).join(', ')), el('small', d.toLocaleDateString([], { weekday: 'long' })));
  b.append(tile, info, el('span', e.holiday[0].icon, { className: 'icon', ariaHidden: 'true' })); b.onclick = () => goTo(e.day); return b;
}
function soonRow(e) {
  const b = el('button', '', { className: 'soon' }), d = date(e.day), tile = el('span', '', { className: 'tile' }), info = el('span', '', { className: 'info' }), f = el('span', '', { className: 'faces' });
  tile.dataset.who = e.by; tile.style.setProperty('--c', tint(e.by));
  tile.append(el('small', d.toLocaleDateString([], { month: 'short' })), el('b', d.getDate()));
  info.append(el('strong', e.title), el('small', d.toLocaleDateString([], { weekday: 'long' }) + (e.starts ? ', ' + clock(e.starts) : '')));
  const yes = said(e, 'yes'); f.append(...yes.slice(0, 3).map(p => face(p))); if (yes.length > 3) f.append(el('b', '+' + (yes.length - 3), { className: 'face more' }));
  if (!myAnswer(e)) info.append(el('em', 'Are you going?'));
  b.append(tile, info, f);
  b.onclick = () => goTo(e.day);
  return b;
}
async function act(btn, fn, args) {
  btn.disabled = true;
  try { await rpc(fn, args); await load(true); } catch (e) { btn.disabled = false; $('status').textContent = e.message; if (e.why === 'event gone') refresh(); }
}
function paint(c) { ['--m', '--m2', '--m3', '--m4'].forEach((k, i) => document.documentElement.style.setProperty(k, c[i])); document.querySelector('[name=theme-color]').content = c[0]; }
function draw() {
  roster();
  const today = iso(new Date()), y = view.getFullYear(), m = view.getMonth();
  $('month').textContent = view.toLocaleDateString([], { month: 'long' }); $('year').textContent = y;
  paint(MONTHS[m]);
  const cells = ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => el('span', d));
  for (let i = 0; i < view.getDay(); i++) cells.push(el('span'));
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const s = iso(new Date(y, m, d)), on = events.filter(e => e.day === s), n = on.length;
    const b = el('button', d, { className: (s === today ? 'today ' : s < today ? 'past ' : '') + (n ? 'has ' : '') + (s === sel ? 'on' : '') });
    if (n) { const i = el('i'); const who = [...new Set(on.flatMap(e => said(e, 'yes')))].slice(0, 4);
      i.append(...(who.length ? who : ['']).map(p => { const u = el('u'); if (p) u.style.background = tint(p); return u; })); b.append(i);
      // an event day wears the colour of whoever added it, or a stripe each if several people did
      const by = [...new Set(on.map(e => tint(e.by)))].slice(0, 3); b.style.setProperty('--day', `linear-gradient(100deg, ${by.map((c, k) => `${c} ${k * 100 / by.length}% ${(k + 1) * 100 / by.length}%`).join(', ')})`); }
    const hol = holidays(s); if (hol.length) { b.append(el('em', hol[0].icon, { ariaHidden: 'true' })); b.classList.add('hol'); }
    b.setAttribute('aria-label', longDay(s) + hol.map(h => ', ' + h.name).join('') + (n ? ', ' + n + (n > 1 ? ' events' : ' event') : ''));
    b.onclick = () => { sel = s; draw(); if (n) reveal(); };
    cells.push(b);
  }
  $('grid').replaceChildren(...cells);
  $('dayName').textContent = longDay(sel);
  $('dayHol').replaceChildren(...holidays(sel).map(h => { const p = el('p'); p.append(el('span', h.icon, { ariaHidden: 'true' }), h.name); return p; }));
  const fill = (id, list, none, make) => $(id).replaceChildren(...(list.length ? list.map(make) : [el('p', none, { className: 'none' })]));
  fill('dayList', events.filter(e => e.day === sel), 'Nothing planned yet.', card);
  const soon = events.filter(e => e.day >= today && e.day !== sel).slice(0, 10), hol = nextHoliday(today, sel);
  if (hol) soon.push({ day: hol[0], holiday: hol[1] });
  fill('soon', soon.sort((a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : 0), 'Nothing else coming up.', e => e.holiday ? holidayRow(e) : soonRow(e));
  $('who').textContent = 'You are ' + me + (boss ? ', the owner.' : '.'); $('ownOpen').textContent = boss ? 'Account and owner controls' : 'Account';
}
// scroll just enough that the first event (or at least its answer buttons) clears the bar at the bottom
function reveal() {
  const ev = document.querySelector('#dayList .ev'), r = ev.offsetHeight < innerHeight * .55 ? ev : ev.querySelector('.rsvp'), gap = r.getBoundingClientRect().bottom + 36 - $('bar').getBoundingClientRect().top, box = matchMedia('(min-width:1000px)').matches ? document.querySelector('main') : window;
  if (gap > 0) box.scrollBy({ top: gap, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
function open_(e) {
  editing = e?.id ?? null;
  for (const k of ['title', 'starts', 'ends', 'place', 'notes']) $(k).value = e?.[k] ?? '';
  $('dlgT').textContent = e ? 'Edit event' : 'New event'; $('day').value = e?.day ?? sel; $('editErr').textContent = ''; $('dlg').showModal();
}
let making = false;
function joinMode(up) {
  making = up; $('codeBox').hidden = !up; $('code').required = up; $('jPassword').value = ''; $('jPassword').removeAttribute('aria-invalid');
  $('tabUp').setAttribute('aria-pressed', up); $('tabIn').setAttribute('aria-pressed', !up);
  $('jPass').textContent = up ? 'Password (8 or more characters)' : 'Password';
  $('jPassword').autocomplete = up ? 'new-password' : 'current-password'; $('jPassword').minLength = up ? 8 : 0;
  $('joinGo').textContent = up ? 'Make account' : 'Sign in';
  $('joinTip').textContent = up ? 'Your friends will see your name. Use a password you do not use anywhere else.' : 'Forgot your password? Ask the owner to reset it.';
}
// today's date on the tilted sheet
function tile() {
  const t = new Date(); paint(MONTHS[t.getMonth()]);
  for (const x of document.querySelectorAll('.tNum')) x.textContent = t.getDate();
  for (const x of document.querySelectorAll('.tDay')) x.textContent = t.toLocaleDateString([], { month: 'long' });
}
function showJoin(msg = '', up = !get('had')) {
  tile();
  $('app').hidden = true; $('join').hidden = false; $('code').value = code; $('name').value = me; joinMode(up); $('joinErr').textContent = msg;
}
// signed out, or the owner removed this account
function kicked(e) {
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  token = ''; set('token', ''); events = []; set('cache', '[]'); showJoin(e.message);
}
function showApp() { $('join').hidden = true; $('app').hidden = false; scrollTo(0, 0); draw(); chatStart(); }

$('tabUp').onclick = () => { $('joinErr').textContent = ''; joinMode(true); };
$('tabIn').onclick = () => { $('joinErr').textContent = ''; joinMode(false); };
$('join').onsubmit = async ev => {
  ev.preventDefault();
  const n = $('name').value.trim().replace(/\s+/g, ' '), pw = $('jPassword').value;
  if (!n) return $('joinErr').textContent = WORDS['bad name'];
  $('joinErr').textContent = ''; $('jPassword').removeAttribute('aria-invalid'); $('joinGo').disabled = true;
  try {
    const r = await (making ? call('fc_signup', { p_code: $('code').value, p_name: n, p_password: pw }) : call('fc_signin', { p_name: n, p_password: pw }));
    token = r.token; set('token', token); set('had', '1'); $('jPassword').value = ''; await load(true); showApp();
  } catch (e) { $('joinErr').textContent = e.message; if (e.why === 'wrong password' || e.why === 'short password') { $('jPassword').setAttribute('aria-invalid', 'true'); $('jPassword').focus(); } }
  $('joinGo').disabled = false;
};
$('edit').onsubmit = async ev => {
  ev.preventDefault();
  const v = id => $(id).value.trim();
  if (!v('title')) return $('editErr').textContent = 'Say what the event is.';
  $('save').disabled = true;
  try {
    await rpc('fc_save', { p_id: editing, p_title: v('title'), p_day: v('day'), p_starts: v('starts') || null, p_ends: v('ends') || null, p_place: v('place'), p_notes: v('notes') });
    sel = v('day'); view = date(sel); view.setDate(1); $('dlg').close(); await refresh();
  } catch (e) { $('editErr').textContent = e.message; }
  $('save').disabled = false;
};
$('cancel').onclick = () => $('dlg').close();
$('add').onclick = () => open_();
// moving to another month picks a day in it: today if it is this month, otherwise the 1st
function turn(by) { view.setMonth(view.getMonth() + by); const t = iso(new Date()), first = iso(view); sel = t.slice(0, 7) === first.slice(0, 7) ? t : first; draw(); }
$('prev').onclick = () => turn(-1);
$('next').onclick = () => turn(1);
$('now').onclick = () => { sel = iso(new Date()); view = date(sel); view.setDate(1); draw(); };
const invite = async ev => {
  const b = ev.currentTarget;
  const link = location.origin + location.pathname + '#' + code;
  try { await navigator.clipboard.writeText(link); b.textContent = 'Copied. Send it to a friend'; } catch { b.textContent = link; }
};
$('invite').onclick = $('ownInvite').onclick = invite;
let lastDay = iso(new Date());
document.addEventListener('visibilitychange', () => {
  if (document.hidden || $('app').hidden) return;
  const t = iso(new Date());
  if (t !== lastDay) { lastDay = t; if (!$('dlg').open) $('now').click(); }
  refresh(); chatPoll();
});
// skipped while a delete is waiting for its second tap
setInterval(() => { if (!document.hidden && !$('app').hidden && !$('dlg').open && !$('chat').open && !$('own').open && !document.querySelector('[data-sure]')) refresh(); }, 30000);
