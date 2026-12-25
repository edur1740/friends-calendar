// Accounts: password, sign out, and the owner's controls. Passwords are checked by the database; this phone only keeps a sign-in token.
const ownErr = t => { $('ownErr').textContent = t; if (t) $('ownErr').scrollIntoView({ block: 'nearest' }); };
const oops = e => { if (['signed out', 'blocked'].includes(e.why)) kicked(e); else ownErr(e.message); };

function openAccount() {
  ownErr(''); for (const i of $('own').querySelectorAll('input')) i.value = '';
  $('ownT').textContent = me; $('passUser').value = me;
  $('claim').hidden = boss || !claim; $('ownTools').hidden = !boss;
  if (!$('own').open) $('own').showModal();
  if (boss) people();
}
// second tap within 4 seconds does it
function twice(label, again, fn) {
  const b = el('button', label); let t;
  b.onclick = async () => {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = again; t = setTimeout(() => { delete b.dataset.sure; b.textContent = label; }, 4000); return; }
    clearTimeout(t); delete b.dataset.sure; b.textContent = label; b.disabled = true; ownErr('');
    try { await fn(); } catch (e) { oops(e); }
    b.disabled = false;
  };
  return b;
}
async function people() {
  try {
    const rows = (await rpc('fc_people', {})).map(p => {
      const row = el('div', '', { className: 'person' + (p.blocked ? ' out' : '') }), acts = el('div', '', { className: 'acts' }), note = el('p', '', { className: 'temp', hidden: true });
      const flip = async () => { await rpc('fc_block', { p_who: p.name, p_on: !p.blocked }); await people(); };
      if (p.blocked) acts.append(el('button', 'Let back in', { onclick: () => flip().catch(oops) }));
      else acts.append(twice('Reset password', 'Tap again to reset', async () => {
        const t = await rpc('fc_reset', { p_who: p.name });
        note.replaceChildren('Send ' + p.name + ' this password: ', el('b', t), '. They can change it under Account.'); note.hidden = false;
      }), twice('Remove', 'Tap again to remove', flip));
      row.append(face(p.name), el('span', p.name + (p.blocked ? ' (removed)' : '')), acts, note); return row;
    });
    $('people').replaceChildren(...(rows.length ? rows : [el('p', 'Your friends show up here once they make accounts.')]));
  } catch (e) { oops(e); }
}
function form(id, fn) {
  $(id).onsubmit = async ev => {
    ev.preventDefault(); const b = $(id).querySelector('.big'), label = b.dataset.label ||= b.textContent; b.disabled = true; ownErr('');
    try { const done = await fn(); if (done) { b.textContent = done; setTimeout(() => { b.textContent = label; }, 3000); } } catch (e) { oops(e); }
    b.disabled = false;
  };
}
form('claim', async () => { await rpc('fc_claim', { p_setup: $('setup').value }); await load(true); chatStart(); openAccount(); });
form('newCode', async () => { code = await rpc('fc_set_code', { p_new: $('codeTo').value }); set('code', code); $('codeTo').value = ''; chatStart(); return 'The code is now ' + code; });
form('newPass', async () => { await rpc('fc_password', { p_old: $('passOld').value, p_new: $('passNew').value }); $('passOld').value = $('passNew').value = ''; return 'Password changed'; });
$('ownOut').onclick = () => { rpc('fc_signout', {}).catch(() => {}); kicked(new Error('You are signed out.')); };
$('ownOpen').onclick = openAccount;
$('ownClose').onclick = () => $('own').close();
