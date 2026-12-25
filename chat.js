// Group chat: text plus any file, behind the same group code as the calendar.
const STORE = URL_.replace('rest/v1/rpc/', 'storage/v1/object/'), MAX = 50 * 1024 * 1024;
let msgs = new Map(), rev = 0, chatCode = null, newest = 0, seen = 0, picked = [], polling = false, sending = false;

const time = d => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const fileUrl = (m, save) => STORE + 'public/fc-files/' + m.file + (save ? '?download=' + encodeURIComponent(m.name || 'file') : '');
const atEnd = () => { const b = $('msgs'); return b.scrollHeight - b.scrollTop - b.clientHeight < 80; };
const toEnd = () => { $('msgs').scrollTop = $('msgs').scrollHeight; };

// stay on the newest message while photos and videos load in, unless the reader scrolled up
let stuck = true;
$('msgs').addEventListener('scroll', () => { stuck = atEnd(); });
new ResizeObserver(() => { if (stuck) toEnd(); }).observe($('msgList'));

function chatStart() {
  if (chatCode !== code) {
    msgs = new Map(); rev = newest = 0; chatCode = code; seen = Number(get('seen-' + code)) || 0;
    $('msgList').replaceChildren(el('p', 'No messages yet. Say something, or send a photo, video or file.', { id: 'noMsgs' })); showUnread();
  }
  chatPoll();
}
async function chatPoll() {
  if (polling || !chatCode || document.hidden) return;
  polling = true;
  const c = chatCode, first = !rev;
  try {
    const d = await rpc('fc_chat', { p_after: rev });
    if (c === chatCode) {
      const stick = first || atEnd();
      rev = d.rev; for (const m of d.list) put(m);
      if (d.list.length) { tidy(); if (stick) toEnd(); }
      if (first && !get('seen-' + c)) markSeen(); // someone new does not start with old messages as unread
      if ($('chat').open) markSeen(); else showUnread();
      if ($('sayErr').dataset.poll) sayErr('');
    }
  } catch (e) { if ($('chat').open) sayErr(e.message, true); }
  polling = false;
}
function sayErr(t, poll) { $('sayErr').textContent = t; if (poll) $('sayErr').dataset.poll = 1; else delete $('sayErr').dataset.poll; }
function markSeen() { seen = newest; set('seen-' + chatCode, String(seen)); showUnread(); }
function showUnread() {
  const n = [...msgs.values()].filter(x => x.m.id > seen && !same(x.m.by, me)).length;
  $('unread').hidden = !n; $('unread').textContent = n > 99 ? '99+' : n;
  $('chatOpen').setAttribute('aria-label', 'Chat' + (n ? ', ' + n + ' new' : ''));
}
function put(m) {
  newest = Math.max(newest, m.id);
  if (m.gone) { msgs.get(m.id)?.node.remove(); msgs.delete(m.id); return; }
  if (msgs.has(m.id)) return;
  const at = new Date(m.at), key = iso(at), node = bubble(m, at);
  let day = document.querySelector('#msgList section[data-day="' + key + '"]');
  if (!day) { day = el('section'); day.dataset.day = key; day.append(el('h3', key === iso(new Date()) ? 'Today' : longDay(key))); $('msgList').append(day); }
  day.append(node); msgs.set(m.id, { m, node, at });
}
// one name per run of messages from the same person
function tidy() {
  for (const day of document.querySelectorAll('#msgList section')) {
    let last = null;
    for (const node of day.querySelectorAll('.msg')) {
      const x = msgs.get(Number(node.dataset.id));
      node.classList.toggle('cont', !!last && same(last.m.by, x.m.by) && x.at - last.at < 300000); last = x;
    }
    if (!last) day.remove();
  }
  $('noMsgs').hidden = msgs.size > 0;
}
function bubble(m, at) {
  const mine = same(m.by, me), box = el('article', '', { className: 'msg' + (mine ? ' mine' : '') }), head = el('header'), dot = el('b', [...m.by][0].toUpperCase());
  box.dataset.id = m.id;
  dot.style.setProperty('--c', tint(m.by)); dot.ariaHidden = 'true';
  head.append(dot, el('strong', mine ? 'You' : m.by), el('time', time(at))); box.append(head);
  if (m.file) box.append(media(m));
  if (m.text) {
    const p = el('p');
    for (const part of m.text.split(/(https?:\/\/[^\s<>"]+)/)) p.append(/^https?:\/\//.test(part) ? el('a', part, { href: part, target: '_blank', rel: 'noopener noreferrer' }) : part);
    box.append(p);
  }
  if (mine) {
    if (m.file) box.classList.add('hasFile');
    const d = el('button', 'Delete', { className: 'del' });
    d.onclick = async () => {
      if (!d.dataset.sure) { d.dataset.sure = 1; d.textContent = 'Tap again to delete'; setTimeout(() => { delete d.dataset.sure; d.textContent = 'Delete'; }, 4000); return; }
      d.disabled = true;
      try {
        await rpc('fc_unsay', { p_name: me, p_id: m.id });
        put({ id: m.id, gone: true }); tidy();
        if (m.file) fetch(STORE + 'fc-files/' + m.file, { method: 'DELETE', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } }).catch(() => {});
      } catch (e) { d.disabled = false; sayErr(e.message); }
    };
    box.append(d); box.tabIndex = 0;
    const show = () => { const on = box.classList.contains('show'); document.querySelector('.msg.show')?.classList.remove('show'); if (!on) box.classList.add('show'); };
    box.onclick = e => { if (!e.target.closest('a,button,video,audio')) show(); };
    box.onkeydown = e => { if (e.key === 'Enter' && e.target === box) show(); };
  }
  return box;
}
function media(m) {
  const kind = (m.type || '').split('/')[0], link = () => el('a', m.name || 'File', { className: 'file', href: fileUrl(m, true) });
  const swap = n => { n.onerror = () => n.replaceWith(link()); return n; }; // formats this phone cannot show become a download
  if (kind === 'image') {
    const a = el('a', '', { href: fileUrl(m), target: '_blank', rel: 'noopener' }), i = el('img', '', { src: fileUrl(m), alt: m.name || 'Photo' });
    i.onerror = () => a.replaceWith(link()); a.append(i); return a;
  }
  if (kind === 'video') return swap(el('video', '', { src: fileUrl(m) + '#t=0.1', controls: true, playsInline: true, preload: 'metadata' }));
  if (kind === 'audio') return swap(el('audio', '', { src: fileUrl(m), controls: true, preload: 'none' }));
  return link();
}

function pick(list) {
  sayErr('');
  for (const f of list) {
    if (f.size > MAX) sayErr(f.name + ' is over 50 MB, so it is too big to send.');
    else if (!f.size) sayErr(f.name + ' is empty.');
    else if (picked.length >= 10) sayErr('You can send 10 files at a time.');
    else picked.push(f);
  }
  showPicked();
}
function showPicked() {
  $('picked').replaceChildren(...picked.map(f => {
    const b = el('button', 'Remove', { type: 'button', disabled: sending }), d = el('div'); b.setAttribute('aria-label', 'Remove ' + f.name);
    b.onclick = () => { picked = picked.filter(x => x !== f); showPicked(); };
    d.append(el('span', f.name), b); return d;
  }));
}
// big photos are shrunk so they load fast and do not eat the free storage
async function shrink(f) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) || f.size < 700000) return f;
  try {
    const img = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 2048 / Math.max(img.width, img.height)), c = el('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); img.close();
    const out = await new Promise(r => c.toBlob(r, 'image/jpeg', .85));
    return out && out.size < f.size ? new File([out], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : f;
  } catch { return f; }
}
const upload = (path, f, type, tick) => new Promise((ok, no) => {
  const x = new XMLHttpRequest(); x.open('POST', STORE + 'fc-files/' + path);
  for (const [k, v] of [['apikey', KEY], ['Authorization', 'Bearer ' + KEY], ['Content-Type', type], ['cache-control', 'max-age=3600']]) x.setRequestHeader(k, v);
  x.upload.onprogress = e => tick(Math.floor(e.loaded / e.total * 100));
  x.onload = () => x.status < 300 ? ok() : no(new Error(f.name + ' could not be sent. Try again.'));
  x.onerror = () => no(new Error('No connection. Check your internet and try again.'));
  x.send(f);
});
$('say').onsubmit = async ev => {
  ev.preventDefault();
  const box = $('text'), text = box.value.trim();
  if (sending || (!text && !picked.length)) return;
  sending = true; $('send').disabled = $('files').disabled = true; sayErr(''); showPicked();
  let words = text, sent = false;
  const wordsGone = () => { words = ''; if (box.value.trim() === text) { box.value = ''; grow(); } };
  try {
    if (!picked.length) { await rpc('fc_say', { p_name: me, p_text: words }); wordsGone(); }
    while (picked.length) {
      const f = await shrink(picked[0]), type = f.type || 'application/octet-stream';
      $('send').textContent = '0%';
      const path = await rpc('fc_ticket', { p_name: me });
      await upload(path, f, type, n => { $('send').textContent = n + '%'; });
      await rpc('fc_say', { p_name: me, p_text: words, p_file: path, p_file_name: f.name.slice(0, 200), p_file_type: type.slice(0, 100) });
      wordsGone(); picked.shift(); showPicked();
    }
    sent = true;
  } catch (e) { sayErr(e.message); }
  sending = false; $('send').disabled = $('files').disabled = false; $('send').textContent = 'Send'; showPicked();
  await chatPoll(); if (sent) toEnd();
};
const grow = () => { const t = $('text'); t.style.height = ''; t.style.height = Math.min(t.scrollHeight, 140) + 'px'; };
$('text').oninput = grow;
$('text').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('say').requestSubmit(); } };
$('text').onpaste = e => { if (e.clipboardData.files.length) { e.preventDefault(); pick(e.clipboardData.files); } };
$('send').onpointerdown = e => e.preventDefault(); // keeps the phone keyboard up between messages
$('files').onchange = () => { pick([...$('files').files]); $('files').value = ''; };
$('chat').ondragover = e => e.preventDefault();
$('chat').ondrop = e => { e.preventDefault(); pick(e.dataTransfer.files); };

$('chatOpen').onclick = () => { $('chat').showModal(); fit(); toEnd(); markSeen(); chatPoll(); };
$('chatClose').onclick = () => $('chat').close();
// iPhones slide the page under the keyboard instead of resizing it
const vv = window.visualViewport;
function fit() { if (!vv || !$('chat').open) return; const stick = atEnd(); $('chat').style.height = vv.height + 'px'; $('chat').style.top = vv.offsetTop + 'px'; if (stick) toEnd(); }
vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit);
let beat = 0;
setInterval(() => { if (!$('app').hidden && ($('chat').open || ++beat % 7 === 0)) chatPoll(); }, 4000);

const invited = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, '');
if (invited) { history.replaceState(null, '', location.pathname); if (invited !== code) { code = invited; showJoin(); } }
if ($('join').hidden) {
  if (code && me) { try { events = JSON.parse(get('cache') || '[]'); } catch {} showApp(); refresh(); } else showJoin();
}
