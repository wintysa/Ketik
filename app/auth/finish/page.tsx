'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import Desk from '@/components/Desk';

// Menyelesaikan login dari link email (token di bagian "#" alamat).
export default function FinishLogin() {
  const [msg, setMsg] = useState('Sedang masuk…');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);
    let next = query.get('next') || '/';
    if (!next.startsWith('/') || next.startsWith('//')) next = '/';
    const accessToken = hash.get('access_token');
    const refreshToken = hash.get('refresh_token');
    const err = hash.get('error_description') || query.get('error_description');
    window.history.replaceState(null, '', '/auth/finish');
    if (!accessToken || !refreshToken) {
      setFailed(true);
      setMsg(err ? `Gagal masuk: ${err.replace(/\+/g, ' ')}` : 'Link masuk tidak valid atau sudah kedaluwarsa.');
      return;
    }
    createClient().auth.setSession({ access_token: accessToken, refresh_token: refreshToken }).then(({ error }) => {
      if (error) { setFailed(true); setMsg('Gagal masuk: ' + error.message); }
      else window.location.replace(next);
    });
  }, []);

  return (
    <>
      <Desk />
      <header className="bar"><a className="logo" href="/">Ketik</a></header>
      <main className="wrap" style={{ maxWidth: 460 }}>
        <h1 className="h1">{failed ? 'Belum berhasil masuk' : 'Sebentar…'}</h1>
        <p className="lead">{msg}</p>
        {failed && <a className="btn pri" href="/login">Minta link baru</a>}
      </main>
    </>
  );
}
