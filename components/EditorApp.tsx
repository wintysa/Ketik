'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { mountKetik } from '@/lib/ketik-engine.js';
import { countWords } from '@/lib/look.js';
import type { Post, Profile } from '@/lib/types';
import PublishDialog from './PublishDialog';

type Api = ReturnType<typeof mountKetik>;
const LOCAL_KEY = 'ketik:draft';
const local = {
  get<T>(k: string, d: T): T { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* abaikan */ } },
};
const hasSettings = (s: unknown) => !!s && typeof s === 'object' && Object.keys(s as object).length > 0;

export default function EditorApp({ postId, fresh }: { postId?: string; fresh?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const apiRef = useRef<Api | null>(null);
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const [publish, setPublish] = useState<{ post: Post; profile: Profile } | null>(null);
  const st = useRef({
    userId: null as string | null,
    profile: null as Profile | null,
    postId: postId ?? null as string | null,
    post: null as Post | null,
    ready: false,
    saving: false,
    again: false,
    dirty: false,
    timer: undefined as ReturnType<typeof setTimeout> | undefined,
  });

  useEffect(() => {
    const s = st.current;
    let cancelled = false;

    async function save(manual = false): Promise<boolean> {
      clearTimeout(s.timer);
      const api = apiRef.current;
      if (!api || !s.ready) return false;
      const text = api.getText();
      const settings = api.getSettings();

      if (!s.userId) {
        const ok = local.set(LOCAL_KEY, { text, at: Date.now() });
        s.dirty = !ok;
        api.setStatus(ok, ok ? 'Tersimpan di perangkat' : 'Gagal menyimpan');
        if (manual) api.toast(ok ? 'Tersimpan di perangkat ini. Masuk supaya tersimpan ke akunmu.' : 'Gagal menyimpan: penyimpanan browser tidak tersedia.');
        return ok;
      }
      if (s.saving) { s.again = true; return true; }
      if (!s.postId && !text.trim()) { api.setStatus(false, 'Belum disimpan'); return false; }

      s.saving = true;
      s.dirty = false;
      api.setStatus(false, 'Menyimpan…');
      const row = { content: text, settings, word_count: countWords(text) };
      let error: { message: string } | null = null;
      if (!s.postId) {
        const res = await supabase.from('posts').insert({ ...row, author_id: s.userId }).select('*').single();
        error = res.error;
        if (res.data) {
          s.postId = res.data.id; s.post = res.data as Post;
          window.history.replaceState(null, '', `/?id=${res.data.id}`);
          local.del(LOCAL_KEY);
        }
      } else {
        const res = await supabase.from('posts').update(row).eq('id', s.postId).select('*').single();
        error = res.error;
        if (res.data) s.post = res.data as Post;
      }
      s.saving = false;
      if (cancelled) return !error;
      if (error) {
        s.dirty = true;
        local.set('ketik:backup', { text, at: Date.now(), postId: s.postId });
        api.setStatus(false, 'Gagal menyimpan');
        if (manual) api.toast('Gagal menyimpan ke akun. Salinan disimpan di perangkat ini.');
      } else {
        api.setStatus(true, 'Tersimpan');
        if (manual) api.toast('Tersimpan ke akunmu.');
      }
      if (s.again) { s.again = false; return save(); }
      return !error;
    }

    function queue() {
      if (!s.ready) return;
      s.dirty = true;
      apiRef.current?.setStatus(false, 'Belum disimpan');
      clearTimeout(s.timer);
      s.timer = setTimeout(() => { void save(); }, 1500);
    }

    const api = mountKetik(host.current!, {
      text: '',
      onChange: queue,
      onSettings: queue,
      onSave: () => { void save(true); },
      onAccount: async () => {
        await save();
        router.push(s.userId ? '/me' : '/login?next=' + encodeURIComponent(s.postId ? `/?id=${s.postId}` : '/'));
      },
      onPublish: async () => {
        if (!s.userId) {
          await save();
          api.toast('Masuk dulu untuk menerbitkan tulisan.');
          setTimeout(() => router.push('/login?next=' + encodeURIComponent('/')), 900);
          return;
        }
        await save();
        if (!s.postId || !s.post || !s.profile) { api.toast('Tulis sesuatu dulu sebelum menerbitkan.'); return; }
        setPublish({ post: s.post, profile: s.profile });
      },
    });
    apiRef.current = api;
    api.setStatus(false, 'Memuat…');

    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (cancelled) return;
      s.userId = user?.id ?? null;
      if (user) {
        const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single();
        if (cancelled) return;
        s.profile = (prof as Profile) ?? null;
        api.setAccount(s.profile?.display_name || s.profile?.username || user.email || 'Akun');
      }

      if (s.postId) {
        if (!user) { router.replace('/login?next=' + encodeURIComponent(`/?id=${s.postId}`)); return; }
        const { data, error } = await supabase.from('posts').select('*').eq('id', s.postId).eq('author_id', user.id).maybeSingle();
        if (cancelled) return;
        if (error || !data) {
          api.toast('Tulisan tidak ditemukan. Membuka kertas baru.');
          s.postId = null;
          window.history.replaceState(null, '', '/');
          api.load('', undefined);
          s.ready = true; api.setStatus(false, 'Belum disimpan');
          return;
        }
        s.post = data as Post;
        api.load(data.content, hasSettings(data.settings) ? data.settings : undefined);
        s.ready = true; api.setStatus(true, 'Tersimpan');
        return;
      }

      const draft = local.get<{ text?: string } | null>(LOCAL_KEY, null);
      const localText = draft && typeof draft.text === 'string' ? draft.text : '';

      if (!user) {
        api.load(fresh ? '' : localText, undefined);
        s.ready = true;
        api.setStatus(!!localText && !fresh, localText && !fresh ? 'Tersimpan di perangkat' : 'Belum disimpan');
        return;
      }

      if (localText.trim() && !fresh) {
        // Draf yang ditulis sebelum login dipindahkan ke akun.
        api.load(localText, undefined);
        s.ready = true;
        const ok = await save();
        if (ok && !cancelled) api.toast('Draf dari perangkat ini dipindahkan ke akunmu.');
        return;
      }

      if (!fresh) {
        // Lanjutkan draf terakhir.
        const { data } = await supabase.from('posts').select('*').eq('author_id', user.id).eq('status', 'draft')
          .order('updated_at', { ascending: false }).limit(1).maybeSingle();
        if (cancelled) return;
        if (data) {
          s.postId = data.id; s.post = data as Post;
          window.history.replaceState(null, '', `/?id=${data.id}`);
          api.load(data.content, hasSettings(data.settings) ? data.settings : undefined);
          s.ready = true; api.setStatus(true, 'Tersimpan');
          return;
        }
      }
      api.load('', undefined);
      s.ready = true; api.setStatus(false, 'Belum disimpan');
    })();

    const onUnload = () => {
      const a = apiRef.current;
      if (a && s.dirty && s.ready) local.set(s.userId ? 'ketik:backup' : LOCAL_KEY, { text: a.getText(), at: Date.now(), postId: s.postId });
    };
    addEventListener('beforeunload', onUnload);

    return () => {
      cancelled = true;
      removeEventListener('beforeunload', onUnload);
      clearTimeout(s.timer);
      if (s.dirty && s.ready) void save();
      api.destroy();
      apiRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div ref={host} />
      {publish && (
        <PublishDialog
          post={publish.post}
          profile={publish.profile}
          onClose={(updated) => {
            if (updated) st.current.post = updated;
            setPublish(null);
            apiRef.current?.focus();
          }}
        />
      )}
    </>
  );
}
