'use client';

import { useMemo, useState } from 'react';
import { createClient as createPlainClient } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

export default function LoginForm({ next, failed }: { next: string; failed: boolean }) {
  const supabase = useMemo(() => createClient(), []);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [err, setErr] = useState(failed ? 'Link masuk tidak valid atau sudah kedaluwarsa. Minta link baru.' : '');
  const redirectTo = () => `${location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();
    setErr(''); setState('sending');
    // Alur "implicit": link di email bisa dibuka di browser/perangkat mana pun.
    const otp = createPlainClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { flowType: 'implicit', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error } = await otp.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirectTo() } });
    if (error) {
      setState('idle');
      setErr(error.status === 429 ? 'Terlalu banyak permintaan. Tunggu beberapa menit lalu coba lagi.' : 'Gagal mengirim link: ' + error.message);
      return;
    }
    setState('sent');
  }

  async function google() {
    setErr('');
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectTo() } });
    if (error) setErr('Login Google belum diaktifkan di Supabase. Pakai email dulu.');
  }

  if (state === 'sent') {
    return (
      <div className="card">
        <h2>Cek emailmu</h2>
        <p style={{ margin: 0 }}>Link masuk sudah dikirim ke <b>{email}</b>. Buka link itu <b>di browser ini</b> supaya langsung masuk.</p>
        <p className="msg" style={{ color: 'var(--mute)' }}>Tidak ada? Cek folder spam, atau <button className="btn sm" type="button" onClick={() => setState('idle')}>kirim ulang</button></p>
      </div>
    );
  }

  return (
    <div className="card">
      <form onSubmit={sendLink}>
        <div className="field">
          <label htmlFor="em">Email</label>
          <input id="em" className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" />
        </div>
        <button className="btn pri" type="submit" disabled={state === 'sending'} style={{ width: '100%' }}>
          {state === 'sending' ? 'Mengirim…' : 'Kirim link masuk'}
        </button>
      </form>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0', color: 'var(--mute)', fontSize: 14 }}>
        <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />atau<span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
      </div>
      <button className="btn" type="button" onClick={google} style={{ width: '100%', boxShadow: 'inset 0 0 0 1px var(--line)' }}>Masuk dengan Google</button>
      {err && <p className="msg err" role="alert">{err}</p>}
    </div>
  );
}
