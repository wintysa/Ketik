'use client';

import { useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/lib/types';

export default function ProfileForm({ profile }: { profile: Profile }) {
  const supabase = useMemo(() => createClient(), []);
  const [username, setUsername] = useState(profile.username);
  const [name, setName] = useState(profile.display_name);
  const [bio, setBio] = useState(profile.bio);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(u)) { setMsg({ ok: false, text: 'Username 3–24 karakter: huruf kecil, angka, atau garis bawah.' }); return; }
    setBusy(true); setMsg(null);
    const { error } = await supabase.from('profiles').update({ username: u, display_name: name.trim().slice(0, 60), bio: bio.trim().slice(0, 280) }).eq('id', profile.id);
    setBusy(false);
    if (error) { setMsg({ ok: false, text: error.code === '23505' ? 'Username itu sudah dipakai.' : 'Gagal menyimpan profil.' }); return; }
    setUsername(u);
    setMsg({ ok: true, text: u !== profile.username ? 'Tersimpan. Link tulisan lamamu ikut berubah ke username baru.' : 'Profil tersimpan.' });
  }

  return (
    <form className="card" onSubmit={submit}>
      <div className="field">
        <label htmlFor="un">Username</label>
        <div className="prefix"><span>@</span><input id="un" className="input" value={username} maxLength={24} onChange={(e) => setUsername(e.target.value)} autoCapitalize="none" spellCheck={false} /></div>
      </div>
      <div className="field">
        <label htmlFor="dn">Nama tampilan</label>
        <input id="dn" className="input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="bio">Bio</label>
        <textarea id="bio" className="input" value={bio} maxLength={280} onChange={(e) => setBio(e.target.value)} />
        <small>{bio.length}/280</small>
      </div>
      <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Menyimpan…' : 'Simpan profil'}</button>
      {msg && <p className={`msg ${msg.ok ? 'ok' : 'err'}`} role="status">{msg.text}</p>}
    </form>
  );
}
