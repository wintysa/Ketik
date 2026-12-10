'use client';

import { useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { SHEET_TEXTURE } from './Desk';
import { firstLine, formatDate, postPath, snippet } from '@/lib/site';
import type { Post } from '@/lib/types';

const STATUS: Record<Post['status'], [string, string]> = {
  draft: ['Draf', ''], published: ['Terbit', 'pub'], unlisted: ['Unlisted', 'unl'],
};

export default function MyPosts({ posts: initial, username }: { posts: Post[]; username: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [posts, setPosts] = useState(initial);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [err, setErr] = useState('');

  async function remove(id: string) {
    setErr('');
    const { error } = await supabase.from('posts').delete().eq('id', id);
    if (error) { setErr('Gagal menghapus. Coba lagi.'); return; }
    setPosts((p) => p.filter((x) => x.id !== id));
    setConfirm(null);
  }

  const drafts = posts.filter((p) => p.status === 'draft');
  const live = posts.filter((p) => p.status !== 'draft');

  const card = (p: Post) => {
    const [label, cls] = STATUS[p.status];
    const title = p.title || firstLine(p.content) || 'Kertas kosong';
    return (
      <article className="sheet" key={p.id} style={SHEET_TEXTURE}>
        <h3>{snippet(title, 90)}</h3>
        {(p.subtitle || p.content) && <p>{snippet(p.subtitle || p.content.replace(firstLine(p.content), ''), 150) || ' '}</p>}
        <div className="meta">
          <span className={`badge ${cls}`}>{label}</span>
          <span>{p.word_count.toLocaleString('id-ID')} kata</span>
          <span>Diubah {formatDate(p.updated_at)}</span>
          {p.tags.map((t) => <span className="tag" key={t}>#{t}</span>)}
        </div>
        <div className="acts">
          <a className="btn sm pri" href={`/?id=${p.id}`}>Lanjut menulis</a>
          {p.status !== 'draft' && p.slug && <a className="btn sm" href={postPath(username, p.slug)}>Lihat halaman</a>}
          {confirm === p.id ? (
            <>
              <button className="btn sm warn" type="button" onClick={() => remove(p.id)}>Ya, hapus permanen</button>
              <button className="btn sm" type="button" onClick={() => setConfirm(null)}>Batal</button>
            </>
          ) : (
            <button className="btn sm warn" type="button" onClick={() => setConfirm(p.id)}>Hapus</button>
          )}
        </div>
      </article>
    );
  };

  return (
    <>
      {err && <p className="msg err" role="alert">{err}</p>}
      <div className="sect"><h2>Terbit</h2><span>{live.length} tulisan</span></div>
      {live.length ? <div className="sheets">{live.map(card)}</div> : <div className="empty">Belum ada yang terbit. Buka draf, lalu tekan tombol bagikan di kanan atas.</div>}
      <div className="sect"><h2>Draf</h2><span>{drafts.length} kertas</span></div>
      {drafts.length ? <div className="sheets">{drafts.map(card)}</div> : <div className="empty">Belum ada draf. <a href="/?new=1">Mulai menulis</a>.</div>}
    </>
  );
}
