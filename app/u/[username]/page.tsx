import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getProfile } from '@/lib/queries';
import Desk, { SHEET_TEXTURE } from '@/components/Desk';
import { formatDate, postPath, readingMinutes, snippet } from '@/lib/site';
import type { Post } from '@/lib/types';

type Params = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await getProfile((await params).username);
  if (!p) return { title: 'Tidak ditemukan' };
  const name = p.display_name || p.username;
  return { title: `${name} (@${p.username})`, description: p.bio || `Tulisan ${name} di Ketik.`, alternates: { canonical: `/@${p.username}` } };
}

export default async function ProfilePage({ params }: Params) {
  const profile = await getProfile((await params).username);
  if (!profile) notFound();
  const supabase = await createClient();
  const { data } = await supabase.from('posts')
    .select('id,title,subtitle,slug,content,word_count,tags,published_at,status')
    .eq('author_id', profile.id).eq('status', 'published').order('published_at', { ascending: false });
  const posts = (data as Post[]) || [];
  const name = profile.display_name || profile.username;

  return (
    <>
      <Desk />
      <header className="bar">
        <a className="logo" href="/">Ketik</a>
        <nav className="nav"><a className="btn" href="/">Tulis di Ketik</a></nav>
      </header>
      <main className="wrap">
        <div style={{ display: 'flex', gap: 18, alignItems: 'center', marginTop: 10, flexWrap: 'wrap' }}>
          <div aria-hidden="true" style={{ width: 76, height: 76, borderRadius: '50%', background: '#ebe3d1', color: '#211d1a', display: 'grid', placeItems: 'center', font: '700 34px "Courier Prime", monospace', boxShadow: '0 8px 18px rgba(0,0,0,.3)' }}>
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="h1" style={{ margin: 0 }}>{name}</h1>
            <p style={{ margin: '4px 0 0', color: 'rgba(244,237,226,.7)', font: '16px "Courier Prime", monospace' }}>@{profile.username}</p>
          </div>
        </div>
        {profile.bio && <p className="lead" style={{ marginTop: 18, maxWidth: 620 }}>{profile.bio}</p>}
        <div className="sect"><h2>Tulisan</h2><span>{posts.length} terbit</span></div>
        {posts.length ? (
          <div className="sheets">
            {posts.map((p) => (
              <a className="sheet" key={p.id} href={postPath(profile.username, p.slug!)} style={SHEET_TEXTURE}>
                <h3>{p.title}</h3>
                <p>{p.subtitle || snippet(p.content, 170)}</p>
                <div className="meta">
                  <span>{formatDate(p.published_at)}</span>
                  <span>{readingMinutes(p.word_count)} menit baca</span>
                  {p.tags.map((t) => <span className="tag" key={t}>#{t}</span>)}
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="empty">Belum ada tulisan yang terbit.</div>
        )}
      </main>
    </>
  );
}
