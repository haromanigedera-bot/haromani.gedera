'use strict';
// Yahrzeit of the current week, for the names on the site.
// Same rules as the Pi screen (server.js): Hebrew date rolls over at sunset in Gedera
// (NOAA), hebcal's getYahrzeit handles 30 Cheshvan/Kislev and Adar in leap years.
// Unlike the screen, a name stays marked for the WHOLE week (Sunday–Shabbat),
// also after its day has passed.
(function () {
  const HC = window.hebcal;
  const LAT = 31.8133, LON = 34.7767;
  const MONTH_NAME_TO_NUM = {'ניסן':1,'אייר':2,'סיון':3,'תמוז':4,'אב':5,'אלול':6,'תשרי':7,'חשון':8,
    'כסלו':9,'טבת':10,'שבט':11,'אדר':12,'אדר_א':12,'אדר_ב':13,'אדר ב':13};
  const MONTH_NUM_TO_NAME = {1:'ניסן',2:'אייר',3:'סיון',4:'תמוז',5:'אב',6:'אלול',7:'תשרי',8:'חשון',
    9:'כסלו',10:'טבת',11:'שבט',12:'אדר',13:'אדר ב׳'};
  const DOW_HE = ['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
  const LETTERS = {'א':1,'ב':2,'ג':3,'ד':4,'ה':5,'ו':6,'ז':7,'ח':8,'ט':9,'י':10,'כ':20,'ל':30,'מ':40,
    'נ':50,'ס':60,'ע':70,'פ':80,'צ':90,'ק':100,'ר':200,'ש':300,'ת':400};
  const gem = s => { let n = 0; for (const c of String(s || '').replace(/['"״׳\s]/g, '')) n += LETTERS[c] || 0; return n; };

  function dayToHeb(n) {
    if (n === 15) return 'ט״ו'; if (n === 16) return 'ט״ז';
    const vals = [[30,'ל'],[20,'כ'],[10,'י'],[9,'ט'],[8,'ח'],[7,'ז'],[6,'ו'],[5,'ה'],[4,'ד'],[3,'ג'],[2,'ב'],[1,'א']];
    let r = '', m = n;
    for (const [v, l] of vals) while (m >= v) { r += l; m -= v; }
    return r.length === 1 ? r + '׳' : r.slice(0, -1) + '״' + r.slice(-1);
  }
  const monthName = hd => hd.getMonth() === 12 && hd.isLeapYear() ? 'אדר א׳' : MONTH_NUM_TO_NAME[hd.getMonth()];

  // sunset in Gedera, hours UTC (NOAA)
  function sunsetUTC(y, m, d) {
    const rad = Math.PI / 180, deg = 180 / Math.PI;
    const N = Math.floor((Date.UTC(y, m, d) - Date.UTC(y, 0, 0)) / 86400000);
    const lngHour = LON / 15, t = N + ((18 - lngHour) / 24), M = 0.9856 * t - 3.289;
    let L = (M + 1.916 * Math.sin(M * rad) + 0.020 * Math.sin(2 * M * rad) + 282.634 + 360) % 360;
    let RA = (Math.atan(0.91764 * Math.tan(L * rad)) * deg + 360) % 360;
    RA = (RA + Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90) / 15;
    const sinDec = 0.39782 * Math.sin(L * rad), cosDec = Math.cos(Math.asin(sinDec));
    const cosH = (Math.cos(90.833 * rad) - sinDec * Math.sin(LAT * rad)) / (cosDec * Math.cos(LAT * rad));
    const H = Math.acos(cosH) * deg / 15;
    return ((H + RA - 0.06571 * t - 6.622 - lngHour) + 48) % 24;
  }

  // Today's Hebrew date in Gedera, rolling over at sunset (whatever the visitor's time zone)
  function todayHDate(now = new Date()) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Jerusalem',
      year: 'numeric', month: 'numeric', day: 'numeric'}).formatToParts(now).map(x => [x.type, +x.value]));
    let hd = new HC.HDate(new Date(p.year, p.month - 1, p.day));
    const sunsetMs = Date.UTC(p.year, p.month - 1, p.day) + sunsetUTC(p.year, p.month - 1, p.day) * 3600e3;
    if (now.getTime() >= sunsetMs) hd = hd.next();
    return hd;
  }

  function deathHDate(s) {
    const m = MONTH_NAME_TO_NUM[s.month], d = gem(s.day), y = gem(s.year);
    if (!m || !d || !y) return null;
    for (const mm of m === 13 ? [13, 12] : [m]) for (const dd of [d, d - 1]) {
      try { return new HC.HDate(dd, mm, y + 5000); } catch {}
    }
    return null;
  }

  // → null, or {isToday, past, dow, hebDate}
  function weekStatus(s, today) {
    const tAbs = today.abs(), wStart = tAbs - today.getDay(), wEnd = wStart + 6;
    const death = deathHDate(s), Y = today.getFullYear();
    for (const yr of [Y - 1, Y, Y + 1]) {
      let y = null;
      if (death) {
        if (yr <= death.getFullYear()) continue;                 // no yahrzeit in the first year
        try { y = HC.HebrewCalendar.getYahrzeit(yr, death); } catch {}
      } else {
        const m = MONTH_NAME_TO_NUM[s.month], d = gem(s.day);
        for (const dd of [d, d - 1]) { try { y = new HC.HDate(dd, m, yr); break; } catch {} }
      }
      if (!y) continue;
      const a = y.abs();
      if (a >= wStart && a <= wEnd) return {
        abs: a, isToday: a === tAbs, past: a < tAbs,
        yearsSince: death ? y.getFullYear() - death.getFullYear() : null, dow: DOW_HE[y.getDay()],
        hebDate: `${dayToHeb(y.getDate())} ${monthName(y)}`
      };
    }
    return null;
  }

  window.Yahrzeit = HC ? { todayHDate, weekStatus } : null;
})();
