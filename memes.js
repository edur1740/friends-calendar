// One meme per month: [top line, punchline, drawing]. Change the words here.
const K = '#17120f', HEAD = '<path d="M28 66C28 30 44 18 62 18s34 12 34 48c0 26-12 40-34 40S28 92 28 66Z" fill="#fff" stroke="#17120f" stroke-width="5"/>';
const line = (d, c = K, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, c, s = 4) => `<path d="${d}" fill="${c}" stroke="#17120f" stroke-width="${s}" stroke-linejoin="round"/>`;
const dot = (x, y, r = 4, c = K) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const FLAT = line('M40 56h15M69 56h15') + dot(50, 62) + dot(76, 62), SHUT = line('M41 62h13M70 62h13'), WIDE = dot(48, 58, 9) + dot(76, 58, 9) + dot(50, 55, 3, '#fff') + dot(78, 55, 3, '#fff');
const MEMES = [
  ['The gym on January 2nd', 'Every machine is taken. See you alone in February.',
    HEAD + fill('M29 44c4-6 62-6 66 0v10c-10-4-56-4-66 0Z', '#ff5a5f') + dot(48, 66) + dot(76, 66) + line('M52 84h20') + line('M16 110h92', K, 6) + fill('M8 94h12v32H8ZM104 94h12v32h-12Z', '#5b7cfa')],
  ['"Any plans for Valentine\'s?"', 'Yeah. Leg day.',
    HEAD + FLAT + line('M50 84h22') + fill('M84 122c-22-14-22-30-10-32 6-1 9 3 10 7 1-4 4-8 10-7 12 2 12 18-10 32Z', '#ff3b4e')],
  ['Lost one hour of sleep', 'Will be bringing it up until June.',
    HEAD + SHUT + line('M42 71c4 4 9 4 12 0M70 71c4 4 9 4 12 0', K, 3) + line('M54 90c5-5 11-5 16 0') + '<circle cx="98" cy="100" r="19" fill="#ffd23f" stroke="#17120f" stroke-width="5"/>' + line('M98 89v11l8 5', K, 4)],
  ['Checked the weather app', 'Rain all day. Wore a hoodie. Learned nothing.',
    HEAD + FLAT + line('M52 88c5-5 13-5 18 0') + fill('M30 32c-14 0-16-18-2-19 2-13 22-15 28-5 8-7 24-3 24 8 14 0 14 16 2 16Z', '#8796ad') + line('M18 44l-5 14M108 42l-5 14M16 82l-5 14M114 80l-5 14', '#2458e6', 6)],
  ['Body: still has finals', 'Brain: left for summer two weeks ago.',
    HEAD + fill('M30 46c6-30 58-30 64 0-10 7-54 7-64 0Z', K) + WIDE + line('M54 88h14') + fill('M86 20c-8-2-8-14 2-14 4-7 18-5 18 4 9 3 6 15-3 14-4 6-15 4-17-4Z', '#ff8fb1') + line('M80 30l-6 6', K, 4)],
  ['Day 1 of summer: huge plans', 'Day 3: looking at the ceiling. It\'s a good ceiling.',
    '<g transform="rotate(-90 62 66)">' + HEAD + WIDE + line('M54 88h14') + '</g>' + fill('M4 96h116v24H4Z', '#5b7cfa')],
  ['"Watch this"', 'Everyone takes nine steps back.',
    HEAD + WIDE + line('M46 84c6 10 26 10 32 0Z') + line('M36 26l-9-14M50 19l-4-15M66 18l2-15M80 21l8-14M90 31l12-9', K, 6) + line('M100 104l10-22', K, 5) + line('M111 66v-9M120 72l6-6M122 82h7M101 70l-6-6', '#ffe04a', 6)],
  ['"Summer just started"', 'It is August 29th.',
    '<circle cx="100" cy="24" r="17" fill="#fff36b" stroke="#17120f" stroke-width="4"/>' + HEAD + fill('M36 50h23v14H40ZM65 50h23l-4 14H65Z', K) + line('M58 54h8') + line('M50 88c8-6 16-6 24 0') + fill('M32 78c-8 10-8 16 0 16s8-6 0-16Z', '#6cc7ff', 3)],
  ['"This year I\'m getting organized"', 'One planner. Used once. September 4th.',
    HEAD + FLAT + line('M50 82c8 6 16 6 24 0') + fill('M66 86h46v36H66Z', '#5b7cfa') + line('M75 98h28M75 109h12', '#fff', 5) + line('M74 82v9M89 82v9M104 82v9')],
  ['Costume budget: $0', 'I\'m a ghost. Yes, this is my bed sheet.',
    fill('M20 118C20 40 34 14 62 14s42 26 42 104l-14-9-14 9-14-9-14 9-14-9Z', '#fff', 5) + fill('M42 52c0-9 14-9 14 0s-14 11-14 0ZM68 52c0-9 14-9 14 0s-14 11-14 0Z', K) + line('M30 88h12M36 82v12M82 90h12M88 84v12', '#5b7cfa', 4)],
  ['Went back for thirds', 'I live on this couch now.',
    fill('M2 74c0-16 22-16 22 0v24h78V74c0-16 20-16 20 0v46H2Z', '#5b7cfa') + HEAD + SHUT + line('M50 82c8 8 16 8 24 0') + fill('M4 98h118v24H4Z', '#5b7cfa') + fill('M84 84c-4-16 18-28 28-16s-2 32-18 26l-8 9-8-8Z', '#b5562c')],
  ['"I don\'t want anything this year"', 'Has a list. It has 14 things on it.',
    HEAD + fill('M26 44C30 10 74-6 106 30L95 44Z', '#1f8f4d') + dot(108, 34, 9, '#fff') + `<circle cx="108" cy="34" r="9" fill="none" stroke="#17120f" stroke-width="4"/>` + fill('M22 40h78v13H22Z', '#fff') + dot(48, 66) + dot(80, 66) + line('M44 58h9M75 60l10-5') + line('M54 84c8 4 14 2 18-3') + fill('M84 78h30v44H84Z', '#fff') + line('M91 88h16M91 97h16M91 106h16M91 115h9', K, 3)]
];

// Public domain paintings from Wikimedia Commons: file, what part to show, credit, then jokes as [first line, punchline].
// A punchline ending in ":" goes above the picture. If a picture can't load, a drawing is shown instead.
const ART = [
  ["Portrait de l'artiste sous les traits d'un moqueur - Musée du Louvre Peintures RF 2261.jpg", '50% 25%', 'Joseph Ducreux, 1790s', [
    ['Behold', 'The one who said "leaving now" from the shower.'], ['Thou hast seen my message', 'Thou hast not replied.'], ['"I\'ll pay you back Friday"', 'Pray tell, which Friday?'],
    ['Good sir', 'Thou still hast my charger.'], ['Verily', 'It was thine idea.'], ['I regret to inform thee', 'That was the last slice.'], ['Pray, spot me', 'I have loaded too much weight.']]],
  ['Van Gogh - Starry Night - Google Art Project.jpg', '50% 40%', 'Van Gogh, 1889', [
    ['Took my glasses off for one second', 'The parking lot:'], ['Stood up too fast', 'What I saw:'], ['"I\'ll go to bed early tonight"', 'It is 2:47 AM.'],
    ['My phone camera, zoomed in on the moon:', 'Masterpiece.'], ['Last set of leg day', 'My vision:'], ['Brain, at bedtime:', '"Remember that thing you said in 6th grade?"'], ['Tried to nap for 20 minutes', 'Woke up. It\'s dark. What year is it?']]],
  ['Pieter Bruegel the Elder - Hunters in the Snow (Winter) - Google Art Project.jpg', '0% 60%', 'Bruegel, 1565', [
    ['"It\'s a five minute walk"', 'Minute forty:'], ['Went to get snacks', 'The store was closed.'], ['Couldn\'t find parking close by', 'So anyway, we live here now.'],
    ['The walk back to the car', 'After losing by thirty.'], ['Nobody checked the hours', 'Nobody is talking about it.'], ['"I know a shortcut"', 'He did not know a shortcut.'], ['Group trip, day one:', 'Everyone is already tired of everyone.']]],
  ['1665 Girl with a Pearl Earring.jpg', '50% 35%', 'Vermeer, 1665', [
    ['Heard my name from the other room', 'I did nothing. Probably.'], ['Someone opened a bag of chips', 'Hello.'], ['"We need to talk"', '"...about dinner." Never do that again.'],
    ['When the teacher says', '"I\'ll just pick someone."'], ['Somebody said "free food"', 'Where.'], ['Waved back', 'They were waving at someone behind me.'], ['The waiter is coming with food', 'It is not ours.']]],
  ['John Henry Fuseli - The Nightmare.JPG', '50% 60%', 'Henry Fuseli, 1781', [
    ['Finally comfortable', 'Now I have to pee.'], ['Ate a whole pizza at 11 PM', 'My dreams:'], ['Alarm in six hours', 'Alarm in five hours. Alarm in four hours.'],
    ['The homework I forgot about', 'Visiting me at 3 AM:'], ['Two scoops of pre-workout at 8 PM', 'Bold choice.'], ['Day after leg day', 'Getting out of bed:'], ['The dog, at 5 AM', 'Would like breakfast.']]],
  ['Washington Crossing the Delaware by Emanuel Leutze, MMA-NYC, 1851.jpg', '45% 60%', 'Emanuel Leutze, 1851', [
    ['Seven people, one car', '"We\'ll fit."'], ['There is always one guy', 'Standing up instead of rowing.'], ['The group chat finally', 'Left the house.'],
    ['"Who\'s driving?"', 'Nobody. Nobody is driving.'], ['Heading out for food at midnight', 'Like it\'s a military operation.'], ['Me, leading everyone', 'To the wrong restaurant.'], ['Shotgun was called', 'Shotgun was not respected.']]],
  ['Tsunami by hokusai 19th century.jpg', '30% 50%', 'Hokusai, 1830s', [
    ['Set the cup down "carefully"', 'The cup:'], ['Everything due this week', 'Me, in the small boat:'], ['Turned the shower handle one millimeter', 'The temperature:'],
    ['Muted the group chat for an hour', '214 new messages.'], ['Sat in the front row', '"You might get a little wet."'], ['Opened a soda that rolled around the car', 'Regret.'], ['The dishes', '"I\'ll let them soak."']]],
  ['Goya-Capricho-43.jpg', '50% 75%', 'Goya, 1799', [
    ['Studied for eleven minutes', 'Time for a break.'], ['First period', 'Physically present.'], ['"I work better under pressure"', 'The pressure:'],
    ['Opened the essay', 'Wrote my name. Good start.'], ['Every tab I have open', 'Coming to get me:'], ['Fell asleep on the keyboard', 'Submitted "ggggggggggg".'], ['The project had a month deadline', 'We are on hour one. It is due tomorrow.']]],
  ['Caspar David Friedrich - Wanderer above the sea of fog.jpg', '50% 45%', 'Caspar David Friedrich, 1818', [
    ['Went upstairs to get something', 'What was it.'], ['Cleaned one shelf', 'Me, admiring it:'], ['Got to the top of the parking garage', 'We parked on level one.'],
    ['Finished one push-up', 'I have changed as a person.'], ['Did my laundry', 'Did not fold my laundry.'], ['Standing outside the group photo', '"No, just take it without me."'], ['Drank water once today', 'Peak health.']]],
  ['Pieter Brueghel the Elder - The Dutch Proverbs - Google Art Project.jpg', '40% 60%', 'Bruegel, 1559', [
    ['"What does everyone want to eat?"', 'The next forty minutes:'], ['The substitute left for one minute', 'The classroom:'], ['The gym at 5 PM', 'Nobody is using that bench correctly.'],
    ['"Small get-together"', 'The small get-together:'], ['Everybody, assemble the tent', 'It went like this:'], ['Asked for one opinion', 'Received nineteen.'], ['Nobody read the instructions', 'You can tell.']]],
  ['Edvard Munch, 1893, The Scream, oil, tempera and pastel on cardboard, 91 x 73 cm, National Gallery of Norway.jpg', '50% 60%', 'Edvard Munch, 1893', [
    ['Liked a post', 'From four years ago.'], ['Reached into my pocket', 'No phone.'], ['"There was a quiz today?"', 'There was a quiz today.'],
    ['Hit send', 'Wrong chat.'], ['Front camera opened by accident', 'Me:'], ['"Let\'s go around and introduce ourselves"', 'No thank you.'], ['Stepped in something wet', 'In socks.']]],
  ['Turner-The Burning of the Houses of Lords and Commons.jpg', '50% 45%', 'J. M. W. Turner, 1835', [
    ['Left the kitchen for "one second"', 'The toast:'], ['"I can grill"', 'He could not grill.'], ['Microwaved it for ten minutes', 'The box said one.'],
    ['Ordered it "extra spicy"', 'My mouth:'], ['Fixed one bug', 'The rest of the code:'], ['My phone, charging, at 100%', 'Under the pillow:'], ['Said it was the best movie ever', 'The group chat:']]],
  ['Pieter Bruegel the Elder- The Harvesters - Google Art Project.jpg', '65% 90%', 'Bruegel, 1565', [
    ['One person is helping you move', 'The rest of us:'], ['"Five minute break"', 'Forty minutes ago.'], ['After the buffet', 'Do not speak to me.'],
    ['Rest day', 'I take it very seriously.'], ['Nap time was wasted on us', 'We had it all in kindergarten.'], ['Did one chore', 'I\'ve earned this.'], ['"What did you do today?"', 'This.']]],
  ['Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg', '50% 18%', 'Leonardo da Vinci, 1500s', [
    ['I know who ate your leftovers', 'I will not be sharing that.'], ['He\'s telling the story wrong', 'I\'m letting him.'], ['"Do you like the haircut?"', 'Sure.'],
    ['Didn\'t hear what they said', 'Third time. Just smile.'], ['Yearbook photo', 'They said "one more" and I was done.'], ['Lost the argument', 'Will win it in the shower tonight.'], ['When you\'re early for once', 'And everyone else is late.']]],
  ['"The School of Athens" by Raffaello Sanzio da Urbino.jpg', '50% 60%', 'Raphael, 1511', [
    ['Everyone at the whiteboard', 'Nobody has a marker that works.'], ['Guy lying on the stairs', 'Is the only one I relate to.'], ['"Is a hot dog a sandwich?"', 'Hour three:'],
    ['Lunch table', 'Solving absolutely nothing.'], ['"Can everyone see my screen?"', 'No.'], ['Deciding whose house', 'Requires a full committee.'], ['Trying to split the bill', 'There are fourteen of us. Someone had water.']]],
  ['Vincent van Gogh - Head of a skeleton with a burning cigarette - Google Art Project.jpg', '50% 25%', 'Van Gogh, 1886', [
    ['Still waiting', 'He said "on my way" at 6.'], ['On hold with customer service', '"Your call is important to us."'], ['Me, waiting for the bench', 'He has "two more sets."'],
    ['Loading... 99%', 'Been here a while.'], ['"The food will be 15 minutes"', 'That was in 1886.'], ['Skipped breakfast once', 'How I look:'], ['Been cutting for four days', 'Am I shredded yet.']]],
  ['Pieter Bruegel d. Ä. 037.jpg', '50% 70%', 'Bruegel, 1567', [
    ['All you can eat', 'We took that personally.'], ['"Dessert?"', 'Give me a minute.'], ['Bulking season', 'It has been eleven months.'],
    ['Movie night', 'Fell asleep during the trailers.'], ['Pants: unbuttoned', 'Regrets: none.'], ['Cheat day', 'Day six of cheat day.'], ['"We should go do something"', 'We won\'t.']]],
  ['Gustave Courbet - Le Désespéré (1843).jpg', '50% 40%', 'Gustave Courbet, 1840s', [
    ['It\'s 11:58', 'It\'s due at 11:59. The Wi-Fi is out.'], ['Checked my bank account', 'After "just a few snacks."'], ['Alarm was set', 'For PM.'],
    ['"Did you save the file?"', 'I did not save the file.'], ['Cut my own hair', 'It was going so well.'], ['The test had a back side', 'There was a back side?'], ['Phone at 1%', 'Charger is in the other room.']]]
];
// Special days: month-day, painting number (counting from 0), first line, punchline.
const HOLIDAYS = {
  '1-1': [16, 'New year, new me', 'Starting tomorrow.'], '1-2': [2, 'Walking home from the gym on January 2nd', 'Every machine was taken.'],
  '2-14': [0, '"Got a date for Valentine\'s?"', 'Verily. With the squat rack.'], '4-1': [13, 'I did something to your shoes', 'Happy April 1st.'],
  '7-4': [11, '"Relax, I\'ve done fireworks before"', 'Four minutes later:'], '10-31': [15, '"So what are you supposed to be?"', 'Tired.'],
  '12-24': [17, 'It\'s December 24th', 'I have bought zero gifts.'], '12-25': [16, '"I only had one plate"', 'It was a serving plate.'], '12-31': [1, '"Staying up till midnight is easy"', 'Asleep by 10:15.']
};
function memeFor(day) {
  const [y, m, d] = day.split('-').map(Number), special = HOLIDAYS[m + '-' + d];
  if (special) { const [file, spot, credit] = ART[special[0]]; return [special[1], special[2], file, spot, credit]; }
  const n = Math.round(Date.UTC(y, m - 1, d) / 864e5), [file, spot, credit, jokes] = ART[(n * 7) % ART.length];
  return [...jokes[Math.floor(n / ART.length) % jokes.length], file, spot, credit];
}
function showMeme(day) {
  const $ = id => document.getElementById(id), img = $('memePic'), m = day.slice(5, 7) - 1;
  if (img.dataset.day === day) return;
  img.dataset.day = day;
  const [top, end, file, spot, credit] = memeFor(day);
  const put = (a, b, painted) => { $('memeTop').textContent = a; $('memeEnd').textContent = b; img.hidden = $('memeBy').hidden = !painted; $('memeArt').toggleAttribute('hidden', painted); $('meme').classList.toggle('lead', b.endsWith(':')); };
  put(top, end, true);
  $('memeArt').innerHTML = MEMES[m][2];
  img.onerror = () => { if (img.dataset.day === day) put(MEMES[m][0], MEMES[m][1], false); };
  img.style.objectPosition = spot; img.alt = 'Old painting: ' + credit;
  img.src = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file) + '?width=960';
  $('memeBy').textContent = credit; $('memeBy').href = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replace(/ /g, '_'));
}
