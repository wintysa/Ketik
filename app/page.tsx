import EditorApp from '@/components/EditorApp';

export default async function Home({ searchParams }: { searchParams: Promise<{ id?: string; new?: string }> }) {
  const sp = await searchParams;
  return <EditorApp key={sp.id || (sp.new ? 'new' : 'home')} postId={sp.id} fresh={!!sp.new} />;
}
