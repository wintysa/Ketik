// Palet kertas, tinta, font, dan perhitungan warna lampu.
// Dipakai oleh editor (ketik-engine.js) dan halaman baca.

export const DEFAULT_SETTINGS = {
  paper: 'velin', sheet: 'flat', ink: 'black', flower: 0, font: 'Courier Prime', size: 18,
  warmth: 0.4, bright: 0.6, halo: 0.5,
  amb: 'fire', sound: true, vol: 0.7, keys: true, bell: true, cr: true,
  forward: true, spell: false,
};

export const PAPERS = {
  bond: { name: 'Bond', c: [244, 242, 238] },
  velin: { name: 'Vélin', c: [233, 225, 207] },
  vintage: { name: 'Vintage', c: [226, 206, 160] },
  nuit: { name: 'Nuit', c: [48, 47, 54], dark: true },
};

export const INKS = {
  black: { name: 'Hitam', c: '#1d1916', n: '#ece6da' },
  iris: { name: 'Iris', c: '#3f4598', n: '#bdbcff' },
  rose: { name: 'Rose', c: '#9c3954', n: '#f4abbd' },
};

export const FONTS = ['Courier Prime', 'Special Elite', 'Cutive Mono'];

export const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&family=Cutive+Mono&family=Special+Elite&family=Inter:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,400&display=swap';

export const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
export const rgb = (a) => `rgb(${a.join(',')})`;

export function cleanSettings(raw) {
  const s = Object.assign({}, DEFAULT_SETTINGS, raw && typeof raw === 'object' ? raw : {});
  if (!PAPERS[s.paper]) s.paper = DEFAULT_SETTINGS.paper;
  if (!INKS[s.ink]) s.ink = DEFAULT_SETTINGS.ink;
  if (!FONTS.includes(s.font)) s.font = DEFAULT_SETTINGS.font;
  if (s.sheet !== 'curved') s.sheet = 'flat';
  s.size = Math.max(14, Math.min(28, Number(s.size) || 18));
  for (const k of ['warmth', 'bright', 'halo', 'vol']) s[k] = Math.max(0, Math.min(1, Number(s[k])));
  s.flower = Math.max(0, Math.min(9, Math.round(Number(s.flower) || 0)));
  return s;
}

// Warna-warna turunan untuk satu set pengaturan
export function computeLook(S) {
  const P = PAPERS[S.paper] || PAPERS.velin;
  const shade = P.dark ? [14, 13, 16] : [32, 27, 23];
  const desk = mix(P.c, shade, P.dark ? 0.5 : 0.68);
  const tint = mix([226, 236, 252], [255, 204, 146], S.warmth);
  const lit = P.dark ? mix(P.c, tint, 0.16) : mix(mix(P.c, tint, 0.42), [255, 252, 245], 0.3);
  return {
    dark: !!P.dark,
    paper: rgb(P.c),
    sheet: rgb(desk),
    desk: rgb(S.sheet === 'curved' ? mix(desk, shade, 0.55) : desk),
    lit: rgb(lit),
    glow: (P.dark ? 0.32 + S.bright * 0.55 : 0.5 + S.bright * 0.5).toFixed(2),
    ink: (INKS[S.ink] || INKS.black)[P.dark ? 'n' : 'c'],
    dim: P.dark ? '.22' : '.3',
  };
}

// Kerucut cahaya: sektor lingkaran dari ujung lampu, memudar ke ujung jangkauan.
// viewBox 1200 x 700, ujung lampu di (600, 690).
export const CONE_PATH = 'M600 690 L141 369 A560 560 0 0 1 1059 369 Z';
export const CONE_TIP = { x: 600, y: 690, w: 1200, h: 700 };

export function coneMaskURL() {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='700' viewBox='0 0 1200 700' preserveAspectRatio='none'><defs><radialGradient id='g' gradientUnits='userSpaceOnUse' cx='600' cy='690' r='560'><stop offset='0' stop-opacity='1'/><stop offset='.6' stop-opacity='.95'/><stop offset='.9' stop-opacity='.35'/><stop offset='1' stop-opacity='0'/></radialGradient><filter id='b' x='-10%' y='-10%' width='120%' height='120%'><feGaussianBlur stdDeviation='6'/></filter></defs><path filter='url(#b)' fill='url(#g)' d='${CONE_PATH}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// Tekstur kertas: relief serat (diffuse lighting) + butiran halus
export const PAPER_TEXTURE = (() => {
  const relief = `<svg xmlns='http://www.w3.org/2000/svg' width='280' height='280'><filter id='p' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.045' numOctaves='5' stitchTiles='stitch' result='n'/><feDiffuseLighting in='n' surfaceScale='2.2' lighting-color='#ffffff'><feDistantLight azimuth='235' elevation='52'/></feDiffuseLighting></filter><rect width='280' height='280' filter='url(#p)'/></svg>`;
  const grain = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .25 0 0 0 0 .2 0 0 0 0 .16 0 0 0 .45 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  const mottle = `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='900'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='.005' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .25 0 0 0 .3 0'/></filter><rect width='100%' height='100%' filter='url(#m)'/></svg>`;
  const u = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  return `${u(grain)}, ${u(relief)}, ${u(mottle)}`;
})();

export const FLOWERS = [null,
  { p: 6, c: '#d8546a', c2: '#f6c0c8', m: '#7a1f2e', sh: 'r' },
  { p: 8, c: '#b57ab8', c2: '#efd6ef', m: '#6b3b6e', sh: 'p' },
  { p: 5, c: '#e57d8b', c2: '#fbd8db', m: '#c4523a', sh: 'r' },
  { p: 12, c: '#e0607f', c2: '#f8ccd7', m: '#8c2a45', sh: 'p' },
  { p: 10, c: '#e8a35c', c2: '#fbe4c6', m: '#a5582a', sh: 'r' },
  { p: 6, c: '#7d9ad8', c2: '#dce6fb', m: '#3e5596', sh: 'r' },
  { p: 8, c: '#5f7fd0', c2: '#ccd8f7', m: '#2f3f86', sh: 'p' },
  { p: 14, c: '#b9b2c2', c2: '#f4f2f6', m: '#8a6d3b', sh: 'p' },
  { p: 5, c: '#f0a9c0', c2: '#fde8ef', m: '#b0405f', sh: 'r' },
];

export function flowerSVG(f, id) {
  const n = f.p, rx = f.sh === 'p' ? 8.5 : 12.5;
  let P = '', Q = '', D = '';
  for (let i = 0; i < n; i++) {
    P += `<ellipse cx="50" cy="28" rx="${rx}" ry="21" transform="rotate(${(360 / n * i).toFixed(1)} 50 50)"/>`;
    Q += `<ellipse cx="50" cy="34" rx="${(rx * 0.7).toFixed(1)}" ry="14" transform="rotate(${(360 / n * (i + 0.5)).toFixed(1)} 50 50)"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 1.61, r = 2.5 + (i % 3) * 2.2;
    D += `<circle cx="${(50 + Math.cos(a) * r).toFixed(1)}" cy="${(50 + Math.sin(a) * r).toFixed(1)}" r="1.1"/>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="g${id}" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="46"><stop offset=".12" stop-color="${f.c}"/><stop offset=".95" stop-color="${f.c2}"/></radialGradient><filter id="w${id}" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="${f.p}"/><feDisplacementMap in="SourceGraphic" scale="6" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#w${id})"><g fill="url(#g${id})" fill-opacity=".74">${P}</g><g fill="${f.c}" fill-opacity=".35">${Q}</g><circle cx="50" cy="50" r="7.5" fill="${f.m}" fill-opacity=".85"/><g fill="#f4d88a">${D}</g></g></svg>`;
}

export function countWords(text) {
  return (String(text || '').match(/\S+/g) || []).length;
}
