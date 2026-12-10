import Desk from '@/components/Desk';

export default function NotFound() {
  return (
    <>
      <Desk />
      <header className="bar"><a className="logo" href="/">Ketik</a></header>
      <main className="wrap">
        <h1 className="h1">Kertas ini tidak ditemukan</h1>
        <p className="lead">Mungkin tulisannya sudah dijadikan draf lagi, atau alamatnya berubah.</p>
        <a className="btn pri" href="/">Mulai menulis</a>
      </main>
    </>
  );
}
