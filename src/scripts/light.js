/**
 * The light on the site follows the sun in Cairo. This runs in the head, before the first paint,
 * and picks which picture of the day to show.
 * Solar hours: 6 is sunrise, 12 is midday, 18 is sunset, whatever the season.
 * The two darkest pictures are left out: through the night the site keeps the last light of sunset, so it is always bright.
 */
(() => {
  const DAWN = 2, DUSK = 15;
  const T = [5.4, 5.75, 6.1, 6.5, 7.2, 8.2, 9.4, 10.8, 12.2, 13.6, 14.8, 15.7, 16.5, 17.1, 17.55, 17.88, 18.2, 18.55];
  const base = document.currentScript.dataset.base, rad = Math.PI / 180;
  const pad = (i) => String(i).padStart(2, '0');

  function cairo(now = new Date()) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(now).map((x) => [x.type, x.value]));
    return { minutes: (Number(p.hour) % 24) * 60 + Number(p.minute), date: `${p.year}-${p.month}-${p.day}` };
  }
  /** Sunrise and sunset in minutes after midnight, Cairo time. NOAA's short formula, good to about a minute. */
  function sun(lat = 30.03, lng = 31.47, now = new Date()) {
    const day = Math.floor((now - Date.UTC(now.getUTCFullYear(), 0, 0)) / 864e5), g = (2 * Math.PI / 365) * (day - 0.25);
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(dec)) - Math.tan(lat * rad) * Math.tan(dec)) / rad;
    const at = (tz) => new Date(now.toLocaleString('en-US', { timeZone: tz })), offset = Math.round((at('Africa/Cairo') - at('UTC')) / 6e4);
    return { rise: 720 - 4 * (lng + ha) - eq + offset, set: 720 - 4 * (lng - ha) - eq + offset };
  }
  const { rise, set } = sun();
  const solar = (m) => (m < rise ? 6 - (rise - m) / 60 : m > set ? 18 + (m - set) / 60 : 6 + (12 * (m - rise)) / (set - rise));
  /** Where a time of day falls in the series, as a number between DAWN and DUSK. */
  function frame(m) {
    const t = solar(m);
    if (t <= T[DAWN] || t >= T[DUSK]) return DUSK;
    const i = T.findIndex((x) => x > t) - 1;
    return i + (t - T[i]) / (T[i + 1] - T[i]);
  }
  const url = (kind, i) => `${base}${kind}-${pad(i)}.webp`;
  const wide = matchMedia('(min-aspect-ratio: 1/1)');
  const light = {
    first: DAWN, last: DUSK, cairo, sun, rise, set, frame, url, kind: () => (wide.matches ? 'l' : 'p'),
    /** Gives the opening picture its light. Called straight after the element, so the right one loads first. */
    paint(img) { if (img && !img.getAttribute('src')) img.src = url(light.kind(), Math.round(frame(cairo().minutes))); },
    sky() {
      const m = cairo().minutes, root = document.documentElement;
      root.style.setProperty('--sky', `url("${new URL(url('s', Math.round(frame(m))), document.baseURI).href}")`);
      root.dataset.light = m < rise - 20 || m > set + 25 ? 'night' : m < rise + 45 || m > set - 50 ? 'low' : 'day';
    },
  };
  light.sky();
  window.prosperoLight = light;
})();
