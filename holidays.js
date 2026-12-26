// Holidays, worked out for any year. To add one that falls on the same date every year, add a line to FIXED: 'month-day': ['emoji', 'name'].
const FIXED = {
  '1-1': ['🎉', 'New Year’s Day'], '2-2': ['🐿️', 'Groundhog Day'], '2-14': ['💘', 'Valentine’s Day'], '3-14': ['🥧', 'Pi Day'], '3-17': ['☘️', 'St. Patrick’s Day'],
  '4-1': ['🃏', 'April Fools’ Day'], '4-22': ['🌎', 'Earth Day'], '5-5': ['🌮', 'Cinco de Mayo'], '6-19': ['✊🏿', 'Juneteenth'], '7-4': ['🎆', 'Independence Day'],
  '10-31': ['🎃', 'Halloween'], '11-11': ['🎖️', 'Veterans Day'], '12-24': ['🎁', 'Christmas Eve'], '12-25': ['🎄', 'Christmas'], '12-26': ['🕯️', 'Kwanzaa starts'], '12-31': ['🥳', 'New Year’s Eve'],
};
const holidayYears = new Map();
function holidaysIn(y) {
  if (holidayYears.has(y)) return holidayYears.get(y);
  const map = new Map(), add = (d, icon, name) => { const k = iso(d); map.set(k, [...(map.get(k) || []), { icon, name }]); };
  for (const [k, [icon, name]] of Object.entries(FIXED)) { const [m, d] = k.split('-'); add(new Date(y, m - 1, d), icon, name); }
  // the nth weekday of a month; n = -1 is the last one
  const nth = (m, day, n) => n > 0 ? new Date(y, m, 1 + (day - new Date(y, m, 1).getDay() + 7) % 7 + (n - 1) * 7) : new Date(y, m + 1, -((new Date(y, m + 1, 0).getDay() - day + 7) % 7));
  add(nth(0, 1, 3), '✊', 'Martin Luther King Jr. Day'); add(nth(1, 1, 3), '🎩', 'Presidents’ Day'); add(nth(4, 0, 2), '💐', 'Mother’s Day');
  add(nth(4, 1, -1), '🇺🇸', 'Memorial Day'); add(nth(5, 0, 3), '👔', 'Father’s Day'); add(nth(8, 1, 1), '🛠️', 'Labor Day'); add(nth(9, 1, 2), '🪶', 'Indigenous Peoples’ Day and Columbus Day');
  const turkey = nth(10, 4, 4); add(turkey, '🦃', 'Thanksgiving'); add(new Date(y, 10, turkey.getDate() + 1), '🛍️', 'Black Friday');
  // Easter
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, q = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  add(new Date(y, Math.floor(q / 31) - 1, q % 31 + 1), '🐣', 'Easter');
  // holidays that follow other calendars, looked up in the phone's own calendar data
  const other = (cal, want, icon, name, shift = 0) => {
    try {
      const f = new Intl.DateTimeFormat('en-u-ca-' + cal, { month: 'numeric', day: 'numeric' }), g = new Intl.DateTimeFormat('en-u-ca-' + cal, { month: 'long', day: 'numeric' });
      if (f.resolvedOptions().calendar !== cal) return;
      for (let d = new Date(y, 0, 1, 12); d.getFullYear() === y; d.setDate(d.getDate() + 1)) if (want.includes((cal === 'chinese' ? f : g).format(d))) add(new Date(y, d.getMonth(), d.getDate() + shift), icon, name);
    } catch {}
  };
  other('chinese', ['1/1'], '🧧', 'Lunar New Year'); other('islamic-umalqura', ['Shawwal 1', '1 Shawwal'], '🌙', 'Eid al-Fitr');
  other('hebrew', ['25 Kislev', 'Kislev 25'], '🕎', 'Hanukkah starts at sundown', -1);
  holidayYears.set(y, map); return map;
}
const holidays = day => holidaysIn(Number(day.slice(0, 4))).get(day) || [];
// the next holiday after a day, for "Coming up"
function nextHoliday(from, skip) {
  const y = Number(from.slice(0, 4));
  return [...holidaysIn(y), ...holidaysIn(y + 1)].filter(([d]) => d >= from && d !== skip).sort((a, b) => a[0] < b[0] ? -1 : 1)[0];
}
