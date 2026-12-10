import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Desk from '@/components/Desk';
import ProfileForm from '@/components/ProfileForm';
import MyPosts from '@/components/MyPosts';
import type { Post, Profile } from '@/lib/types';

export const metadata: Metadata = { title: 'Tulisanku' };
export const dynamic = 'force-dynamic';

export default async function MePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/me');
  const [{ data: profile }, { data: posts }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('posts').select('*').eq('author_id', user.id).order('updated_at', { ascending: false }),
  ]);
  const p = profile as Profile;
  const list = ((posts as Post[]) || []).map((x) => ({ ...x, content: x.content.slice(0, 400) }));

  return (
    <>
      <Desk />
      <header className="bar">
        <a className="logo" href="/">Ketik</a>
        <nav className="nav">
          <a className="btn ghost" href={`/@${p.username}`}>Profil publik</a>
          <a className="btn pri" href="/?new=1">Tulis baru</a>
          <form action="/auth/signout" method="post"><button className="btn" type="submit">Keluar</button></form>
        </nav>
      </header>
      <main className="wrap">
        <h1 className="h1">Tulisanku</h1>
        <p className="lead">Masuk sebagai {user.email}. Semua kertas yang pernah kamu ketik ada di sini.</p>
        <MyPosts posts={list} username={p.username} />
        <div className="sect"><h2>Profil</h2><span>Tampil di /@{p.username}</span></div>
        <ProfileForm profile={p} />
      </main>
    </>
  );
}
