// Accounts: password, sign out, and the owner's controls. Passwords are checked by the database; this phone only keeps a sign-in token.
const ownErr = t => { $('ownErr').textContent = t; if (t) $('ownErr').scrollIntoView({ block: 'nearest' }); };
const oops = e => { if (['signed out', 'blocked'].includes(e.why)) kicked(e); else ownErr(e.message); };

function openAccount() {
  ownErr(''); for (const i of $('own').querySelectorAll('input')) i.value = '';
  $('ownT').textContent = me; $('passUser').value = me;
  $('codeNow').textContent = code; $('ownInvite').textContent = 'Copy invite link';
  $('claim').hidden = boss || !claim; $('ownTools').hidden = !boss;
  if (!$('own').open) $('own').showModal();
  if (boss) people();
}
// swaps a person's buttons for a plain question with a way out
function ask(acts, question, yes, fn) {
  const old = [...acts.childNodes], back = () => { acts.classList.remove('asking'); acts.replaceChildren(...old); };
  const go = el('button', yes, { className: 'go' });
  go.onclick = async () => { go.disabled = true; ownErr(''); try { await fn(); } catch (e) { oops(e); } back(); };
  acts.classList.add('asking'); acts.replaceChildren(el('p', question), go, el('button', 'Cancel', { onclick: back })); go.focus();
}
async function people() {
  try {
    const rows = (await rpc('fc_people', {})).map(p => {
      const row = el('div', '', { className: 'person' + (p.blocked ? ' out' : '') }), acts = el('div', '', { className: 'acts' }), note = el('p', '', { className: 'temp', hidden: true });
      const flip = async () => { await rpc('fc_block', { p_who: p.name, p_on: !p.blocked }); await people(); };
      if (p.blocked) acts.append(el('button', 'Let back in', { onclick: () => flip().catch(oops) }));
      else acts.append(
        el('button', 'Reset password', { onclick: () => ask(acts, 'Reset the password for ' + p.name + '? They get signed out, and you get a new password to send them.', 'Reset', async () => {
          const t = await rpc('fc_reset', { p_who: p.name });
          note.replaceChildren('Send ' + p.name + ' this password: ', el('b', t), '. They can change it under Account.'); note.hidden = false;
        }) }),
        el('button', 'Remove', { onclick: () => ask(acts, 'Remove ' + p.name + '? They get signed out and can’t get back in until you let them.', 'Remove', flip) }));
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
form('newCode', async () => { code = await rpc('fc_set_code', { p_new: $('codeTo').value }); set('code', code); $('codeTo').value = ''; $('codeNow').textContent = code; $('ownInvite').textContent = 'Copy invite link'; chatStart(); return 'The code is now ' + code; });
form('newPass', async () => { await rpc('fc_password', { p_old: $('passOld').value, p_new: $('passNew').value }); $('passOld').value = $('passNew').value = ''; return 'Password changed'; });
$('ownOut').onclick = () => { rpc('fc_signout', {}).catch(() => {}); kicked(new Error('You are signed out.')); };
$('ownOpen').onclick = openAccount;
$('ownClose').onclick = () => $('own').close();
