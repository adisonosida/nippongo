# Nippongo — Aplikasi Belajar Bahasa Jepang (PWA)

Aplikasi belajar bahasa Jepang untuk penutur bahasa Indonesia. Level **JLPT N5 dan N4**: hiragana, katakana, 600 kosakata, 62 tata bahasa, 215 kanji, 194 pelajaran, 12 jenis latihan, XP, streak, hati (hearts), pencapaian, papan peringkat, dan pengulangan terjadwal (SRS). Dapat dipasang seperti aplikasi dan sebagian dapat dipakai **offline**.

> **Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · React Hook Form + Zod · Lucide · Supabase (Postgres, Auth, RLS) · PWA (manifest, service worker, IndexedDB).
> **Biaya:** seluruhnya dapat berjalan di tier gratis (Vercel Hobby + Supabase Free + GitHub). Tidak ada API berbayar.

---

## Daftar Isi

1. [Ringkasan fitur](#1-ringkasan-fitur)
2. [Kebutuhan yang harus dipasang](#2-kebutuhan-yang-harus-dipasang)
3. [Ekstrak ZIP](#3-ekstrak-zip)
4. [Install dependency](#4-install-dependency)
5. [Membuat project Supabase](#5-membuat-project-supabase)
6. [Menjalankan migration / skema database](#6-menjalankan-migration--skema-database)
7. [Menjalankan seed (data materi)](#7-menjalankan-seed-data-materi)
8. [Mengatur environment variable](#8-mengatur-environment-variable)
9. [Menjalankan secara lokal](#9-menjalankan-secara-lokal)
10. [Mengunggah ke GitHub](#10-mengunggah-ke-github)
11. [Menghubungkan ke Vercel dan deploy](#11-menghubungkan-ke-vercel-dan-deploy)
12. [Menguji PWA](#12-menguji-pwa)
13. [Memasang ke layar utama (install)](#13-memasang-ke-layar-utama-install)
14. [Membuat admin pertama](#14-membuat-admin-pertama)
15. [Error umum dan solusinya](#15-error-umum-dan-solusinya)
16. [Checklist deployment](#16-checklist-deployment)
17. [Aturan XP, hati, streak, dan SRS](#17-aturan-xp-hati-streak-dan-srs)
18. [Arsitektur singkat](#18-arsitektur-singkat)
19. [Batas tier gratis (jujur)](#19-batas-tier-gratis-jujur)
20. [Apa yang sudah diuji dan yang belum](#20-apa-yang-sudah-diuji-dan-yang-belum)
21. [Keterbatasan yang diketahui](#21-keterbatasan-yang-diketahui)
22. [Struktur folder](#22-struktur-folder)
23. [Perintah yang tersedia](#23-perintah-yang-tersedia)

---

## 1. Ringkasan fitur

**Publik:** Landing, Masuk, Daftar, Lupa Kata Sandi, Reset Kata Sandi, Tentang.

**Pengguna (16 halaman):** Dashboard, Jalur Belajar, Pelajaran, Hiragana, Katakana, Kosakata, Tata Bahasa, Kanji, Persiapan JLPT, Latihan, Review Hari Ini, Progres, Pencapaian, Papan Peringkat, Profil, Pengaturan.

**Admin (11 halaman):** Dashboard, Manajemen Pengguna (ubah peran), Kursus, Unit, Pelajaran, Latihan (dengan opsi jawaban), Kosakata, Tata Bahasa, Kanji, Pencapaian, Analitik Belajar.

**Materi (N5 + N4, ditulis untuk aplikasi ini):**

| Konten | N5 | N4 |
|---|---|---|
| Hiragana & katakana | 46 dasar + 20 dakuten + 5 handakuten + 33 youon (+ huruf tambahan katakana) | — |
| Kosakata (kanji, hiragana, romaji, arti, contoh kalimat) | 300 (15 kategori × 20) | 300 (15 kategori × 20) |
| Tata bahasa (penjelasan, rumus, 3 contoh + terjemahan, latihan) | 30 topik | 32 topik |
| Kanji (on'yomi, kun'yomi, arti, goresan, contoh kata & kalimat) | 100 | 115 |
| Teks bacaan | 6 teks | 6 teks |
| Unit / pelajaran / soal | 32 / 106 / 1.117 | 29 / 88 / 863 |

Total: **61 unit · 194 pelajaran · 1.980 soal · 8.130 opsi jawaban**. Kursus N5 dan N4 punya urutan terpisah: pelajar yang sudah menguasai N5 boleh langsung memulai N4 (kunci pelajaran hanya berlaku di dalam satu kursus). Halaman Kosakata, Tata Bahasa, dan Kanji punya filter level (Semua / N5 / N4).

**Jalur JLPT:** N5 dan N4 tersedia. **N3–N1 ditandai "belum dirilis"** dan kosong — tidak ada data palsu. Soal dalam aplikasi **bukan soal resmi JLPT**; aplikasi ini tidak berafiliasi dengan penyelenggara JLPT.

**12 jenis latihan** (satu mesin yang dapat dipakai ulang, tersimpan di database): pilihan ganda, terjemahkan Jepang→Indonesia, terjemahkan Indonesia→Jepang, isi bagian kosong, susun kata, pasangkan, mengenali hiragana, mengenali katakana, mengenali kanji, koreksi tata bahasa, membaca, dan mendengarkan (memakai suara bawaan perangkat). Setiap jawaban: diperiksa, diberi umpan balik + penjelasan, progres dan XP diperbarui oleh server.

**Gamifikasi:** XP, level, streak harian (kalender di zona waktu pengguna), hati maks. 5 dengan pemulihan tiap 30 menit + pemulihan lewat latihan, pencapaian, papan peringkat mingguan/bulanan/total.

**PWA:** manifest, ikon 192/512/maskable, service worker, halaman offline, tombol Pasang Aplikasi (Android `beforeinstallprompt` + panduan iOS), notifikasi pembaruan, pelajaran offline (IndexedDB) dan sinkronisasi saat online kembali.

---

## 2. Kebutuhan yang harus dipasang

| Perangkat | Versi | Keterangan |
|---|---|---|
| Node.js | **20.9 atau lebih baru** (disarankan 22 LTS) | https://nodejs.org |
| npm | ikut Node.js | |
| Git | terbaru | untuk GitHub/Vercel |
| Akun GitHub | gratis | |
| Akun Supabase | gratis | https://supabase.com |
| Akun Vercel | gratis (Hobby) | https://vercel.com |

Cek versi:

```bash
node -v
npm -v
git --version
```

---

## 3. Ekstrak ZIP

1. Ekstrak `Nippongo-Japanese-Learning-PWA.zip` ke folder, misalnya `C:\Proyek\nippongo` atau `~/nippongo`.
2. Buka terminal **di dalam folder hasil ekstrak** (folder yang berisi `package.json`).

> ZIP tidak memuat `node_modules`, `.next`, `.git`, file `.env` asli, maupun kredensial apa pun.

---

## 4. Install dependency

```bash
npm install
```

Selesai tanpa error berarti siap. (Dibutuhkan koneksi internet; ±1–3 menit.)

---

## 5. Membuat project Supabase

1. Masuk ke https://supabase.com/dashboard → **New project**.
2. Isi nama (mis. `nippongo`), **Database Password** (simpan di password manager; *jangan* dibagikan), pilih region terdekat (mis. **Singapore**).
3. Tunggu project selesai dibuat (±2 menit).
4. Buka **Project Settings → API**. Catat dua nilai:
   - **Project URL** → untuk `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / publishable key** → untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. ⚠️ **Jangan pernah** memakai atau menyalin `service_role` key ke aplikasi ini. Aplikasi tidak membutuhkannya, dan key itu melewati seluruh proteksi RLS.

**Pengaturan Auth (Authentication → …):**

- **Sign In / Providers → Email:** aktif. Jika *Confirm email* **aktif** (default), pengguna harus klik tautan di email sebelum bisa masuk (aplikasi sudah menampilkan pesan yang sesuai). Untuk uji coba cepat, boleh dimatikan.
- **URL Configuration:**
  - *Site URL*: `http://localhost:3000` saat lokal, lalu ganti ke URL Vercel Anda setelah deploy.
  - *Redirect URLs* (tambahkan semuanya): `http://localhost:3000/login`, `http://localhost:3000/reset-password`, serta `https://<domain-anda>.vercel.app/login` dan `https://<domain-anda>.vercel.app/reset-password`.
  - Tanpa ini, tautan konfirmasi email dan reset kata sandi akan ditolak/diarahkan salah.
- Email bawaan Supabase Free dibatasi jumlah kirimnya per jam. Untuk produksi sungguhan, pasang SMTP sendiri (Authentication → SMTP).

---

## 6. Menjalankan migration / skema database

Ada dua cara setara. **Pilih salah satu.** Keduanya aman untuk project Supabase yang masih kosong.

### Cara A — SQL Editor (paling mudah)

1. Dashboard Supabase → **SQL Editor → New query**.
2. Buka file `supabase/schema.sql` di editor teks, salin **seluruh isinya**, tempel, klik **Run**.
3. Harus muncul "Success. No rows returned".

`schema.sql` adalah gabungan dari tiga file di `supabase/migrations/` (tabel → fungsi → kebijakan RLS).

### Cara B — Supabase CLI (opsional)

```bash
npx supabase login
npx supabase link --project-ref <PROJECT_REF>
npx supabase db push
```

`<PROJECT_REF>` adalah bagian awal URL project (`https://<PROJECT_REF>.supabase.co`). CLI akan meminta Database Password.

**Isi skema:** 19 tabel — `profiles, user_settings, courses, units, lessons, exercises, exercise_options, vocabulary, grammar, kanji, lesson_progress, exercise_attempts, user_xp, user_streaks, achievements, user_achievements, spaced_repetition, daily_challenges, offline_sync_logs` — lengkap dengan UUID, timestamp, foreign key, unique constraint, indeks, trigger, fungsi (RPC), dan **Row Level Security** pada semua tabel.

---

## 7. Menjalankan seed (data materi)

Seed mengisi kursus, unit, pelajaran, soal, kosakata, tata bahasa, kanji, pencapaian, dan tantangan harian. **Aman dijalankan berulang** (`ON CONFLICT DO NOTHING`).

File utuh `supabase/seed.sql` berukuran ±2 MB — kadang terlalu besar untuk ditempel di SQL Editor. Karena itu tersedia versi terpecah:

### Cara A — Bagian kecil (disarankan untuk SQL Editor)

Jalankan **berurutan** semua file di `supabase/seed-parts/`:

```
seed-01-of-09.sql  →  seed-02-of-09.sql  →  …  →  seed-09-of-09.sql
```

Untuk masing-masing: salin isi → tempel di SQL Editor → **Run**. Urutan penting (soal harus ada sebelum opsinya). Jika satu bagian gagal, perbaiki lalu jalankan ulang bagian itu — aman.

### Cara B — File utuh lewat psql

```bash
psql "postgresql://postgres:<PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres" -f supabase/seed.sql
```

(Connection string ada di Project Settings → Database. Jangan commit string yang berisi password.)

### Memeriksa hasil

Jalankan di SQL Editor:

```sql
select
  (select count(*) from courses)          as courses,      -- 5
  (select count(*) from units)            as units,        -- 61
  (select count(*) from lessons)          as lessons,      -- 194
  (select count(*) from exercises)        as exercises,    -- 1980
  (select count(*) from exercise_options) as options,      -- 8130
  (select count(*) from vocabulary)       as vocabulary,   -- 600
  (select count(*) from grammar)          as grammar,      -- 62
  (select count(*) from kanji)            as kanji,        -- 215
  (select count(*) from achievements)     as achievements; -- 15
```

> Mengubah materi? Edit file di `src/data/` lalu jalankan `npm run db:seed` (membuat ulang `seed.sql`) dan `npm run db:seed-parts` (membuat ulang bagian terpecah).

---

## 8. Mengatur environment variable

```bash
# macOS / Linux / Git Bash
cp .env.example .env.local

# Windows PowerShell
Copy-Item .env.example .env.local
```

Isi `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon / publishable key>
```

- Hanya **dua** variabel ini yang dibutuhkan. Keduanya aman berada di browser karena data dilindungi RLS.
- Jika variabel kosong, aplikasi menampilkan layar penjelasan yang jelas (bukan layar putih/crash).
- `.env.local` sudah masuk `.gitignore` — jangan di-commit.

---

## 9. Menjalankan secara lokal

Mode pengembangan:

```bash
npm run dev
```

Buka http://localhost:3000.

> **PWA/service worker hanya aktif pada build produksi.** Untuk mencobanya secara lokal:
>
> ```bash
> npm run build
> npm start
> ```
>
> lalu buka http://localhost:3000 (localhost dianggap konteks aman, jadi service worker boleh berjalan).

Daftar akun lewat halaman **Daftar**, lalu mulai dari **Jalur Belajar**.

---

## 10. Mengunggah ke GitHub

```bash
git init
git add .
git commit -m "Nippongo: versi awal"
git branch -M main
```

Buat repositori **kosong** di https://github.com/new (tanpa README), lalu:

```bash
git remote add origin https://github.com/<USERNAME>/nippongo.git
git push -u origin main
```

Sebelum push, pastikan tidak ada rahasia yang ikut:

```bash
git status --short | grep -i env     # hanya .env.example yang boleh muncul
```

---

## 11. Menghubungkan ke Vercel dan deploy

1. https://vercel.com → **Add New… → Project** → **Import** repositori GitHub tadi.
2. *Framework Preset*: Next.js (terdeteksi otomatis). Build command dan output biarkan default (`npm run build` — otomatis membuat `public/sw.js` lewat skrip `prebuild`).
3. **Environment Variables** — tambahkan dua nilai (untuk Production, Preview, dan Development):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Klik **Deploy**. Tunggu hingga status *Ready*.
5. Kembali ke Supabase → Authentication → **URL Configuration**: isi *Site URL* dengan URL Vercel Anda dan tambahkan `https://<domain>.vercel.app/login` serta `/reset-password` ke *Redirect URLs* (lihat langkah 5).
6. Buka URL Vercel, daftar akun, uji alur belajar.

Catatan:

- Variabel `NEXT_PUBLIC_*` **ditanam saat build**. Setelah mengubahnya di Vercel, lakukan **Redeploy**.
- Seluruh 35 rute di-*prerender* statis; tidak ada serverless function yang dipakai (hemat kuota).
- ⚠️ **Vercel Hobby hanya untuk penggunaan pribadi / non-komersial** menurut ketentuan Vercel. Jika aplikasi dipakai untuk usaha berbayar, gunakan paket Pro. Periksa ketentuan terbaru di vercel.com/legal.

---

## 12. Menguji PWA

Lakukan pada URL **HTTPS** (Vercel) atau `localhost` build produksi.

1. **Manifest:** Chrome DevTools → *Application → Manifest*: nama, ikon 192/512, ikon *maskable*, `display: standalone` terbaca tanpa peringatan.
2. **Service worker:** *Application → Service Workers*: `sw.js` berstatus *activated and running*.
3. **Cache:** *Application → Cache Storage*: ada cache cangkang halaman dan aset. Pastikan **tidak** ada halaman `/admin`, `/reset-password`, atau permintaan ke `supabase.co`.
4. **Offline:** buka beberapa halaman saat online → *Network → Offline* → muat ulang. Halaman yang pernah dibuka tetap tampil; halaman baru menampilkan layar "Anda sedang offline".
5. **Pelajaran offline:** *Pengaturan → Sinkronisasi & offline → Unduh materi untuk offline* (teks saja, ±1 MB). Matikan jaringan, kerjakan pelajaran. Indikator sinkronisasi menampilkan jumlah antrean.
6. **Sinkronisasi:** nyalakan jaringan; antrean terkirim otomatis (saat online, tab aktif kembali, tiap 60 detik, atau tombol manual). Kirim ulang tidak menggandakan XP (id aktivitas UUID, idempoten).
7. **Pembaruan:** deploy versi baru → pengguna melihat notifikasi "Pembaruan tersedia" → *Muat ulang*.
8. **Lighthouse** (opsional): tab *Lighthouse → Progressive Web App*.

Tes otomatis terhadap build produksi lokal: lihat [bagian 20](#20-apa-yang-sudah-diuji-dan-yang-belum).

---

## 13. Memasang ke layar utama (install)

- **Android (Chrome/Edge):** tombol **Pasang Aplikasi** di aplikasi memunculkan dialog pemasangan; atau menu ⋮ → *Install app*.
- **iOS (Safari):** tombol **Pasang Aplikasi** menampilkan panduan: ketuk **Bagikan** → **Tambah ke Layar Utama**. (iOS tidak menyediakan prompt otomatis; harus lewat Safari.)
- **Desktop (Chrome/Edge):** ikon pasang di bilah alamat.

Jika aplikasi sudah dibuka mode *standalone*, tombol pasang otomatis disembunyikan.

---

## 14. Membuat admin pertama

Peran admin **tidak bisa** dipilih saat mendaftar dan tidak bisa diubah dari browser: kolom `role` dilindungi trigger + hak akses kolom, dan setiap fungsi/tabel admin dicek di database lewat `is_admin()` (bukan hanya disembunyikan di UI).

Cara membuat admin pertama — **tanpa service_role key**:

1. Daftar akun biasa lewat aplikasi (dan konfirmasi email bila diminta).
2. Supabase → **SQL Editor**, jalankan (ganti emailnya):

```sql
update public.profiles
   set role = 'admin'
 where id = (select id from auth.users where email = 'email-anda@contoh.com');
```

3. Keluar lalu masuk lagi → menu **Admin** muncul di sidebar. Akses admin berikutnya dapat diberikan lewat *Admin → Pengguna*.

SQL Editor berjalan sebagai pemilik database sehingga boleh mengubah peran; pengguna biasa tidak bisa.

---

## 15. Error umum dan solusinya

| Gejala | Penyebab | Solusi |
|---|---|---|
| Layar "Konfigurasi belum lengkap" | Env var kosong | Isi `.env.local`, restart `npm run dev`. Di Vercel: isi env lalu **Redeploy**. |
| `Invalid API key` / 401 | Salah salin key atau key dari project lain | Salin ulang *anon/publishable key* dari Project Settings → API. |
| "Email atau kata sandi salah" padahal benar | Email belum dikonfirmasi | Klik tautan di email, atau matikan *Confirm email* untuk uji coba. |
| Tautan konfirmasi/reset mengarah ke localhost atau ditolak | Site URL / Redirect URLs belum diatur | Lihat bagian 5 dan 11 (langkah 5). |
| `relation "public.xxx" does not exist` | Skema belum dijalankan | Jalankan `supabase/schema.sql` ([bagian 6](#6-menjalankan-migration--skema-database)). |
| Halaman materi kosong / daftar kursus kosong | Seed belum dijalankan | Jalankan seed ([bagian 7](#7-menjalankan-seed-data-materi)) lalu muat ulang. |
| `insert … violates foreign key constraint` saat seed | Bagian seed tidak berurutan | Jalankan `seed-01` sampai `seed-09` berurutan. |
| SQL Editor menolak/menggantung saat seed utuh | Ukuran file besar | Pakai `supabase/seed-parts/`. |
| Latihan menolak: *no_hearts* | Hati habis | Tunggu pemulihan (30 mnt/hati) atau kerjakan *Latihan* untuk memulihkan. |
| Perubahan tidak muncul setelah deploy | Service worker lama masih aktif | Muat ulang saat muncul notifikasi pembaruan; atau DevTools → Application → *Unregister* + *Clear storage*. |
| Tombol Pasang tidak memunculkan dialog | Sudah terpasang, bukan HTTPS, atau browser tidak mendukung (iOS) | Pakai HTTPS; di iOS ikuti panduan manual. |
| Suara (TTS) tidak keluar | Perangkat tidak punya suara bahasa Jepang | Pasang paket suara Jepang di pengaturan OS/browser. |
| Build gagal: `Cannot find module` | `npm install` belum dijalankan | `npm install`. |
| Port 3000 terpakai | Proses lain | `npm run dev -- -p 3001`. |
| Admin: "Tidak diizinkan" | Peran belum `admin` | Ikuti [bagian 14](#14-membuat-admin-pertama), lalu masuk ulang. |

---

## 16. Checklist deployment

- [ ] `npm install`, `npm run check` lulus lokal (typecheck, lint, test, build)
- [ ] Project Supabase dibuat; **schema.sql** sukses
- [ ] **Seed** sukses; query pemeriksaan sesuai (5/61/194/1980/8130/600/62/215/15)
- [ ] Auth: Email aktif; Site URL & Redirect URLs (`/login`, `/reset-password`) benar
- [ ] `.env.local` terisi **hanya** URL + anon key; tidak ada `service_role` di mana pun
- [ ] Repositori GitHub tidak memuat `.env*` (selain `.env.example`)
- [ ] Vercel: 2 env var terisi, build *Ready*
- [ ] Daftar → masuk → selesaikan satu pelajaran → XP & hati berubah di Dashboard
- [ ] Admin pertama dibuat via SQL; halaman Admin terbuka, CRUD satu entri berhasil
- [ ] PWA: manifest valid, service worker aktif, uji offline, uji install (Android/iOS)
- [ ] Uji dua akun: data masing-masing terpisah (RLS), papan peringkat tampil
- [ ] Rencana SMTP sendiri bila pengguna banyak (batas email Supabase Free)
- [ ] Paham batas Vercel Hobby (non-komersial) dan Supabase Free (lihat bagian 19)

---

## 17. Aturan XP, hati, streak, dan SRS

Semua dihitung dan divalidasi **di database (fungsi `SECURITY DEFINER`)**, bukan di browser. Browser hanya mengirim jawaban; server menilai ulang.

- **Pelajaran:** 2 XP per jawaban benar + `xp_reward` pelajaran (default 20) + 5 XP bila sempurna. Mengulang pelajaran yang sudah selesai = 25% XP.
- **Latihan bebas:** 1 XP per benar, maks. **30 XP/hari**. Sesi ≥ 8 jawaban dengan akurasi ≥ 80% memulihkan 1 hati (maks. 5 hati/hari dari latihan).
- **Review SRS:** 2 XP per kartu jatuh tempo yang benar, maks. **60 XP/hari**.
- **Hati:** maks. 5, +1 tiap 30 menit. Salah pada percobaan pertama di mode pelajaran = −1 hati. Hati 0 → pelajaran gagal (0 XP); pengiriman ketika 0 hati ditolak.
- **Streak:** berdasar tanggal kalender di zona waktu pengguna.
- **SRS (mirip SM-2):** benar → kualitas 4, salah → kualitas 1. Interval 1 → 6 → interval×ease; salah mengembalikan ke 1 hari. Penguasaan: interval ≥ 21 hari = *mastered*, ≥ 6 = *reviewing*, selain itu *learning*. Tersimpan: `last_reviewed_at, next_review_at, review_count, correct_count, incorrect_count, ease_factor, mastery`.
- **Anti-curang dasar:** `occurred_at` dibatasi 3 hari terakhir; id aktivitas UUID unik per pengguna (kirim ulang tidak menggandakan); batas XP harian.

---

## 18. Arsitektur singkat

- **Sepenuhnya client-side + statis.** Semua rute di-prerender; data dibaca lewat `supabase-js` dengan RLS. Tidak ada server Next.js khusus → tidak ada serverless function, tidak ada biaya tersembunyi.
- **Keamanan di database:** RLS pada semua tabel; operasi sensitif (kirim jawaban, XP, SRS, ubah peran, statistik admin) hanya lewat RPC `SECURITY DEFINER`; kolom `profiles.role` tidak dapat diubah klien.
- **Rute admin** dijaga di klien (UX), tetapi **penegakan sebenarnya** adalah `is_admin()` di database.
- **Offline:** konten dicache di IndexedDB `nippongo-content`; antrean hasil per akun di `nippongo-user-<uid>` (data antar akun terpisah). Sinkronisasi tidak bergantung pada Background Sync API (tidak ada di iOS) — memakai pemicu online/visibility/interval/manual dengan Web Locks agar tidak ganda.
- **Service worker** (`public/sw.template.js` → `public/sw.js` saat build): *cache-first* untuk `/_next/static`, *stale-while-revalidate* untuk ikon/manifest, *network-first* untuk navigasi dengan fallback ke cache lalu `/offline.html`. **Tidak pernah** mencache: permintaan lintas-origin (Supabase/token), non-GET, `/admin`, `/reset-password`, `/forgot-password`, `/api`, `/auth`, dan URL dengan parameter token. Token autentikasi hanya di penyimpanan browser milik supabase-js, bukan di Cache Storage.
- **Font:** Nunito self-hosted (`@fontsource-variable`); teks Jepang memakai font sistem. Ikon: Lucide + SVG/CSS.

---

## 19. Batas tier gratis (jujur)

Angka dapat berubah — **selalu cek halaman harga resmi** sebelum mengandalkannya.

- **Supabase Free:** database terbatas (±500 MB), bandwidth/egress bulanan terbatas, MAU auth terbatas, jumlah email auth per jam sangat terbatas, dan **project dijeda otomatis bila tidak aktif ±1 minggu** (perlu di-*restore* manual). Tidak ada backup harian terjamin di tier gratis — ekspor data penting sendiri.
- **Vercel Hobby:** kuota bandwidth & build bulanan terbatas, dan **hanya untuk penggunaan pribadi/non-komersial**.
- **GitHub:** repositori privat gratis tersedia dengan batas fitur tertentu.
- Aplikasi ini dirancang hemat: halaman statis, tanpa serverless function, tanpa gambar berat, paginasi pada daftar besar, indeks database pada kolom yang sering difilter. Materi seed ±4 MB di database — jauh di bawah batas.
- Untuk ratusan/ribuan pengguna aktif, perkirakan perlu naik paket (terutama email auth dan egress).

---

## 20. Apa yang sudah diuji dan yang belum

**Sudah diuji (dijalankan nyata di lingkungan pengembangan):**

| Pengujian | Hasil |
|---|---|
| `tsc --noEmit` (TypeScript strict) | bersih |
| `eslint .` (termasuk aturan React Compiler) | 0 error, 0 warning |
| `next build` produksi | sukses, 35 rute statis |
| **53 unit test** (`npm test`): tabel kana, romaji Hepburn, SM-2, hati/XP/level, tanggal/zona waktu, jalur belajar, invarian konten N5 dan N4 (kosakata 15 kategori × 20, tata bahasa 30 + 32, kanji 100 + 115, tanpa tumpang tindih N5/N4, setiap soal: 1 jawaban benar, pasangan konsisten, 12 jenis soal terpakai, pemeriksa jawaban benar/salah untuk **semua** 1.980 soal) | lulus |
| **Pengujian logika database** pada PostgreSQL 16 nyata (`npm run test:db`), 13 bagian (termasuk menamatkan seluruh 88 pelajaran N4 dengan jawaban benar lewat RPC server): trigger profil & pemaksaan peran, RLS & hak kolom, normalisasi jawaban, XP & idempotensi, pengulangan 25%, validasi input, hati, batas latihan, SRS, streak, papan peringkat & isolasi antar pengguna, RPC & CRUD admin, pencapaian | lulus |
| Kesetaraan normalisasi jawaban TS ↔ SQL (dibandingkan langsung ke database) | lulus |
| **Kontrak kode ↔ skema**: setiap `.from()`, kolom, filter, `.rpc()` dan nama parameter di kode dicocokkan dengan katalog database; bentuk hasil RPC dicocokkan dengan tipe TypeScript | lulus |
| Skema `schema.sql` + 9 bagian seed pada database kosong, hasil identik dengan `seed.sql`, dapat diulang | lulus |
| **E2E Playwright (Chromium)** pada build produksi (`npm run test:e2e`, 8× berturut-turut stabil): manifest & semua ikon terunduh, service worker aktif & mengontrol halaman, precache cangkang halaman, tidak mencache halaman sensitif/lintas-origin, navigasi offline ke halaman tercache, fallback `offline.html`, tanpa overflow horizontal di 390 px, validasi form, redirect halaman terlindungi, dialog Pasang Aplikasi, 404, tanpa error JS | lulus |

**BELUM diuji — wajib Anda uji setelah mengonfigurasi Supabase** (butuh project Supabase nyata, yang tidak tersedia di lingkungan pembuatan):

1. **Supabase Auth sungguhan:** daftar, konfirmasi email, masuk, keluar, lupa & reset kata sandi.
2. **Alur browser → Supabase** end-to-end: menyelesaikan pelajaran sungguhan lalu XP/hati/streak berubah; papan peringkat; profil; pengaturan. (Logika di sisi database sudah diuji; sambungan browser↔Supabase lewat jaringan belum.)
3. **Panel admin** pada data nyata (CRUD, ubah peran, analitik).
4. **Sinkronisasi offline** end-to-end dengan akun nyata: kerjakan offline → online → antrean terkirim tanpa duplikasi.
5. **Instalasi PWA di perangkat nyata** (Android & iOS), tombol Pasang, tampilan standalone, TTS bahasa Jepang di perangkat Anda.
6. **Uji beban / banyak pengguna**, serta Lighthouse pada URL produksi.
7. Tampilan di berbagai ukuran layar/browser selain Chromium.

---

## 21. Keterbatasan yang diketahui

Dicatat apa adanya, tanpa dipoles:

- **Kunci jawaban terbaca klien.** Kolom `exercise_options.is_correct` dapat dibaca browser (dibutuhkan untuk umpan balik instan dan mode offline). Pengguna yang paham teknis bisa membaca jawaban. Dampak dibatasi: XP dihitung server, ada batas harian, dan duplikasi ditolak — tetapi **papan peringkat tidak kebal terhadap kecurangan yang gigih**. Pengerasan lanjutan (memindahkan kunci jawaban ke tabel tersembunyi dan menilai hanya di server) mengorbankan mode offline.
- **Penguncian pelajaran hanya UX.** Pelajaran berikutnya "terkunci" di tampilan, tetapi tidak ditegakkan di database.
- **Latihan menulis tidak dinilai otomatis.** Kanvas tulis hanya untuk latihan mandiri; pengenalan tulisan tangan tidak diimplementasikan.
- **TTS bergantung perangkat.** Memakai Web Speech API; kualitas/ketersediaan suara Jepang berbeda tiap perangkat. Tidak ada rekaman audio penutur asli.
- **JLPT N3–N1 belum ada.** Hanya N5 dan N4. **Materi N4 belum mencakup seluruh cakupan N4** yang beredar di komunitas (±1.500 kata dan ±300 kanji kumulatif; di sini total 600 kata dan 215 kanji N5+N4). Gunakan sebagai fondasi dan tambahkan materi lewat dashboard admin. Soal bukan soal resmi JLPT dan tidak menjamin hasil ujian.
- **Konten dibuat untuk aplikasi ini** dan sudah diperiksa otomatis (konsistensi kana↔romaji, struktur soal), tetapi **tetap disarankan ditinjau penutur/pengajar bahasa Jepang** sebelum dipakai massal — kesalahan nuansa terjemahan atau contoh kalimat mungkin lolos dari pemeriksaan otomatis.
- **Email auth Supabase Free** dibatasi per jam; pendaftaran massal membutuhkan SMTP sendiri.
- **Session di localStorage** (pola standar supabase-js untuk aplikasi statis). Header keamanan dipasang, tetapi XSS tetap risiko yang harus dijaga bila menambah konten HTML dari pengguna (saat ini tidak ada).
- **Tidak ada push notification** (pengingat belajar) — butuh server/layanan tambahan.
- **Safari/iOS:** tidak ada `beforeinstallprompt` dan tidak ada Background Sync; sudah ditangani dengan panduan manual dan sinkronisasi berbasis pemicu, tetapi penyimpanan offline iOS dapat dibersihkan sistem bila aplikasi lama tidak dipakai.
- **Pengujian terhadap Supabase sungguhan belum dilakukan** (lihat bagian 20).

---

## 22. Struktur folder

```
nippongo/
├─ public/                 manifest, ikon, offline.html, sw.template.js (sw.js dibuat saat build)
├─ scripts/                generate-seed, split-seed, build-schema, prepare-sw, generate-icons
├─ src/
│  ├─ app/
│  │  ├─ (public)/         landing, login, register, forgot/reset password, about
│  │  ├─ (app)/            16 halaman pengguna
│  │  └─ (admin)/admin/    11 halaman admin
│  ├─ components/          ui, layout, shared, exercise, admin
│  ├─ data/                materi sumber (kosakata, kanji, grammar, achievements, jlpt)
│  ├─ hooks/  lib/  services/  types/
│  └─ lib/offline/         IndexedDB, antrean, sinkronisasi
├─ supabase/
│  ├─ migrations/          3 file migrasi
│  ├─ schema.sql           gabungan migrasi (untuk SQL Editor)
│  ├─ seed.sql             seed utuh
│  ├─ seed-parts/          seed terpecah (9 file)
│  └─ tests/               pengujian logika & RLS database
└─ tests/
   ├─ unit/                vitest
   └─ e2e/smoke.cjs        Playwright (PWA & halaman publik)
```

---

## 23. Perintah yang tersedia

| Perintah | Fungsi |
|---|---|
| `npm run dev` | server pengembangan |
| `npm run build` | build produksi (membuat `sw.js` otomatis) |
| `npm start` | jalankan build produksi |
| `npm run typecheck` | cek tipe TypeScript |
| `npm run lint` | ESLint |
| `npm test` | unit test (vitest) |
| `npm run test:db` | uji logika database (butuh PostgreSQL lokal + `psql`) |
| `npm run test:e2e` | uji PWA Playwright (butuh `npm start` aktif & Playwright terpasang global) |
| `npm run check` | typecheck + lint + test + build |
| `npm run db:seed` | buat ulang `supabase/seed.sql` dari `src/data` |
| `npm run db:seed-parts` | pecah seed menjadi `supabase/seed-parts/` |
| `npm run db:schema` | gabungkan migrasi menjadi `supabase/schema.sql` |
| `npm run icons` | buat ulang ikon PWA |

**Catatan uji unit database:** `tests/unit/sql-parity.test.ts` dan `db-contract.test.ts` otomatis *dilewati* bila PostgreSQL uji tidak tersedia, sehingga `npm test` tetap hijau di komputer tanpa PostgreSQL (hanya tes yang butuh database yang dilewati).

---

*Aplikasi ini tidak berafiliasi dengan penyelenggara JLPT. Selamat belajar — がんばってください！*
