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
