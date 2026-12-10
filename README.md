# Ketik

Web menulis ala mesin tik: kertas di bawah lampu meja, lalu terbitkan tulisanmu seperti di Medium.

- **Editor** (`/`): lampu di rel mengikuti baris, bel, carriage return, mode Forward only, dan panel pengaturan.
- **Login** (`/login`): lewat link email (magic link) atau Google.
- **Auto-save**: draf tersimpan ke akun tiap 1,5 detik. Kalau belum login, tersimpan di perangkat dan pindah ke akun setelah login.
- **Tulisanku** (`/me`): daftar draf dan tulisan terbit, edit profil.
- **Publish**: judul, subjudul, tag, Publik/Unlisted, ke alamat `/@username/judul-tulisan`.
- **Halaman baca**: tulisan tampil sebagai kertas dengan tampilan pilihan penulis. Lampu menyorot paragraf yang sedang dibaca.
- **Profil** (`/@username`).

Database Supabase (proyek **ketik**, `lrdnrgkecdzdocsliwlh`) sudah disiapkan: tabel `profiles`, `posts`, `claps`, `bookmarks`, Row Level Security, dan pembuatan profil otomatis saat daftar. Isinya tercatat di `supabase/migrations/0001_init.sql`.

## Coba di komputer sendiri

Perlu Node.js 20 ke atas.

```bash
npm install
cp .env.example .env.local   # isinya sudah benar untuk proyek "ketik"
npm run dev
```

Buka http://localhost:3000.

## Deploy ke Vercel (gratis)

1. Upload folder ini ke repo GitHub baru (tanpa `node_modules` dan `.next`).
2. Di https://vercel.com: **Add New → Project**, pilih repo itu. Framework otomatis terdeteksi sebagai Next.js.
3. Di **Environment Variables**, isi tiga variabel dari `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXT_PUBLIC_SITE_URL`: alamat Vercel-mu, misalnya `https://ketik-kamu.vercel.app`. Kalau belum tahu, kosongkan dulu, lalu isi dan deploy ulang setelah alamatnya muncul.
4. Klik **Deploy**.

Alternatif tanpa GitHub: `npm i -g vercel`, lalu jalankan `vercel` di folder ini.

## Wajib: atur alamat login di Supabase

Tanpa langkah ini, link login dari email akan mengarah ke `localhost`.

Buka Supabase → proyek **ketik** → **Authentication → URL Configuration**:

- **Site URL**: `https://ketik-kamu.vercel.app` (alamat Vercel-mu)
- **Redirect URLs**: tambahkan
  - `https://ketik-kamu.vercel.app/auth/callback`
  - `http://localhost:3000/auth/callback`

## Login Google (opsional)

Supabase → **Authentication → Sign In / Providers → Google**. Isi Client ID dan Secret dari Google Cloud Console (OAuth client tipe *Web application*), dengan redirect URI `https://lrdnrgkecdzdocsliwlh.supabase.co/auth/v1/callback`. Selama belum diaktifkan, tombol Google menampilkan pesan dan login email tetap jalan.

## Catatan

- Email bawaan Supabase dibatasi beberapa email per jam. Untuk banyak pengguna, sambungkan SMTP sendiri di **Authentication → Emails**.
- Link login harus dibuka di browser yang sama dengan tempat meminta link.
- Tulisan yang sudah terbit tetap bisa diedit, dan perubahannya langsung tampil.
- Tahap 5 berikutnya: feed/explore, tepuk, bookmark, ekspor PNG/PDF, dan gambar preview link. Tabel `claps` dan `bookmarks` sudah siap.

## Struktur

```
app/                  halaman (editor, login, me, profil, halaman baca)
components/           EditorApp, PublishDialog, Reader, dll.
lib/ketik-engine.js   mesin editor mesin tik (tanpa React)
lib/look.js           palet kertas/tinta/lampu, dipakai editor & halaman baca
artifact/             versi coba satu file (tanpa login) untuk Claude
```
