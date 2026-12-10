// Ketik — mesin editor ala mesin tik.
// mountKetik(host, opts) membangun seluruh layar menulis di dalam `host`
// dan mengembalikan API kecil. Tidak bergantung pada React atau Supabase.
import {
  cleanSettings, computeLook, PAPERS, INKS, FONTS, FLOWERS, flowerSVG, rgb,
  coneMaskURL, CONE_PATH, CONE_TIP, PAPER_TEXTURE, countWords,
} from './look.js';

const IC = {
  user: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="10" r="3.2"/><path d="M6.5 18.5c1.4-2.3 3.3-3.3 5.5-3.3s4.1 1 5.5 3.3"/></svg>',
  gear: '<svg class="i" viewBox="0 0 24 24"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>',
  full: '<svg class="i" viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
  fwd: '<svg class="i" viewBox="0 0 24 24"><path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m17 9-5 6M12 9l5 6"/></svg>',
  share: '<svg class="i" viewBox="0 0 24 24"><path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>',
  x: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  page: '<svg class="i" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  lamp: '<svg class="i" viewBox="0 0 24 24"><path d="M8 4h8l4 8H4z"/><path d="M12 12v7M8 20h8"/></svg>',
  vol: '<svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  mute: '<svg class="i" viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
  pen: '<svg class="i" viewBox="0 0 24 24"><path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/></svg>',
  flame: '<svg class="i" viewBox="0 0 24 24"><path d="M12 22c4 0 7-2.7 7-7 0-4-3-6.5-4-10-2 2-2.5 4-2.5 5.5C11 9 10 7.5 10 5.5 7 8 5 11 5 15c0 4.3 3 7 7 7z"/></svg>',
  leaf: '<svg class="i" viewBox="0 0 24 24"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/></svg>',
  rain: '<svg class="i" viewBox="0 0 24 24"><path d="M20 15.5A4.5 4.5 0 0 0 17.5 7 6 6 0 0 0 6 8.5 4 4 0 0 0 6 16.5"/><path d="M8 19v2M12 17v3M16 19v2"/></svg>',
  none: '<svg class="i" viewBox="0 0 24 24"><path d="M5 19 19 5"/></svg>',
};
const AMBS = [['none', 'Hening', IC.mute], ['fire', 'Perapian', IC.flame], ['nature', 'Alam', IC.leaf], ['rain', 'Hujan', IC.rain]];
const HINTS = ['Ketik di sini. Kertasnya diam, cahayanya mengikuti barismu.', 'Delapan karakter sebelum margin, bel berbunyi.'];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const KETIK_CSS = `
#kt{position:fixed;inset:0;overflow:hidden;background:var(--desk);font:15px/1.45 "Inter",system-ui,sans-serif;color:#1f1b18;-webkit-font-smoothing:antialiased;transition:background-color .5s;
 --maroon:#7b2723;--ui:#1f1b18;--mute:#6f665e;--card:#f3f1ec;--line:#e4dfd6;--desk:#5d5349;--sheet:#5d5349;--lit:#e6dfcf;--ink:#24201c;--glow:.8;--dim:.3;color-scheme:light}
#kt *{box-sizing:border-box;min-width:0}
#kt button{font:inherit;color:inherit}
#kt :focus-visible{outline:2px solid #c9a25a;outline-offset:2px}
#kt .i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
#kt .k-sheet{position:absolute;top:0;bottom:0;display:none;z-index:1;background:linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,0) 38%,rgba(0,0,0,0) 78%,rgba(0,0,0,.3)),var(--sheet);box-shadow:0 0 60px rgba(0,0,0,.5),inset 10px 0 18px -12px rgba(0,0,0,.35),inset -10px 0 18px -12px rgba(0,0,0,.35);transition:background-color .5s}
#kt[data-sheet=curved] .k-sheet{display:block}
#kt .k-light{position:absolute;left:0;top:0;z-index:2;overflow:visible;pointer-events:none;color:var(--lit);opacity:var(--glow);transform-origin:600px 690px;will-change:transform;transition:color .5s,opacity .3s}
#kt .k-grain{position:absolute;inset:0;z-index:3;pointer-events:none;mix-blend-mode:multiply;opacity:.62;background:${PAPER_TEXTURE}}
#kt .k-vig{position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(ellipse 85% 75% at 50% 48%,transparent 55%,rgba(10,8,6,.38))}
#kt .k-page{position:absolute;inset:0;z-index:4;pointer-events:none;color:var(--ink);--cone:${coneMaskURL()};
 -webkit-mask-image:var(--cone),linear-gradient(rgba(0,0,0,var(--dim)),rgba(0,0,0,var(--dim)));mask-image:var(--cone),linear-gradient(rgba(0,0,0,var(--dim)),rgba(0,0,0,var(--dim)));
 -webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;
 -webkit-mask-size:var(--mw,1200px) var(--mh,700px),100% 100%;mask-size:var(--mw,1200px) var(--mh,700px),100% 100%;
 -webkit-mask-position:var(--mx,0) var(--my,0),0 0;mask-position:var(--mx,0) var(--my,0),0 0}
#kt .k-rows{position:absolute;top:0;left:0}
#kt .row,#kt .k-inp{font:var(--fs,18px)/var(--lh,42px) var(--font,monospace);height:var(--lh,42px);white-space:pre;letter-spacing:0;font-variant-ligatures:none;font-kerning:none;color:var(--ink);transition:color .5s;text-shadow:0 0 .6px color-mix(in srgb,var(--ink) 45%,transparent)}
#kt .row{position:absolute;top:0;left:0;transform-origin:0 50%;will-change:transform;transition:transform .38s cubic-bezier(.22,.8,.25,1),opacity .38s,color .5s}
#kt .row.still{transition:none}
#kt .row.hint{color:color-mix(in srgb,var(--ink) 52%,transparent);text-shadow:none}
#kt .k-inp{position:absolute;border:0;padding:0;margin:0;background:transparent;outline:none;caret-color:transparent;pointer-events:auto;border-radius:0;-webkit-appearance:none;appearance:none}
#kt .fl{position:absolute;opacity:.95}#kt .fl svg{display:block;width:100%;height:auto}#kt .fl.r{transform:rotate(24deg)}
#kt .k-rail{position:absolute;left:0;right:0;height:14px;z-index:5;background:linear-gradient(#7a828c,#30353c 38%,#14171a 68%,#454b53);box-shadow:0 7px 12px rgba(0,0,0,.4),0 -1px 0 rgba(255,255,255,.08)}
#kt .k-rail::before,#kt .k-rail::after{content:"";position:absolute;top:-6px;width:16px;height:26px;border-radius:5px;background:linear-gradient(90deg,#16181b,#3f444b,#16181b);box-shadow:0 3px 6px rgba(0,0,0,.4)}
#kt .k-rail::before{left:6px}#kt .k-rail::after{right:6px}
#kt .k-lamp{position:absolute;left:0;top:0;width:120px;height:50px;z-index:6;will-change:transform;pointer-events:none}
#kt .k-lamp .stem{position:absolute;left:50%;top:-31px;width:4px;height:32px;margin-left:-2px;background:linear-gradient(90deg,#1c1816,#4a423c,#1c1816)}
#kt .k-lamp .stem::before{content:"";position:absolute;top:0;left:-11px;width:26px;height:5px;border-radius:2px;background:linear-gradient(#4a423c,#1c1816)}
#kt .k-lamp .stem::after{content:"";position:absolute;bottom:3px;left:-8px;width:20px;height:4px;border-radius:2px;background:#f0952f;box-shadow:0 0 8px rgba(240,149,47,.8)}
#kt .k-lamp .head{position:absolute;inset:0;border-radius:26px;background:linear-gradient(#fffefb,#f1ece4 55%,#d6cdbf);box-shadow:0 10px 18px rgba(0,0,0,.42),0 2px 3px rgba(0,0,0,.25),inset 0 -4px 7px rgba(0,0,0,.09),inset 0 2px 1px #fff;display:flex;gap:10px;justify-content:center;align-items:center}
#kt .k-lamp .head::before{content:"";position:absolute;left:14px;right:14px;top:4px;height:12px;border-radius:10px;background:linear-gradient(rgba(255,255,255,.95),rgba(255,255,255,0))}
#kt .k-lamp .head i{position:relative;width:10px;height:10px;border-radius:50%;background:#2b2622;box-shadow:inset 0 1px 2px rgba(0,0,0,.7);transition:background .15s,box-shadow .15s}
#kt .k-lamp .head i.on{background:radial-gradient(circle at 35% 35%,#c9ffcc,#4fcb5c 60%);box-shadow:0 0 9px #5fd068}
#kt .k-lamp .head i.warn{background:radial-gradient(circle at 35% 35%,#ffe1b8,#f2902c 60%);box-shadow:0 0 10px #f29a3c}
#kt .k-lamp.nope .head{animation:kt-nope .26s}
#kt .k-lamp.nope .head i{background:#b3403a;box-shadow:0 0 8px #b3403a}
@keyframes kt-nope{0%,100%{translate:0}25%{translate:-6px}75%{translate:6px}}
#kt .k-count{position:absolute;left:22px;bottom:16px;z-index:7;color:rgba(244,236,224,.78);font-size:13px;font-weight:500}
#kt .k-top{position:absolute;top:0;left:0;right:0;z-index:10;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:18px 22px;pointer-events:none}
#kt .k-top>*{pointer-events:auto}
#kt .logo{font:700 27px/1 "Courier Prime",monospace;color:#fbf7f0;letter-spacing:.5px;text-shadow:0 1px 2px rgba(0,0,0,.3);text-decoration:none}
#kt .tools{display:flex;align-items:center;gap:10px}
#kt .ic{width:48px;height:48px;border-radius:50%;background:#fff;border:0;display:grid;place-items:center;cursor:pointer;color:#2a2420;box-shadow:0 2px 6px rgba(0,0,0,.2),inset 0 0 0 1px rgba(0,0,0,.06);flex:none;font-weight:700;font-size:17px}
#kt .ic.act{box-shadow:0 2px 6px rgba(0,0,0,.2),inset 0 0 0 2px var(--ui)}
#kt .pill{height:48px;border:0;border-radius:26px;padding:0 20px;display:flex;align-items:center;gap:9px;font-weight:600;font-size:16px;cursor:pointer;background:var(--maroon);color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25);flex:none}
#kt .pill.off{background:#fff;color:var(--maroon)}
#kt .save{display:flex;align-items:center;height:48px;background:#fff;border-radius:26px;padding:0 4px 0 18px;box-shadow:0 2px 6px rgba(0,0,0,.2);flex:none}
#kt .st{display:flex;gap:9px;align-items:center;color:var(--mute);padding-right:12px;border-right:1px solid var(--line);white-space:nowrap}
#kt .st i{width:8px;height:8px;border-radius:50%;background:#c43b30}
#kt .st.ok i{background:#3d9a55}
#kt .k-saveb{border:0;background:none;color:var(--maroon);font-weight:700;padding:0 14px;height:44px;cursor:pointer;white-space:nowrap}
@media (max-width:820px){#kt .pill span,#kt .st b{display:none}#kt .pill{width:48px;padding:0;justify-content:center}#kt .st{padding-right:10px}}
@media (max-width:600px){#kt .k-top{padding:12px}#kt .tools{gap:6px}#kt .ic,#kt .pill{width:40px;height:40px}#kt .save{height:40px;padding-left:12px}#kt .k-saveb{padding:0 10px}#kt .k-full{display:none}#kt .logo{font-size:21px}}
@media (max-width:400px){#kt .logo{font-size:17px}#kt .tools{gap:5px}}
#kt .k-panel{position:absolute;top:92px;right:14px;bottom:12px;width:min(520px,calc(100vw - 28px));z-index:20;background:#fff;border-radius:30px;box-shadow:0 24px 70px rgba(0,0,0,.4);display:flex;flex-direction:column;transform:translateX(calc(100% + 40px));visibility:hidden;transition:transform .38s cubic-bezier(.2,.8,.2,1),visibility 0s .38s}
#kt .k-panel.open{transform:none;visibility:visible;transition:transform .38s cubic-bezier(.2,.8,.2,1)}
@media (max-width:700px){#kt .k-panel{top:auto;left:0;right:0;bottom:0;width:auto;height:min(76vh,640px);border-radius:24px 24px 0 0;transform:translateY(100%)}}
#kt .ph{display:flex;align-items:center;justify-content:space-between;padding:24px 24px 6px 30px}
#kt .ph h2{font:400 34px/1.1 "Fraunces",Georgia,serif;margin:0}
#kt .x{width:44px;height:44px;border:0;background:none;border-radius:50%;display:grid;place-items:center;cursor:pointer}
#kt .tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:10px 22px 14px;padding:5px;background:#f1eee8;border-radius:22px}
#kt .tabs button{border:0;background:none;border-radius:18px;padding:8px 4px;min-height:44px;display:flex;gap:7px;align-items:center;justify-content:center;color:var(--mute);cursor:pointer;font-size:15px}
#kt .tabs button[aria-selected=true]{background:#fff;color:var(--ui);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.08)}
@media (max-width:420px){#kt .tabs .i{display:none}}
#kt .pb{overflow:auto;padding:0 22px 22px;flex:1;overscroll-behavior:contain}
#kt .card{background:var(--card);border-radius:22px;padding:4px 22px}
#kt .sec,#kt .rw{padding:18px 0;border-bottom:1px solid var(--line)}
#kt .card>:last-child{border-bottom:0}
#kt .sec h3,#kt .rw h3{font-size:17px;font-weight:600;margin:0 0 2px}
#kt .sec>h3{margin-bottom:12px}
#kt .sec p,#kt .rw p{margin:0;color:var(--mute);font-size:14px}
#kt .sec p{margin:-8px 0 12px}
#kt .rw{display:flex;justify-content:space-between;align-items:center;gap:16px}
#kt .sws{display:flex;flex-wrap:wrap;gap:14px 16px}
#kt .sw{border:0;background:none;padding:0;display:grid;justify-items:center;gap:6px;cursor:pointer;font-size:14px;color:#4a433d;min-width:64px}
#kt .sw .c{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font:700 20px "Courier Prime",monospace;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);overflow:hidden}
#kt .sw[aria-pressed=true] .c{box-shadow:0 0 0 3px #fff,0 0 0 5px var(--ui)}
#kt .sw[aria-pressed=true]{color:var(--ui);font-weight:600}
#kt .fl-sw{gap:12px}#kt .fl-sw .sw{min-width:0}#kt .fl-sw .c{width:54px;height:54px}#kt .fl-sw .c svg:not(.i){width:46px;height:46px}
#kt .sw .c .i{width:24px;height:24px;color:#3b342e}
#kt .opt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#kt .opt.three{grid-template-columns:repeat(3,minmax(0,1fr))}
#kt .oc{border:1px solid var(--line);background:#fff;border-radius:16px;padding:14px;display:flex;gap:12px;align-items:center;text-align:left;cursor:pointer;min-height:64px}
#kt .oc[aria-pressed=true]{border:2px solid var(--ui);padding:13px}
#kt .oc b{display:block;font-weight:600;font-size:16px}#kt .oc small{display:block;color:var(--mute);font-size:13px;line-height:1.3}
#kt .oc svg{width:30px;height:38px;fill:none;stroke:#8a8178;stroke-width:1.6;flex:none}
#kt .fc{flex-direction:column;justify-content:center;gap:4px;text-align:center}
#kt .fc span{font-size:26px;line-height:1.2}
#kt .step{display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:28px;background:#fff}
#kt .step button{width:50px;height:48px;border:0;background:none;font-size:22px;cursor:pointer;border-radius:24px}
#kt .step output{min-width:36px;text-align:center;font:600 16px "Courier Prime",monospace}
#kt .tg{width:50px;height:30px;border-radius:15px;background:#d9d4cc;border:0;position:relative;cursor:pointer;flex:none;transition:background .2s}
#kt .tg::after{content:"";position:absolute;top:4px;left:4px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}
#kt .tg[aria-checked=true]{background:var(--maroon)}
#kt .tg[aria-checked=true]::after{transform:translateX(20px)}
#kt input[type=range]{-webkit-appearance:none;appearance:none;width:min(46%,200px);height:4px;border-radius:2px;background:linear-gradient(to right,var(--maroon) var(--p),#e2ddd5 var(--p));flex:none;cursor:pointer;margin:20px 0}
#kt input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3),inset 0 0 0 1px rgba(0,0,0,.06)}
#kt input[type=range]::-moz-range-thumb{width:24px;height:24px;border:0;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3)}
#kt .note{margin:14px 4px 0;color:var(--mute);font-size:13px}
#kt .note kbd{font:600 12px "Courier Prime",monospace;background:var(--card);border:1px solid var(--line);border-radius:5px;padding:1px 5px}
#kt .k-toast{position:absolute;left:50%;bottom:28px;transform:translate(-50%,20px);background:#1f1b18;color:#f4efe6;padding:12px 18px;border-radius:14px;font-size:14px;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:40;max-width:min(92vw,440px);text-align:center}
#kt .k-toast.show{opacity:1;transform:translate(-50%,0)}
@media (prefers-reduced-motion:reduce){#kt *,#kt *::before,#kt *::after{animation:none!important;transition:none!important}}
`;

const MARKUP = `
<div class="k-sheet"></div>
<svg class="k-light" viewBox="0 0 1200 700" width="1200" height="700" aria-hidden="true">
 <defs>
  <radialGradient id="kt-lg" gradientUnits="userSpaceOnUse" cx="600" cy="690" r="560">
   <stop offset="0" stop-color="currentColor"/><stop offset=".08" stop-color="currentColor" stop-opacity=".98"/>
   <stop offset=".55" stop-color="currentColor" stop-opacity=".86"/><stop offset=".85" stop-color="currentColor" stop-opacity=".38"/>
   <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
  </radialGradient>
  <filter id="kt-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="kt-spill" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="60"/></filter>
 </defs>
 <ellipse cx="600" cy="450" rx="460" ry="240" fill="currentColor" opacity=".16" filter="url(#kt-spill)"/>
 <path filter="url(#kt-soft)" fill="url(#kt-lg)" d="${CONE_PATH}"/>
</svg>
<div class="k-grain"></div><div class="k-vig"></div>
<div class="k-page"><div class="k-deco"></div><div class="k-rows"></div>
 <input class="k-inp" type="text" autocomplete="off" autocapitalize="sentences" spellcheck="false" aria-label="Ketik tulisanmu di sini">
</div>
<div class="k-rail"></div>
<div class="k-lamp" aria-hidden="true"><div class="stem"></div><div class="head"><i></i><i></i><i></i></div></div>
<div class="k-count" aria-live="polite">0 kata</div>
<header class="k-top">
 <a class="logo" href="/">Ketik</a>
 <nav class="tools" aria-label="Alat">
  <button class="ic k-acc" aria-label="Akun">${IC.user}</button>
  <button class="ic k-set" aria-label="Pengaturan" aria-expanded="false">${IC.gear}</button>
  <button class="ic k-mute" aria-label="Matikan suara"></button>
  <button class="ic k-full" aria-label="Layar penuh">${IC.full}</button>
  <button class="pill k-fwd" aria-pressed="true" aria-label="Forward only">${IC.fwd}<span>Forward only</span></button>
  <div class="save"><span class="st"><i></i><b>Belum disimpan</b></span><button class="k-saveb">Simpan →</button></div>
  <button class="ic k-pub" aria-label="Publikasikan">${IC.share}</button>
 </nav>
</header>
<aside class="k-panel" aria-label="Pengaturan">
 <div class="ph"><h2>Pengaturan</h2><button class="x k-close" aria-label="Tutup pengaturan">${IC.x}</button></div>
 <div class="tabs" role="tablist"></div>
 <div class="pb" role="tabpanel"></div>
</aside>
<div class="k-toast" role="status" aria-live="polite"></div>`;

/**
 * @param {HTMLElement} host
 * @param {any} [opts]
 */
export function mountKetik(host, opts = {}) {
  const cb = (name, ...a) => { try { return opts[name] && opts[name](...a); } catch (e) { console.error(e); } };
  const local = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };
  let S = cleanSettings(opts.settings || local.get('ketik:settings', {}));

  let styleEl = document.getElementById('kt-style');
  if (!styleEl) { styleEl = document.createElement('style'); styleEl.id = 'kt-style'; styleEl.textContent = KETIK_CSS; document.head.appendChild(styleEl); }
  const root = document.createElement('div');
  root.id = 'kt'; root.dataset.sheet = 'flat'; root.innerHTML = MARKUP;
  host.appendChild(root);
  const q = (s) => root.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'), coarse = matchMedia('(pointer: coarse)');
  const inp = q('.k-inp'), page = q('.k-page'), rowsEl = q('.k-rows'), light = q('.k-light'), lamp = q('.k-lamp'), sheet = q('.k-sheet'), deco = q('.k-deco'), countEl = q('.k-count'), rail = q('.k-rail');
  const dots = [...lamp.querySelectorAll('.head i')];
  let alive = true;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); return t; };
  const clear = (t) => { clearTimeout(t); timers.delete(t); };

  /* ---------- tampilan ---------- */
  function applyLook() {
    const L = computeLook(S), st = root.style;
    st.setProperty('--sheet', L.sheet); st.setProperty('--desk', L.desk); st.setProperty('--lit', L.lit);
    st.setProperty('--glow', L.glow); st.setProperty('--ink', L.ink); st.setProperty('--dim', L.dim);
    root.dataset.sheet = S.sheet;
  }

  /* ---------- ukuran ---------- */
  let charW = 10.8, LH = 42, FS = 18, COLS = 65, vw = 0, vh = 0, railY = 0, tipY = 0, activeTop = 0, colLeft = 0, hintL = [];
  let lines = [], targetX = 0, lampX = null, sway = 0, bellRung = false, raf = 0;
  const split = (v) => {
    if (v.length <= COLS) return null;
    const b = v.lastIndexOf(' ', COLS);
    return b > 0 ? [v.slice(0, b), 'space', v.slice(b + 1)] : [v.slice(0, COLS), 'none', v.slice(COLS)];
  };
  const wrapText = (s) => { const out = []; let r; while ((r = split(s))) { out.push(r[0]); s = r[2]; } out.push(s); return out; };
  function getText() { let s = ''; for (const l of lines) s += l.t + (l.end === 'hard' ? '\n' : l.end === 'space' ? ' ' : ''); return s + inp.value; }
  const hasText = () => lines.length > 0 || inp.value.length > 0;
  function measure() {
    FS = coarse.matches ? Math.max(16, S.size) : S.size;
    const c = document.createElement('canvas').getContext('2d');
    c.font = `${FS}px "${S.font}", "Courier New", monospace`;
    charW = c.measureText('MMMMMMMMMM').width / 10 || FS * 0.6;
    LH = Math.round(FS * 2.3);
    vw = root.clientWidth || innerWidth;
    vh = window.visualViewport ? Math.min(visualViewport.height, root.clientHeight || innerHeight) : (root.clientHeight || innerHeight);
    COLS = Math.max(16, Math.min(65, Math.floor((vw - 36) / charW)));
    railY = Math.round(vh * (vh < 600 ? 0.7 : 0.66)); tipY = railY - 56; activeTop = tipY - LH + 6;
    colLeft = Math.round((vw - COLS * charW) / 2);
    hintL = HINTS.flatMap(wrapText);
    page.style.setProperty('--font', `"${S.font}", "Courier New", monospace`);
    page.style.setProperty('--fs', FS + 'px'); page.style.setProperty('--lh', LH + 'px');
    rowsEl.style.left = colLeft + 'px';
    Object.assign(inp.style, { left: colLeft + 'px', top: activeTop + 'px', width: Math.ceil((COLS + 2) * charW) + 'px' });
    rail.style.top = (railY - 7) + 'px';
    Object.assign(sheet.style, { left: (colLeft - 56) + 'px', width: Math.ceil(COLS * charW + 112) + 'px' });
  }

  /* ---------- baris (hanya yang terlihat yang dirender) ---------- */
  const rowMap = new Map();
  function lineAt(i) {
    if (i >= 0) return lines[i] ? { t: lines[i].t } : null;
    if (hasText()) return null;
    const k = i + hintL.length + 1;
    return (i === -1 || k < 0) ? null : { t: hintL[k], hint: true };
  }
  function rowPos(d) {
    if (S.sheet === 'curved') { const R = LH * 13, th = d * LH / R; if (th > 1.45) return null; return { y: activeTop - R * Math.sin(th), s: Math.cos(th), o: Math.pow(Math.cos(th), 0.6) }; }
    return { y: activeTop - d * LH, s: 1, o: 1 };
  }
  function setRow(el, d) {
    const p = rowPos(d);
    if (!p) { el.style.visibility = 'hidden'; return; }
    el.style.visibility = '';
    el.style.transform = `translate3d(0,${p.y.toFixed(1)}px,0) scaleY(${p.s.toFixed(3)})`;
    el.style.opacity = p.o.toFixed(3);
  }
  function syncRows(fresh) {
    const n = lines.length, above = Math.ceil((activeTop + LH) / (LH * (S.sheet === 'curved' ? 0.5 : 1))) + 2, a = n - above;
    for (const [i, el] of rowMap) {
      if (i < a || i >= n || !lineAt(i)) {
        rowMap.delete(i);
        if (el.classList.contains('hint') && !reduce.matches) { el.style.opacity = '0'; later(() => el.remove(), 420); } else el.remove();
      }
    }
    for (let i = Math.max(a, -1 - hintL.length); i < n; i++) {
      const L = lineAt(i); if (!L) continue;
      let el = rowMap.get(i);
      if (!el) {
        el = document.createElement('div'); el.className = 'row' + (L.hint ? ' hint' : ''); el.textContent = L.t;
        rowsEl.appendChild(el); rowMap.set(i, el);
        if (i === fresh) { setRow(el, 0); el.getBoundingClientRect(); }
        else { el.classList.add('still'); setRow(el, n - i); el.getBoundingClientRect(); el.classList.remove('still'); continue; }
      }
      setRow(el, n - i);
    }
  }
  function rebuild() { for (const el of rowMap.values()) el.remove(); rowMap.clear(); syncRows(-1e9); }

  /* ---------- dokumen ---------- */
  const setCaret = (p) => { try { inp.setSelectionRange(p, p); } catch (e) {} };
  function updateTarget() { const p = inp.selectionStart == null ? inp.value.length : inp.selectionStart; targetX = colLeft + p * charW; }
  function loadText(text) {
    lines = [];
    const paras = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    paras.forEach((p, i) => { let r; while ((r = split(p))) { lines.push({ t: r[0], end: r[1] }); p = r[2]; } if (i < paras.length - 1) lines.push({ t: p, end: 'hard' }); else inp.value = p; });
    rebuild(); setCaret(inp.value.length);
    bellRung = inp.value.length >= COLS - 8; checkBell(); updateTarget(); scheduleCount();
  }
  let hintsShown = true;
  function commit(t, end) { lines.push({ t, end }); syncRows(lines.length - 1); }
  function processInput() {
    let v = inp.value, c = inp.selectionStart || 0, r, wrapped = false;
    while ((r = split(v))) { commit(r[0], r[1]); c = Math.max(0, c - r[0].length - (r[1] === 'space' ? 1 : 0)); v = r[2]; wrapped = true; }
    if (wrapped) { inp.value = v; setCaret(S.forward ? v.length : c); bellRung = false; play('cr', 0.55); }
    afterEdit();
  }
  function doEnter(silent) {
    const v = inp.value, c = S.forward ? v.length : (inp.selectionStart || 0);
    commit(v.slice(0, c), 'hard'); inp.value = v.slice(c); setCaret(0); bellRung = false;
    if (!silent) play('cr'); afterEdit();
  }
  function pullBack() {
    const p = lines.pop(), pre = p.t + (p.end === 'space' ? ' ' : '');
    inp.value = pre + inp.value; setCaret(pre.length); syncRows(); processInput();
  }
  function insertText(t) {
    const parts = t.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
    parts.forEach((part, i) => {
      const v = inp.value, c = S.forward ? v.length : (inp.selectionStart || 0);
      inp.value = v.slice(0, c) + part + v.slice(c); setCaret(c + part.length); processInput();
      if (i < parts.length - 1) doEnter(true);
    });
  }
  function afterEdit() {
    const ht = hasText();
    if (ht === hintsShown) { hintsShown = !ht; syncRows(); }
    checkBell(); updateTarget(); scheduleCount(); cb('onChange', getText());
  }
  function checkBell() {
    const L = inp.value.length, warn = L >= COLS - 8;
    if (warn && !bellRung) { bellRung = true; play('bell'); }
    if (!warn) bellRung = false;
    dots[2].classList.toggle('warn', warn);
  }
  let pt;
  function pulse() { dots[0].classList.add('on'); dots[1].classList.add('on'); clear(pt); pt = later(() => { dots[0].classList.remove('on'); dots[1].classList.remove('on'); }, 650); }
  function nope() { lamp.classList.remove('nope'); void lamp.offsetWidth; lamp.classList.add('nope'); }

  let countT;
  function scheduleCount() { clear(countT); countT = later(() => { countEl.textContent = countWords(getText()).toLocaleString('id-ID') + ' kata'; }, 200); }

  /* ---------- hiasan ---------- */
  function renderDeco() {
    const f = FLOWERS[S.flower];
    if (!f || colLeft < 90) { deco.innerHTML = ''; return; }
    const sz = Math.min(116, colLeft - 44);
    deco.innerHTML = `<div class="fl" style="left:${colLeft - sz - 30}px;top:${activeTop - LH * 4}px;width:${sz}px">${flowerSVG(f, 'kdL')}</div><div class="fl r" style="left:${Math.round(colLeft + COLS * charW + 30)}px;top:${activeTop - LH * 7}px;width:${Math.round(sz * 0.82)}px">${flowerSVG(f, 'kdR')}</div>`;
  }

  /* ---------- lampu ---------- */
  let lastKey = '';
  function place() {
    const fit = Math.min(1, Math.max(0.55, (tipY - 40) / 500));
    const sc = (0.62 + S.halo * 0.7) * fit;
    const key = `${lampX.toFixed(1)}|${sway.toFixed(2)}|${sc}|${tipY}`;
    if (key === lastKey) return; lastKey = key;
    lamp.style.transform = `translate3d(${(lampX - 60).toFixed(1)}px,${railY - 25}px,0)`;
    light.style.transform = `translate3d(${(lampX - CONE_TIP.x).toFixed(1)}px,${tipY - CONE_TIP.y}px,0) rotate(${sway.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
    const s = page.style;
    s.setProperty('--mx', (lampX - CONE_TIP.x * sc).toFixed(1) + 'px'); s.setProperty('--my', (tipY - CONE_TIP.y * sc).toFixed(1) + 'px');
    s.setProperty('--mw', (CONE_TIP.w * sc).toFixed(0) + 'px'); s.setProperty('--mh', (CONE_TIP.h * sc).toFixed(0) + 'px');
  }
  function frame() {
    if (!alive) return;
    if (lampX == null) lampX = targetX;
    const r = reduce.matches, nx = r ? targetX : lampX + (targetX - lampX) * 0.17, v = nx - lampX;
    lampX = Math.abs(targetX - nx) < 0.05 ? targetX : nx;
    sway += ((r ? 0 : Math.max(-5, Math.min(5, -v * 0.45))) - sway) * 0.1; if (Math.abs(sway) < 0.01) sway = 0;
    place(); raf = requestAnimationFrame(frame);
  }
  function relayout() {
    if (!alive) return;
    const text = getText(), old = COLS;
    measure();
    if (COLS !== old) loadText(text); else rebuild();
    renderDeco(); if (S.forward) setCaret(inp.value.length); updateTarget(); lampX = targetX; lastKey = ''; place();
  }

  /* ---------- suara ---------- */
  let ac = null, master = null, noiseBuf = null, amb = null;
  function ensureAudio() {
    if (!alive) return;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try {
        ac = new AC(); master = ac.createGain(); master.gain.value = S.sound ? S.vol : 0; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        startAmbience();
      } catch (e) { ac = null; return; }
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  }
  function env(g, t, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); }
  function burst(dest, t, { f = 2500, q = 1, type = 'bandpass', peak = 0.4, dec = 0.05, rate = 1 } = {}) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf; s.playbackRate.value = rate;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ac.createGain(); env(g, t, peak, dec); s.connect(fl).connect(g).connect(dest); s.start(t, Math.random() * 1.8, dec + 0.05);
  }
  function tone(dest, t, { f = 440, to = 0, type = 'sine', peak = 0.3, dec = 0.2 } = {}) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dec * 0.8);
    const g = ac.createGain(); env(g, t, peak, dec); o.connect(g).connect(dest); o.start(t); o.stop(t + dec + 0.05);
  }
  const SND = {
    key() { const t = ac.currentTime, j = Math.random(); burst(master, t, { f: 1700 + j * 1500, q: 0.8, peak: 0.5, dec: 0.045, rate: 0.8 + j * 0.5 }); tone(master, t, { f: 150 + j * 60, to: 55, peak: 0.32, dec: 0.07 }); burst(master, t + 0.011 + j * 0.006, { f: 3800, q: 2, peak: 0.18, dec: 0.02 }); },
    space() { const t = ac.currentTime; burst(master, t, { f: 700, q: 0.7, peak: 0.35, dec: 0.07 }); tone(master, t, { f: 110, to: 50, peak: 0.3, dec: 0.09 }); },
    bell() { const t = ac.currentTime; [[2093, 0.28, 1.6], [5770, 0.1, 0.9], [11300, 0.04, 0.35]].forEach(([f, p, d]) => tone(master, t, { f, peak: p, dec: d })); },
    cr(v = 1) { const t = ac.currentTime; for (let i = 0; i < 8; i++) burst(master, t + i * 0.03, { f: 3200 + Math.random() * 900, q: 3, peak: 0.16 * v, dec: 0.015 }); burst(master, t, { f: 900, type: 'lowpass', q: 0.5, peak: 0.12 * v, dec: 0.28 }); tone(master, t + 0.27, { f: 95, to: 45, peak: 0.5 * v, dec: 0.14 }); burst(master, t + 0.27, { f: 400, type: 'lowpass', peak: 0.4 * v, dec: 0.1 }); },
  };
  function play(k, v) {
    if (!ac || !S.sound) return;
    if ((k === 'bell' && !S.bell) || (k === 'cr' && !S.cr) || ((k === 'key' || k === 'space') && !S.keys)) return;
    try { SND[k](v); } catch (e) {}
  }
  function loopNoise(live, dest, type, f, qq, gain) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = qq;
    const g = ac.createGain(); g.gain.value = gain; s.connect(fl).connect(g).connect(dest); s.start(ac.currentTime, Math.random() * 1.5);
    live.src.push(s); return g;
  }
  const AMB = {
    fire(out, live) {
      loopNoise(live, out, 'lowpass', 320, 0.6, 0.5); loopNoise(live, out, 'bandpass', 1200, 0.8, 0.03);
      (function pop() { if (!live.on) return; const t = ac.currentTime; burst(out, t, { f: 1500 + Math.random() * 3500, type: 'highpass', q: 0.7, peak: 0.08 + Math.random() * 0.35, dec: 0.004 + Math.random() * 0.03 }); if (Math.random() < 0.15) burst(out, t + 0.02, { f: 2500, type: 'highpass', peak: 0.15, dec: 0.01 }); live.t = setTimeout(pop, 50 + Math.random() * 450); })();
    },
    rain(out, live) {
      loopNoise(live, out, 'bandpass', 800, 0.4, 0.35); loopNoise(live, out, 'highpass', 4500, 0.5, 0.08);
      (function drop() { if (!live.on) return; burst(out, ac.currentTime, { f: 2500 + Math.random() * 3000, q: 4, peak: 0.03 + Math.random() * 0.08, dec: 0.012 }); live.t = setTimeout(drop, 20 + Math.random() * 90); })();
    },
    nature(out, live) {
      const w = loopNoise(live, out, 'lowpass', 450, 0.5, 0.25); const l = ac.createOscillator(); l.frequency.value = 0.09; const lg = ac.createGain(); lg.gain.value = 0.15; l.connect(lg).connect(w.gain); l.start(); live.src.push(l); loopNoise(live, out, 'highpass', 3500, 0.4, 0.025);
      (function bird() { if (!live.on) return; const t = ac.currentTime, n = 2 + Math.floor(Math.random() * 3), b = 2600 + Math.random() * 1400; for (let i = 0; i < n; i++) tone(out, t + i * 0.13, { f: b, to: b * 1.45, peak: 0.05, dec: 0.09 }); live.t = setTimeout(bird, 1800 + Math.random() * 4500); })();
    },
  };
  function stopAmbience() {
    if (!amb) return; const a = amb; amb = null; a.on = false; clearTimeout(a.t);
    try { a.out.gain.setTargetAtTime(0, ac.currentTime, 0.15); } catch (e) {}
    setTimeout(() => { a.src.forEach((s) => { try { s.stop(); } catch (e) {} }); try { a.out.disconnect(); } catch (e) {} }, 900);
  }
  function startAmbience() {
    if (!ac) return; stopAmbience();
    if (!AMB[S.amb]) return;
    const out = ac.createGain(); out.gain.value = 0; out.connect(master); out.gain.setTargetAtTime(0.6, ac.currentTime, 0.6);
    amb = { on: true, out, src: [] }; AMB[S.amb](out, amb);
  }
  function applyVolume() { if (master) master.gain.setTargetAtTime(S.sound ? S.vol : 0, ac.currentTime, 0.05); }

  /* ---------- panel pengaturan ---------- */
  const tabsEl = q('.tabs'), pb = q('.pb'), panel = q('.k-panel'), bSet = q('.k-set');
  const TABS = [['page', 'Kertas', IC.page], ['lamp', 'Lampu', IC.lamp], ['sound', 'Suara', IC.vol], ['write', 'Menulis', IC.pen]];
  let tab = 'page';
  const sw = (k, v, label, inner, style) => `<button class="sw" data-k="${k}" data-v="${esc(v)}" aria-pressed="${S[k] == v}" aria-label="${esc(label || k + ' ' + v)}"><span class="c" style="${style || ''}">${inner}</span>${label ? `<span>${esc(label)}</span>` : ''}</button>`;
  const oc = (k, v, t, d, ico) => `<button class="oc" data-k="${k}" data-v="${v}" aria-pressed="${S[k] === v}">${ico}<span><b>${t}</b><small>${d}</small></span></button>`;
  const tg = (k, t, d) => `<div class="rw"><div><h3>${t}</h3>${d ? `<p>${d}</p>` : ''}</div><button class="tg" role="switch" data-t="${k}" aria-checked="${!!S[k]}" aria-label="${t}"></button></div>`;
  const rg = (k, t, d) => { const p = Math.round(S[k] * 100); return `<div class="rw"><div><h3>${t}</h3>${d ? `<p>${d}</p>` : ''}</div><input type="range" min="0" max="100" value="${p}" data-r="${k}" style="--p:${p}%" aria-label="${t}"></div>`; };
  const PANES = {
    page() {
      const P = PAPERS[S.paper], ink = (k) => INKS[k][P.dark ? 'n' : 'c'];
      return `<div class="card">
  <div class="sec"><h3>Kertas</h3><div class="sws">${Object.entries(PAPERS).map(([k, p]) => sw('paper', k, p.name, 'Aa', `background:${rgb(p.c)};color:${INKS[S.ink][p.dark ? 'n' : 'c']}`)).join('')}</div></div>
  <div class="sec"><h3>Lembar</h3><div class="opt">${oc('sheet', 'flat', 'Flat', 'Rata dari tepi ke tepi', '<svg viewBox="0 0 30 38"><rect x="3" y="3" width="24" height="32" rx="2"/></svg>')}${oc('sheet', 'curved', 'Curved', 'Tergulung di mesin', '<svg viewBox="0 0 30 38"><path d="M3 36V16C3 8 8 3 15 3s12 5 12 13v20"/></svg>')}</div></div>
  <div class="sec"><h3>Tinta</h3><div class="sws">${Object.entries(INKS).map(([k, i]) => sw('ink', k, i.name, 'Aa', `background:${rgb(P.c)};color:${ink(k)}`)).join('')}</div></div>
  <div class="sec"><h3>Hiasan margin</h3><p>Bunga cat air di tiap sisi halaman.</p><div class="sws fl-sw">${FLOWERS.map((f, i) => sw('flower', i, '', f ? flowerSVG(f, 'ks' + i) : IC.none, 'background:#fff')).join('')}</div></div>
  <div class="sec"><h3>Font</h3><div class="opt three">${FONTS.map((f) => `<button class="oc fc" data-k="font" data-v="${f}" aria-pressed="${S.font === f}"><span style="font-family:'${f}',monospace">Aa</span><small>${f}</small></button>`).join('')}</div></div>
  <div class="sec"><h3>Ukuran teks</h3><div class="step"><button data-step="-1" aria-label="Perkecil">−</button><output aria-live="polite">${S.size}</output><button data-step="1" aria-label="Perbesar">+</button></div></div>
 </div>`;
    },
    lamp() { return `<div class="card">${rg('warmth', 'Kehangatan', 'Dari lampu siang yang dingin ke lampu meja yang hangat.')}${rg('bright', 'Kecerahan', 'Seberapa terang lampu menyinari baris.')}${rg('halo', 'Halo', 'Seberapa lebar dan jauh cahaya menjangkau.')}</div>`; },
    sound() { return `<div class="card"><div class="sec"><h3>Ambience</h3><div class="sws">${AMBS.map(([k, n, ic]) => sw('amb', k, n, ic, 'background:#fff')).join('')}</div></div>${tg('sound', 'Suara', 'Nyalakan atau matikan semua suara.')}${rg('vol', 'Volume', '')}${tg('keys', 'Suara tombol', '')}${tg('bell', 'Bel', 'Berbunyi delapan karakter sebelum margin.')}${tg('cr', 'Carriage return', 'Bunyi tuas saat pindah baris.')}</div>`; },
    write() { return `<div class="card">${tg('forward', 'Forward only', 'Hanya maju, seperti mesin sungguhan: tanpa hapus, tanpa undo, dan kursor tidak pernah mundur.')}${tg('spell', 'Cek ejaan', 'Menggarisbawahi salah eja di baris yang sedang diketik.')}</div><p class="note"><kbd>Enter</kbd> = carriage return. Saat Forward only mati, <kbd>Backspace</kbd> di awal baris menarik kembali baris sebelumnya.</p>`; },
  };
  const renderTabs = () => { tabsEl.innerHTML = TABS.map(([k, n, ic]) => `<button role="tab" data-tab="${k}" aria-selected="${tab === k}">${ic}<span>${n}</span></button>`).join(''); };
  function renderPanel(from) {
    let sel = null;
    if (from && panel.contains(document.activeElement)) {
      const d = from.dataset; sel = d.k ? `[data-k="${d.k}"][data-v="${d.v}"]` : d.t ? `[data-t="${d.t}"]` : d.step ? `[data-step="${d.step}"]` : null;
    }
    pb.innerHTML = PANES[tab]();
    if (sel) { const el = pb.querySelector(sel); if (el) el.focus(); }
  }
  const isOpen = () => panel.classList.contains('open');
  function togglePanel(open) {
    panel.classList.toggle('open', open); bSet.setAttribute('aria-expanded', open); bSet.classList.toggle('act', open);
    if (open) { renderTabs(); renderPanel(); later(() => { const t = tabsEl.querySelector('[aria-selected=true]'); if (t) t.focus({ preventScroll: true }); }, 50); }
    else inp.focus({ preventScroll: true });
  }
  function set(k, v, silent) {
    S[k] = v; S = cleanSettings(S); local.set('ketik:settings', S);
    if (['paper', 'ink', 'warmth', 'bright'].includes(k)) applyLook();
    else if (k === 'sheet') { applyLook(); relayout(); }
    else if (k === 'font' || k === 'size') { (document.fonts ? document.fonts.load(`20px "${S.font}"`).catch(() => {}) : Promise.resolve()).then(relayout); }
    else if (k === 'flower') renderDeco();
    else if (k === 'amb') { ensureAudio(); startAmbience(); }
    else if (k === 'sound' || k === 'vol') { ensureAudio(); applyVolume(); updateMute(); }
    else if (k === 'forward') updateFwd();
    else if (k === 'spell') inp.spellcheck = S.spell;
    if (!silent) cb('onSettings', { ...S });
  }
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (!b) return; tab = b.dataset.tab; renderTabs(); renderPanel(); pb.scrollTop = 0; tabsEl.querySelector(`[data-tab="${tab}"]`).focus(); });
  pb.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.k) set(d.k, d.k === 'flower' ? +d.v : d.v);
    else if (d.t) set(d.t, !S[d.t]);
    else if (d.step) set('size', Math.max(14, Math.min(28, S.size + +d.step)));
    else return;
    renderPanel(b);
  });
  pb.addEventListener('input', (e) => { const r = e.target.closest('[data-r]'); if (!r) return; r.style.setProperty('--p', r.value + '%'); set(r.dataset.r, r.value / 100); });

  /* ---------- top bar ---------- */
  const bFwd = q('.k-fwd'), bMute = q('.k-mute'), bAcc = q('.k-acc'), toastEl = q('.k-toast'), stEl = q('.st');
  let tt;
  function toast(m) { toastEl.textContent = m; toastEl.classList.add('show'); clear(tt); tt = later(() => toastEl.classList.remove('show'), 3000); }
  function setStatus(ok, msg) { stEl.classList.toggle('ok', !!ok); stEl.querySelector('b').textContent = msg; }
  function updateFwd() { bFwd.classList.toggle('off', !S.forward); bFwd.setAttribute('aria-pressed', S.forward); if (S.forward) setCaret(inp.value.length); updateTarget(); }
  function updateMute() { bMute.innerHTML = S.sound ? IC.vol : IC.mute; bMute.setAttribute('aria-label', S.sound ? 'Matikan suara' : 'Nyalakan suara'); }
  function setAccount(name) {
    if (name) { bAcc.textContent = name.trim().charAt(0).toUpperCase() || '•'; bAcc.setAttribute('aria-label', `Akun ${name}`); }
    else { bAcc.innerHTML = IC.user; bAcc.setAttribute('aria-label', 'Masuk'); }
  }
  bSet.addEventListener('click', () => togglePanel(!isOpen()));
  q('.k-close').addEventListener('click', () => togglePanel(false));
  bMute.addEventListener('click', () => { set('sound', !S.sound); if (isOpen() && tab === 'sound') renderPanel(); });
  bFwd.addEventListener('click', () => { set('forward', !S.forward); if (isOpen() && tab === 'write') renderPanel(); toast(S.forward ? 'Forward only aktif: tanpa hapus, tanpa undo.' : 'Forward only mati: Backspace dan undo bisa dipakai.'); });
  q('.k-full').addEventListener('click', () => {
    try {
      if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
      const p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      if (!p) toast('Layar penuh tidak tersedia di sini.'); else p.catch(() => toast('Layar penuh tidak diizinkan di jendela ini.'));
    } catch (e) { toast('Layar penuh tidak diizinkan di jendela ini.'); }
  });
  q('.k-saveb').addEventListener('click', () => cb('onSave'));
  bAcc.addEventListener('click', () => cb('onAccount'));
  q('.k-pub').addEventListener('click', () => cb('onPublish'));

  /* ---------- input mesin tik ---------- */
  const NAV = new Set(['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown']);
  let composing = false;
  inp.addEventListener('keydown', (e) => {
    ensureAudio();
    if (e.isComposing) return;
    if (S.forward && (NAV.has(e.key) || ((e.ctrlKey || e.metaKey) && /^[zyax]$/i.test(e.key)))) { e.preventDefault(); nope(); return; }
    if (e.key === 'Enter') { e.preventDefault(); doEnter(); return; }
    if (e.key === 'Backspace' && !S.forward && inp.selectionStart === 0 && inp.selectionEnd === 0 && lines.length) { e.preventDefault(); pullBack(); }
  });
  inp.addEventListener('beforeinput', (e) => {
    if (S.forward && (/^(delete|history)/.test(e.inputType) || e.inputType === 'insertReplacementText')) { e.preventDefault(); nope(); return; }
    if (e.inputType === 'insertText') { ensureAudio(); play(e.data === ' ' ? 'space' : 'key'); pulse(); }
  });
  inp.addEventListener('compositionstart', () => { composing = true; });
  inp.addEventListener('compositionend', () => { composing = false; processInput(); });
  inp.addEventListener('input', () => { if (!composing) processInput(); });
  inp.addEventListener('paste', (e) => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text'); if (t) insertText(t); });
  inp.addEventListener('pointerdown', (e) => { if (S.forward) { e.preventDefault(); inp.focus({ preventScroll: true }); } });
  const onSel = () => {
    if (document.activeElement !== inp) return;
    if (S.forward) { const L = inp.value.length; if (inp.selectionStart !== L || inp.selectionEnd !== L) setCaret(L); }
    updateTarget();
  };
  const onDocKey = (e) => {
    if (e.key === 'Escape') { if (isOpen()) togglePanel(false); return; }
    if (e.target !== inp && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('.k-panel,.kt-dlg,input,textarea,select')) inp.focus({ preventScroll: true });
  };
  const onClick = (e) => { if (!e.target.closest('.k-top,.k-panel,.kt-dlg')) inp.focus({ preventScroll: true }); };
  const onVis = () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); };
  let rt; const onResize = () => { clear(rt); rt = later(relayout, 120); };
  document.addEventListener('selectionchange', onSel);
  document.addEventListener('keydown', onDocKey);
  document.addEventListener('visibilitychange', onVis);
  root.addEventListener('pointerdown', ensureAudio, { passive: true });
  root.addEventListener('click', onClick);
  addEventListener('resize', onResize);
  if (window.visualViewport) visualViewport.addEventListener('resize', onResize);

  /* ---------- mulai ---------- */
  applyLook(); updateFwd(); updateMute(); setAccount(null); inp.spellcheck = !!S.spell;
  measure(); loadText(opts.text || ''); hintsShown = !hasText(); renderDeco(); updateTarget();
  raf = requestAnimationFrame(frame);
  inp.focus({ preventScroll: true });
  if (document.fonts) Promise.all(FONTS.map((f) => document.fonts.load(`20px "${f}"`))).catch(() => {}).then(relayout);

  return {
    getText, getSettings: () => ({ ...S }), wordCount: () => countWords(getText()),
    lineCount: () => lines.length + 1,
    load(text, settings) {
      if (settings) { S = cleanSettings(settings); local.set('ketik:settings', S); applyLook(); updateFwd(); updateMute(); inp.spellcheck = !!S.spell; if (ac) { applyVolume(); startAmbience(); } }
      measure(); loadText(text || ''); hintsShown = !hasText(); rebuild(); renderDeco(); lampX = targetX; lastKey = ''; place();
      if (isOpen()) renderPanel();
    },
    setStatus, toast, setAccount,
    focus: () => inp.focus({ preventScroll: true }),
    destroy() {
      alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers.clear();
      stopAmbience(); if (ac) { const c = ac; setTimeout(() => c.close().catch(() => {}), 1000); }
      document.removeEventListener('selectionchange', onSel); document.removeEventListener('keydown', onDocKey); document.removeEventListener('visibilitychange', onVis);
      removeEventListener('resize', onResize); if (window.visualViewport) visualViewport.removeEventListener('resize', onResize);
      root.remove();
    },
  };
}
