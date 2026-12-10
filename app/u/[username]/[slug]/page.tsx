import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPost } from '@/lib/queries';
import Reader from '@/components/Reader';
import { postPath, snippet } from '@/lib/site';

type Params = { params: Promise<{ username: string; slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username, slug } = await params;
  const r = await getPost(username, slug);
  if (!r) return { title: 'Tidak ditemukan' };
  const { post, profile } = r;
  const description = post.subtitle || snippet(post.content, 180);
  const name = profile.display_name || profile.username;
  return {
    title: post.title,
    description,
    authors: [{ name, url: `/@${profile.username}` }],
    alternates: { canonical: postPath(profile.username, post.slug!) },
    robots: post.status === 'published' ? undefined : { index: false, follow: false },
    openGraph: { type: 'article', title: post.title, description, url: postPath(profile.username, post.slug!), publishedTime: post.published_at ?? undefined, authors: [name], tags: post.tags, siteName: 'Ketik' },
    twitter: { card: 'summary', title: post.title, description },
  };
}

export default async function PostPage({ params }: Params) {
  const { username, slug } = await params;
  const r = await getPost(username, slug);
  if (!r) notFound();
  return <Reader post={r.post} profile={r.profile} isOwner={r.isOwner} />;
}
