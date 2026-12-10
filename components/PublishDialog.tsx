'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { firstLine, postPath, slugify } from '@/lib/site';
import type { Post, Profile } from '@/lib/types';

function parseTags(s: string): string[] {
  const out: string[] = [];
  for (const raw of s.split(',')) {
    const t = raw.replace(/#/g, '').trim().toLowerCase().replace(/\s+/g, '-').slice(0, 24);
    if (t && !out.includes(t)) out.push(t);
  }
  return out.slice(0, 5);
}

export default function PublishDialog({ post, profile, onClose }: {
  post: Post;
  profile: Profile;
  onClose: (updated?: Post) => void;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [title, setTitle] = useState(post.title || firstLine(post.content).slice(0, 120));
  const [subtitle, setSubtitle] = useState(post.subtitle || '');
  const [tags, setTags] = useState((post.tags || []).join(', '));
  const [vis, setVis] = useState<'published' | 'unlisted'>(post.status === 'unlisted' ? 'unlisted' : 'published');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState<Post | null>(null);
  const [copied, setCopied] = useState(false);
  const first = useRef<HTMLInputElement>(null);
  const isLive = post.status !== 'draft';
  const tagList = parseTags(tags);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(done ?? undefined); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onClose, done]);

  async function uniqueSlug(base: string): Promise<string> {
    const { data } = await supabase.from('posts').select('slug').eq('author_id', post.author_id).like('slug', `${base}%`);
    const taken = new Set((data || []).map((r: { slug: string | null }) => r.slug));
    if (!taken.has(base)) return base;
    for (let i = 2; i < 500; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
    return `${base}-${Date.now().toString(36)}`;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setErr('Judul wajib diisi.'); return; }
    setBusy(true); setErr('');
    const slug = post.slug || (await uniqueSlug(slugify(title)));
    const { data, error } = await supabase.from('posts').update({
      title: title.trim().slice(0, 160),
      subtitle: subtitle.trim().slice(0, 240),
      tags: tagList,
      status: vis,
      slug,
      published_at: post.published_at || new Date().toISOString(),
    }).eq('id', post.id).select('*').single();
    setBusy(false);
    if (error || !data) { setErr(error?.code === '23505' ? 'Alamat tulisan bentrok, coba ubah judulnya.' : 'Gagal menerbitkan. Coba lagi.'); return; }
    setDone(data as Post);
  }

  async function unpublish() {
    setBusy(true); setErr('');
    const { data, error } = await supabase.from('posts').update({ status: 'draft' }).eq('id', post.id).select('*').single();
    setBusy(false);
    if (error || !data) { setErr('Gagal mengubah ke draf.'); return; }
    onClose(data as Post);
  }

  const url = done?.slug ? `${location.origin}${postPath(profile.username, done.slug)}` : '';

  return (
    <div className="kt-dlg" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(done ?? undefined); }}>
      <div className="kt-box" role="dialog" aria-modal="true" aria-labelledby="pub-t">
        {done ? (
          <>
            <h2 id="pub-t">{isLive ? 'Diperbarui' : 'Sudah terbit'}</h2>
            <p className="sub">
              {done.status === 'unlisted'
                ? 'Tulisanmu bisa dibuka siapa saja yang punya link ini, tapi tidak muncul di profilmu.'
                : 'Tulisanmu sekarang tampil di profilmu dan bisa dibuka siapa saja.'}
              {' '}Perubahan yang kamu ketik setelah ini langsung ikut tampil.
            </p>
            <div className="linkbox">
              <code>{url}</code>
              <button className="btn sm" type="button" onClick={() => {
                navigator.clipboard.writeText(url).then(() => setCopied(true), () => setCopied(false));
              }}>{copied ? 'Disalin' : 'Salin'}</button>
            </div>
            <div className="kt-acts">
              <a className="btn" href={postPath(profile.username, done.slug!)} target="_blank" rel="noopener">Buka halaman</a>
              <button className="btn pri" type="button" onClick={() => onClose(done)}>Kembali menulis</button>
            </div>
          </>
        ) : (
          <form onSubmit={submit}>
            <h2 id="pub-t">{isLive ? 'Perbarui terbitan' : 'Terbitkan tulisan'}</h2>
            <p className="sub">Tampil sebagai kertas, dengan kertas, tinta, dan font pilihanmu.</p>
            <div className="field">
              <label htmlFor="pt">Judul</label>
              <input id="pt" ref={first} className="input" value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} required />
              {!post.slug && <small>Alamat: /@{profile.username}/{slugify(title || 'tulisan')}</small>}
            </div>
            <div className="field">
              <label htmlFor="ps">Subjudul <small>(opsional)</small></label>
              <input id="ps" className="input" value={subtitle} maxLength={240} onChange={(e) => setSubtitle(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="pg">Tag <small>(maks. 5, pisahkan dengan koma)</small></label>
              <input id="pg" className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="puisi, catatan, kuliah" />
              {tagList.length > 0 && <div className="chips">{tagList.map((t) => <span className="chip" key={t}>#{t}</span>)}</div>}
            </div>
            <div className="seg" role="radiogroup" aria-label="Visibilitas">
              <label><input type="radio" name="vis" checked={vis === 'published'} onChange={() => setVis('published')} /><span><b>Publik</b><small>Tampil di profilmu</small></span></label>
              <label><input type="radio" name="vis" checked={vis === 'unlisted'} onChange={() => setVis('unlisted')} /><span><b>Unlisted</b><small>Hanya lewat link</small></span></label>
            </div>
            {err && <p className="msg err" role="alert">{err}</p>}
            <div className="kt-acts">
              {isLive && <button className="btn" type="button" disabled={busy} onClick={unpublish}>Jadikan draf</button>}
              <button className="btn" type="button" onClick={() => onClose()}>Batal</button>
              <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Menyimpan…' : isLive ? 'Perbarui' : 'Terbitkan'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
