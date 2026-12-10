import type { Metadata } from 'next';
import Desk from '@/components/Desk';
import LoginForm from '@/components/LoginForm';

export const metadata: Metadata = { title: 'Masuk' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith('/') && !sp.next.startsWith('//') ? sp.next : '/';
  return (
    <>
      <Desk />
      <header className="bar"><a className="logo" href="/">Ketik</a></header>
      <main className="wrap" style={{ maxWidth: 460 }}>
        <h1 className="h1">Masuk ke Ketik</h1>
        <p className="lead">Supaya tulisanmu tersimpan di akun dan bisa diterbitkan. Draf yang sudah kamu ketik di perangkat ini ikut dipindahkan.</p>
        <LoginForm next={next} failed={!!sp.error} />
      </main>
    </>
  );
}
