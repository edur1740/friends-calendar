// How to put the calendar on a phone or computer, shown before anyone makes an account.
const UA = navigator.userAgent, installed = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;
const DEVICE = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1) ? 'ios' : /Android/.test(UA) ? 'android' : 'computer';
const INSIDE = /Instagram|FBAN|FBAV|Snapchat|TikTok|musical_ly|; wv\)/.test(UA); // opened inside another app, which cannot install anything
const PICS = { dots: '<g fill="currentColor" stroke="none"><circle cx="12" cy="4.5" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="19.5" r="2.4"/></g>', share: '<path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/>', add: '<path d="M4 4h16v16H4zM12 8v8M8 12h8"/>', out: '<path d="M11 5H5v14h14v-6M14 4h6v6M20 4l-9 9"/>', win: '<path d="M3 5h18v14H3zM3 10h18"/>', open: '<path d="M4 11 12 4l8 7v9H4z"/>' };
const STEPS = {
  inside: [['dots', 'Tap the **menu** in the corner of this screen.'], ['out', 'Tap **Open in Chrome** or **Open in browser**.']],
  ios: [['share', /CriOS/.test(UA) ? 'Tap **Share**, at the right end of Chrome’s address bar.' : 'Tap **Share**. In Safari it may be under the **•••** button.'], ['add', 'Scroll down and tap **Add to Home Screen**, then **Add**.'], ['open', 'Go to your home screen and open **Calendar**.']],
  android: [['dots', 'Tap the **three dots** at the top right of Chrome.'], ['add', 'Tap **Add to Home screen**, then **Install**.'], ['open', 'Go to your home screen and open **Calendar**.']],
  computer: [['dots', 'Click the **three dots** at the top right of Chrome.'], ['add', 'Click **Cast, save, and share**, then **Install page as app**.'], ['win', 'Click **Install**. Calendar opens in its own window.']],
};
let prompt_ = null;

function showGet() {
  tile();
  const easy = prompt_ && !INSIDE, steps = easy ? [] : STEPS[INSIDE ? 'inside' : DEVICE];
  $('join').hidden = $('app').hidden = true; $('get').hidden = false; scrollTo(0, 0);
  $('getT').textContent = INSIDE ? 'Open this in Chrome' : 'Get Friends Calendar';
  $('getWhy').textContent = INSIDE ? 'You’re inside another app. Open this in Chrome to install it.' : easy ? 'It’s free. One tap puts it on your ' + (DEVICE === 'computer' ? 'computer' : 'home screen') + '.' : 'It’s free and takes about 20 seconds.';
  $('getGo').hidden = !easy;
  $('getSteps').hidden = easy; $('getSteps').replaceChildren(...steps.map(([pic, words]) => {
    const li = el('li'), p = el('p'); li.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + PICS[pic] + '</svg>';
    words.split('**').forEach((w, i) => p.append(i % 2 ? el('strong', w) : w)); li.append(p); return li;
  }));
  // iPhone apps start with a clean slate, so the code from the invite link does not carry over
  $('getCode').hidden = !(DEVICE === 'ios' && code && !INSIDE); $('getCode').querySelector('b').textContent = code;
  $('getSkip').textContent = token ? 'Back to the calendar' : INSIDE ? 'Skip and keep using it here' : 'Skip and use it in the browser';
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt_ = e; if (!$('get').hidden) showGet(); });
addEventListener('appinstalled', () => {
  prompt_ = null; if ($('get').hidden) return;
  $('getT').textContent = 'It’s installed'; $('getWhy').textContent = DEVICE === 'computer' ? 'Open Calendar from its own window.' : 'Open Calendar from your home screen.';
  $('getGo').hidden = $('getSteps').hidden = true; $('getSkip').textContent = 'Keep going in the browser';
});
$('getGo').onclick = async () => { const p = prompt_; if (!p) return; prompt_ = null; p.prompt(); const r = await p.userChoice; if (r.outcome !== 'accepted') showGet(); };
$('getSkip').onclick = () => { set('skip', '1'); $('get').hidden = true; if (token) showApp(); else showJoin('', !get('had')); };
$('getOpen').hidden = installed; $('getOpen').onclick = showGet;
