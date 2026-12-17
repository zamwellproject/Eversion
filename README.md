# EVERSION

**Intus Solidi, Foris Invicti** — Solid di dalam, tak terbendung di luar.

Website angkatan EVERSION dengan gaya editorial, identitas ungu-oranye, dan ruang anggota yang dilindungi.

## Stack
- Next.js App Router + TypeScript
- Motion for React
- Supabase Auth, PostgreSQL, Row Level Security, Storage
- Vercel deployment dari GitHub

## Jalankan secara lokal
1. Gunakan Node.js 20.9 atau lebih baru.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local`.
4. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari Supabase Project Settings → API.
5. Jalankan `npm run dev`, lalu buka http://localhost:3000.

Landing page publik bisa dilihat sebelum Supabase dikonfigurasi. Login, dashboard, dan admin memerlukan Supabase.

## Menyiapkan Supabase
1. Buat project Supabase.
2. Buka SQL Editor dan jalankan isi `supabase/schema.sql`.
3. Di Authentication → Providers, aktifkan Email.
4. Buat akun anggota melalui Supabase Auth (atau alur undangan yang nanti dibuat).
5. Untuk menetapkan admin pertama, ambil UUID akun dari Authentication → Users, lalu jalankan di SQL Editor:

   `update public.profiles set role = 'admin' where id = 'UUID-AKUN-ADMIN';`

   Jalankan hanya oleh pemilik project tepercaya. Jangan sediakan perubahan role melalui form publik.
6. Isi environment variables lokal dan Vercel.

### Kebijakan media
- `eversion-public`: media yang memang boleh dilihat siapa pun.
- `eversion-private`: media internal; hanya anggota aktif dapat membaca.
- `eversion-avatars`: foto profil anggota.
- Jangan unggah foto/video internal ke bucket publik. URL bucket publik dapat diakses siapa pun yang memilikinya.

SQL awal menyiapkan Row Level Security (RLS), policy Storage, dan pembatasan kolom profil. Perubahan role dan status anggota harus dilakukan lewat operasi admin sisi server yang tervalidasi atau SQL Editor, bukan update langsung dari browser.

## Deploy ke Vercel
1. Push commit ke repository GitHub `zamwellproject/Eversion`.
2. Masuk ke Vercel → Add New → Project → Import Git Repository.
3. Pilih `zamwellproject/Eversion`; biarkan Framework Preset terdeteksi sebagai Next.js.
4. Di Project Settings → Environment Variables, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Tambahkan variabel untuk Production, Preview, dan Development sesuai kebutuhan.
6. Deploy. Setiap push ke branch utama akan memicu production deployment; push ke branch lain biasanya membuat preview deployment.

### Cara kerja GitHub, Vercel, dan aset
- GitHub menyimpan source code dan riwayat commit. Perubahan kode harus di-commit dan di-push ke GitHub.
- Integrasi GitHub–Vercel menghubungkan repository ke proses build/deploy otomatis. Vercel bukan editor yang otomatis menyimpan perubahan kode ke GitHub.
- File statis seperti logo, ikon, dan ilustrasi website diletakkan di folder `public/`, lalu di-commit ke GitHub.
- Foto/video anggota sebaiknya dikelola di Supabase Storage, bukan dimasukkan ke GitHub atau folder publik Vercel.
- Jangan pernah menyimpan Supabase service-role key di variabel `NEXT_PUBLIC_*`, source frontend, atau repository. Service-role key melewati RLS dan hanya boleh dipakai di server tepercaya jika memang diperlukan.

## Struktur inti
```
app/                 Halaman dan route Next.js
components/          Komponen UI, layout, dan motion
config/              Design tokens dan konfigurasi
lib/auth/            Helper autentikasi (tahap berikutnya)
lib/permissions/     Pemeriksaan hak akses (tahap berikutnya)
lib/services/        Akses data/media (tahap berikutnya)
lib/supabase/        Supabase browser/server clients
public/              Aset statis yang boleh dipublikasikan
supabase/schema.sql  Skema database, RLS, dan Storage policies
types/               Tipe data bersama
```

## Pengembangan berikutnya
- Form edit profil anggota dan upload avatar.
- Direktori anggota dengan field publik/internal.
- Galeri privat menggunakan signed URL setelah verifikasi anggota.
- Panel admin untuk undangan anggota, perubahan role, moderasi, dan pengelolaan galeri.
- Audit log dan validasi upload (ukuran, MIME type, dan batas jumlah file).

Fitur yang belum disebut selesai di atas belum dianggap siap produksi. RLS dan policy Storage harus diuji memakai akun anon, user, dan admin sebelum data internal diunggah.
