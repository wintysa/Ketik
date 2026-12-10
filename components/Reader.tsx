'use client';

import { useEffect, useRef } from 'react';
import { cleanSettings, computeLook, CONE_PATH, CONE_TIP, PAPER_TEXTURE } from '@/lib/look.js';
import { formatDate, readingMinutes } from '@/lib/site';
import type { Post, Profile } from '@/lib/types';

// Halaman baca: tulisan tampil sebagai kertas di meja gelap.
// Lampu diam di rel bawah; paragraf yang masuk ke cahaya menyala, sisanya meredup.
export default function Reader({ post, profile, isOwner }: { post: Post; profile: Profile; isOwner: boolean }) {
  const S = cleanSettings(post.settings);
  const L = computeLook(S);
  const root = useRef<HTMLDivElement>(null);
  const name = profile.display_name || profile.username;
  const paras = post.content.replace(/\r\n?/g, '\n').split('\n');

  useEffect(() => {
    const el = root.current!;
    el.classList.add('rd-js');
    const fit = () => {
      const s = Math.max(0.55, Math.min(1.1, (innerHeight * 0.8 - 56) / 560));
      el.style.setProperty('--s', s.toFixed(3));
    };
    fit();
    addEventListener('resize', fit);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting)),
      { rootMargin: '-12% 0px -36% 0px' },
    );
    el.querySelectorAll('[data-p]').forEach((p) => io.observe(p));
    return () => { io.disconnect(); removeEventListener('resize', fit); };
  }, []);

  const vars = {
    '--ink': L.ink, '--lit': L.lit, '--glow': L.glow, '--deskc': L.desk,
    '--font': `"${S.font}", "Courier New", monospace`, '--fs': `${S.size}px`,
  } as React.CSSProperties;

  return (
    <div className="rd" ref={root} style={vars}>
      <style>{`
.rd{min-height:100vh;color:var(--ink)}
.rd .rd-glow{position:fixed;left:50%;bottom:calc(8vh + 56px);width:0;height:0;z-index:-3;pointer-events:none}
.rd .rd-glow svg{position:absolute;left:-${CONE_TIP.x}px;top:-${CONE_TIP.y}px;overflow:visible;color:var(--lit);opacity:var(--glow);transform-origin:${CONE_TIP.x}px ${CONE_TIP.y}px;transform:scale(var(--s,1))}
.rd .desk{z-index:-4}
.rd-col{max-width:calc(65ch + 40px);margin:0 auto;padding:6vh 20px 60vh;font:var(--fs)/2.15 var(--font);font-variant-ligatures:none}
.rd-js [data-p]{opacity:.3;transition:opacity .6s ease}
.rd-js [data-p].lit{opacity:1}
.rd-title{font:700 clamp(28px,4.4vw,42px)/1.15 var(--font);margin:0 0 12px;text-wrap:balance}
.rd-sub{font-size:1.1em;line-height:1.6;margin:0 0 22px;color:color-mix(in srgb,var(--ink) 78%,transparent)}
.rd-by{display:flex;gap:12px;align-items:center;font:14px/1.4 "Inter",sans-serif;margin:0 0 7vh;flex-wrap:wrap}
.rd-by .av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--ink);color:var(--lit);font:700 18px var(--font);flex:none}
.rd-by a{font-weight:600;text-decoration:none}
.rd-by span{opacity:.75}
.rd-p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.rd-gap{height:1.1em}
.rd-end{margin-top:8vh;font:14px/1.6 "Inter",sans-serif;display:grid;gap:14px;justify-items:start}
.rd-end .tags{display:flex;flex-wrap:wrap;gap:8px}
.rd-end .tags span{border:1px solid color-mix(in srgb,var(--ink) 35%,transparent);border-radius:14px;padding:2px 12px;font-family:var(--font)}
.rd-end .fin{font-family:var(--font);letter-spacing:.3em}
.rd-end a{font-weight:600}
.rd-note{font:600 14px "Inter",sans-serif;background:#f3e3b5;color:#3b2f12;border-radius:12px;padding:10px 14px;margin:0 0 24px}
.rd-rail{position:fixed;left:0;right:0;bottom:8vh;height:14px;z-index:5;background:linear-gradient(#7a828c,#30353c 38%,#14171a 68%,#454b53);box-shadow:0 7px 12px rgba(0,0,0,.4)}
.rd-rail::before,.rd-rail::after{content:"";position:absolute;top:-6px;width:16px;height:26px;border-radius:5px;background:linear-gradient(90deg,#16181b,#3f444b,#16181b)}
.rd-rail::before{left:6px}.rd-rail::after{right:6px}
.rd-lamp{position:fixed;left:50%;bottom:calc(8vh - 18px);width:120px;height:50px;margin-left:-60px;z-index:6;border-radius:26px;background:linear-gradient(#fffefb,#f1ece4 55%,#d6cdbf);box-shadow:0 10px 18px rgba(0,0,0,.42),inset 0 -4px 7px rgba(0,0,0,.09),inset 0 2px 1px #fff;display:flex;gap:10px;justify-content:center;align-items:center}
.rd-lamp::before{content:"";position:absolute;left:50%;top:-31px;width:4px;height:32px;margin-left:-2px;background:#2f2925}
.rd-lamp::after{content:"";position:absolute;left:50%;top:-31px;width:26px;height:5px;margin-left:-13px;border-radius:2px;background:#2f2925}
.rd-lamp i{width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#c9ffcc,#4fcb5c 60%);box-shadow:0 0 9px #5fd068}
.rd-lamp i:last-child{background:#2b2622;box-shadow:inset 0 1px 2px rgba(0,0,0,.7)}
.rd .bar{position:sticky;top:0;background:linear-gradient(var(--deskc) 60%,transparent)}
@media (max-width:600px){.rd-col{font-size:max(16px,calc(var(--fs) * .9))}.rd-rail{bottom:5vh}.rd-lamp{bottom:calc(5vh - 18px)}.rd .rd-glow{bottom:calc(5vh + 56px)}}
`}</style>
      <div className="desk" style={{ background: L.desk }} aria-hidden="true" />
      <div className="rd-glow" aria-hidden="true">
        <svg viewBox={`0 0 ${CONE_TIP.w} ${CONE_TIP.h}`} width={CONE_TIP.w} height={CONE_TIP.h}>
          <defs>
            <radialGradient id="rd-lg" gradientUnits="userSpaceOnUse" cx={CONE_TIP.x} cy={CONE_TIP.y} r="560">
              <stop offset="0" stopColor="currentColor" /><stop offset=".55" stopColor="currentColor" stopOpacity=".86" />
              <stop offset=".85" stopColor="currentColor" stopOpacity=".38" /><stop offset="1" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
            <filter id="rd-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" /></filter>
            <filter id="rd-spill" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="60" /></filter>
          </defs>
          <ellipse cx="600" cy="450" rx="460" ry="240" fill="currentColor" opacity=".16" filter="url(#rd-spill)" />
          <path d={CONE_PATH} fill="url(#rd-lg)" filter="url(#rd-soft)" />
        </svg>
      </div>
      <div className="desk-tex" style={{ backgroundImage: PAPER_TEXTURE }} aria-hidden="true" />
      <div className="desk-vig" aria-hidden="true" />

      <header className="bar">
        <a className="logo" href="/">Ketik</a>
        <nav className="nav">
          {isOwner && <a className="btn ghost" href={`/?id=${post.id}`}>Edit</a>}
          <a className="btn" href="/">Tulis di Ketik</a>
        </nav>
      </header>

      <article className="rd-col">
        {isOwner && post.status === 'draft' && <p className="rd-note">Ini masih draf. Hanya kamu yang bisa melihat halaman ini.</p>}
        {isOwner && post.status === 'unlisted' && <p className="rd-note">Unlisted: hanya bisa dibuka lewat link, tidak tampil di profilmu.</p>}
        <h1 className="rd-title" data-p>{post.title}</h1>
        {post.subtitle && <p className="rd-sub" data-p>{post.subtitle}</p>}
        <div className="rd-by" data-p>
          <span className="av" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
          <div>
            <a href={`/@${profile.username}`}>{name}</a><br />
            <span>{formatDate(post.published_at)} · {readingMinutes(post.word_count)} menit baca</span>
          </div>
        </div>
        {paras.map((t, i) => (t.trim() ? <p className="rd-p" data-p key={i}>{t}</p> : <div className="rd-gap" key={i} />))}
        <footer className="rd-end" data-p>
          <span className="fin">* * *</span>
          {post.tags.length > 0 && <div className="tags">{post.tags.map((t) => <span key={t}>#{t}</span>)}</div>}
          <span>Ditulis oleh <a href={`/@${profile.username}`}>{name}</a> di Ketik.</span>
        </footer>
      </article>

      <div className="rd-rail" aria-hidden="true" />
      <div className="rd-lamp" aria-hidden="true"><i /><i /><i /></div>
    </div>
  );
}
