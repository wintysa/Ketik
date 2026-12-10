import { mountKetik } from '../lib/ketik-engine.js';
import { FONT_HREF } from '../lib/look.js';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};
const draft = store.get('ketik:draft', null);
let t;
const save = () => { clearTimeout(t); const ok = store.set('ketik:draft', { text: api.getText(), at: Date.now() }); api.setStatus(ok, ok ? 'Tersimpan' : 'Gagal menyimpan'); return ok; };
const api = mountKetik(document.getElementById('app'), {
  text: draft && typeof draft.text === 'string' ? draft.text : '',
  onChange() { api.setStatus(false, 'Belum disimpan'); clearTimeout(t); t = setTimeout(save, 1500); },
  onSave() { api.toast(save() ? 'Tersimpan di perangkat ini.' : 'Gagal menyimpan: penyimpanan browser tidak tersedia.'); },
  onAccount() { api.toast('Login tersedia di versi aplikasi (Next.js + Supabase).'); },
  onPublish() { api.toast('Publish ke /@username/judul tersedia di versi aplikasi.'); },
});
api.setStatus(!!draft, draft ? 'Tersimpan' : 'Belum disimpan');
addEventListener('beforeunload', save);
void FONT_HREF;
