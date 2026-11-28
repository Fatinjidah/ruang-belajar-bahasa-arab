# Ruang Belajar Arab — Petualangan Hud-hud (v4.0)

Media pembelajaran peer-learning ASC (Arabic Skills Communication), Pendidikan Bahasa Arab UIN Sunan Kalijaga. Ditujukan untuk mahasiswa dan siswa; mendukung tujuh kelompok dan pendampingan mentor. Ini adalah kode proyek, bukan situs yang telah dipublikasikan atau produk resmi universitas.

## Fitur

- **Peta petualangan:** Kampus, Keluarga, Pasar, Perjalanan; 20 level berurutan, 4 lencana wilayah. Hud-hud adalah SVG orisinal.
- **Enam permainan, tiga kesulitan:** Tebak Kata (6 soal, timer per soal, kombo), Susun Kalimat (ketuk potongan RTL, terjemahan dan nahwu), Cocokkan Kartu (4/6/8 pasangan), Kilat Kata (60 detik), Tantangan Muhadatsah (12 situasi, audio dan rekaman), Duel Kelompok (10 soal acak, lima hati, 100 poin maksimum).
- **Gamifikasi:** 5 hati pada permainan objektif, XP, level tiap 100 XP, gelar, konfeti, tiga misi harian, peti +20 XP, streak, album 64 kosakata (dua jawaban benar membuka kartu), lencana, suara dan getaran yang dapat dimatikan. Muhadatsah tanpa pengurangan nyawa; XP diberikan atas usaha, bukan penilaian pelafalan.
- **ASC:** tujuh kelompok, papan skor kelompok dan individu, podium, jadwal/materi, absensi +20 XP per sesi, mentor memberi komentar rekaman privat. Papan skor diperbarui saat halaman ASC dibuka dan setiap 20 detik selama halaman aktif.
- **Aksesibilitas:** mobile-first, tombol besar, Arab RTL berharakat, font Amiri melalui `next/font/google`, preferensi kurangi gerakan sistem dan pengaturan aplikasi, Web Speech API `ar-SA`, MediaRecorder, Web Audio API.

## Dua mode

| Fitur | Demo (tanpa variabel Supabase / belum login) | Daring (Supabase dan login) |
| --- | --- | --- |
| Game, XP, misi, streak, album | localStorage, per browser dan alamat situs | profil akun, sinkronisasi melalui RPC |
| Rekaman | IndexedDB, audio lokal | bucket privat, metadata dan komentar mentor |
| Duel dan papan skor | simulasi lokal, tidak ada skor peserta fiktif | skor diverifikasi database, agregat tujuh kelompok |
| Jadwal/absen | satu sesi contoh hari ini, bukan jadwal resmi | jadwal dari pengelola, absen hanya saat sesi berjalan |
| Kelompok | pilih lokal sebelum duel | pilih satu kali; perubahan oleh pengelola |
| Mentor | penjelasan mode daring | hanya mentor yang ditunjuk, akses kelompok sendiri |

Progres demo dan akun daring sengaja dipisah untuk mencegah data perangkat bersama masuk ke akun lain. Progres Tahap 1–3 tetap terbaca pada mode demo jika origin/browser sama; file HTML yang dipindahkan atau deployment baru dapat memiliki penyimpanan berbeda. Tidak ada impor otomatis demo ke akun. Jangan membersihkan data browser jika ingin mempertahankan progres demo. Rekaman tidak dipindahkan otomatis. Rekaman akun menampilkan 20 terbaru; mentor menampilkan 100 terbaru dari kelompoknya. Audio diunduh saat album peserta dibuka; simpan rekaman seperlunya. Tautan mentor berlaku 10 menit.

## 1. Jalankan di komputer (Windows / macOS / Linux)

1. Instal Node.js 22 LTS (minimal 22.13) dari https://nodejs.org/ dan VS Code dari https://code.visualstudio.com/.
2. Ekstrak ZIP. Buka folder `ruang-belajar-arab-final` yang langsung berisi `package.json` di VS Code.
3. Terminal → New Terminal. Jalankan:

```bash
npm install
npm run dev
```

4. Buka http://localhost:3000. Tanpa `.env.local`, mode demo aktif otomatis. `npm install` memerlukan internet; build pertama mengunduh font Amiri dari Google melalui next/font.
5. Untuk menguji produksi, hentikan dev server (Ctrl+C), lalu:

```bash
npm test
npm run typecheck
npm run build
npm start
```

`npm test` menjalankan 25 tes logika tanpa SDK. `npm run typecheck` dan `npm run build` membutuhkan dependensi yang terpasang. Simpan `package-lock.json` yang dibuat oleh npm setelah instalasi berhasil. **Build Next.js dan typecheck keseluruhan belum terverifikasi di lingkungan pembuat proyek karena DNS registry npm gagal.** Lihat TESTING.md. Jangan menganggap deployment berhasil sebelum build nyata lulus.

## 2. Buat database Supabase (opsional untuk demo, wajib untuk ASC daring)

1. Buka https://supabase.com/dashboard → New project. Pilih organisasi, nama proyek, password database yang kuat dan region terdekat yang tersedia. Simpan password di tempat aman (tidak ditaruh di kode).
2. Buka SQL Editor → New query. Salin **seluruh** `supabase/schema.sql` ke editor dan klik Run. Jalankan sekali pada proyek baru/kosong. Skrip memakai transaksi, seed tujuh kelompok dan 64 kata, trigger profil untuk akun baru, RLS, fungsi RPC, dan bucket `recordings` privat. Jangan menjalankannya ulang pada proyek yang telah berisi tabel ini tanpa migrasi.
3. Pastikan 11 tabel publik ada: `profiles`, `groups`, `group_members`, `sessions`, `materials`, `attendance`, `game_scores`, `collected_words`, `badges`, `daily_missions`, `recordings`. Tabel internal `rba_private.word_bank` dan `rba_private.duels` tidak diekspos. Storage → bucket `recordings` harus **Private**.
4. Buka pengaturan API / Connect project. Salin Project URL dan anon key (atau publishable key). Jangan memakai secret key/service_role, password database atau JWT secret di variabel `NEXT_PUBLIC_*`.
5. Di root proyek, duplikasi `.env.example` menjadi `.env.local`. Pada PowerShell: `Copy-Item .env.example .env.local`. Pada bash: `cp .env.example .env.local`. Isi:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ANON_ATAU_PUBLISHABLE_KEY
```

6. Restart `npm run dev`. Pilih **Masuk / daftar**, buat akun, periksa email konfirmasi jika diwajibkan Supabase, login, pilih kelompok di menu ASC. Tanpa konfigurasi lengkap aplikasi tidak memanggil Supabase. Jika konfigurasi salah, pilihan demo tetap tersedia.
7. Authentication → URL Configuration: saat lokal, isi Site URL dengan `http://localhost:3000` dan izinkan redirect URL `http://localhost:3000`. Setelah deploy, ganti Site URL dengan URL HTTPS Vercel dan tambahkan redirect URL produksi. Biarkan konfirmasi email aktif untuk penggunaan nyata. Untuk 150 peserta, siapkan layanan email SMTP dan cek batas pengiriman/kuota proyek; jangan berasumsi paket gratis selalu cukup.

Dokumentasi resmi: https://supabase.com/docs/guides/auth, https://supabase.com/docs/guides/database/postgres/row-level-security, https://supabase.com/docs/guides/storage/security/access-control.

## 3. Pengelolaan ASC (oleh pengelola database)

Peserta memilih Kelompok 1–7 satu kali; pilihan tidak memverifikasi daftar resmi mahasiswa. Untuk penggunaan kampus, pengelola harus memvalidasi keanggotaan dan menetapkan mentor. Hanya pengelola dengan akses SQL Editor dapat mengubah role/keanggotaan. Jangan memberikan akses dashboard Supabase kepada peserta atau memasukkan kunci admin ke browser. Contoh SQL di bawah untuk SQL Editor, **ganti UUID dan waktu** sesuai data aktual.

### Tetapkan mentor atau koreksi kelompok

Cari UUID akun di Authentication → Users. Jalankan setelah akun dibuat:

```sql
insert into public.group_members(user_id,group_id,role)
values ('UUID-AKUN-MENTOR', 1, 'mentor')
on conflict(user_id) do update set group_id=excluded.group_id,role=excluded.role;
```

Peserta biasa memiliki `role='participant'`. Untuk mencegah salah kelompok, tetapkan keanggotaan sebelum peserta memulai duel. Perubahan kelompok setelah duel tidak memindahkan skor pekan yang telah tercatat; skor melekat pada kelompok saat duel dimulai.

### Tambahkan sesi dan materi

Tidak ada tanggal resmi ASC yang diasumsikan dalam database. Ganti waktu contoh berikut dengan jadwal nyata. Offset `+07` menandakan WIB; `group_id=NULL` berarti sesi untuk semua kelompok. Peserta harus tergabung kelompok untuk absen.

```sql
with m as (
  insert into public.materials(title,content,group_id)
  values ('Kosakata kampus','Latihan perkenalan dan kosakata kampus',1)
  returning id
)
insert into public.sessions(group_id,title,starts_at,ends_at,location,material_id)
select 1,'Latihan ASC Kelompok 1','2026-12-02 15:00:00+07',
       '2026-12-02 16:00:00+07','Isi lokasi sebenarnya',m.id from m;
```

Mentor membuka menu ASC → Mentor untuk mendengar rekaman anggota dan menyimpan komentar. Peserta melihat komentar di album Muhadatsah. Pengelola dapat melihat absensi di tabel `attendance` dan mencocokkan `user_id` serta `session_id`. Absen dibatasi waktu server; tidak membuktikan kehadiran fisik, sehingga mentor tetap memverifikasi bila diperlukan. Audio mengandung data pribadi: mintalah persetujuan, jelaskan akses mentor, dan tetapkan kebijakan retensi. Jangan membagikan URL audio yang ditandatangani.

## 4. Kompetisi dan keamanan

- Pekan duel Senin 00.00 WIB sampai Senin berikutnya. Satu percobaan tercatat per akun per pekan, 10 soal acak, 10 poin per benar, skor maksimum sama pada semua tingkat. Untuk fairness dalam kelas, sepakati kesulitan yang digunakan. Lima salah menghentikan duel. Duel daring memiliki batas 15 menit; dapat dilanjutkan dengan tombol Mulai/Lanjutkan. Hasil disimpan ketika semua soal selesai, hati habis, atau duel kedaluwarsa dan dibuka kembali. Duel yang ditinggalkan tanpa diselesaikan tidak otomatis difinalisasi oleh scheduler.
- RPC menghasilkan soal, menyimpan kunci jawaban dan status di skema privat, memeriksa jawaban, kepemilikan, pekan, indeks, dan waktu dengan row lock; `game_scores` tidak bisa ditulis langsung oleh peserta. Ini mengurangi manipulasi skor langsung, bukan jaminan anti-cheat: bank kosakata tersedia untuk belajar dan pengguna bisa mencari jawaban.
- Papan skor hanya menampilkan nama panggilan, kelompok, poin dan ID teknis. Jangan memasukkan nama lengkap jika tidak ingin tampil. Pemenang ditentukan dari total poin duel (bukan XP biasa); seri memperoleh lencana bersama. Lencana juara diklaim otomatis saat akun dimuat setelah pekan yang dimenangkan selesai, termasuk kemenangan pekan-pekan terdahulu. Nama lencana di profil adalah “Juara kelompok”. Podium memakai urutan stabil jika seri.
- XP latihan, streak, misi dan progres biasa bersifat kosmetik dan dikirim dari klien. Tidak digunakan untuk skor resmi kelompok. Jangan menggunakannya sebagai nilai akademik yang tervalidasi. Absensi mempunyai kunci unik dan total bonus server; bonus diselaraskan saat login/absen agar tidak diklaim berulang.
- Sinkronisasi progres menggunakan snapshot akun terbaru; satu perangkat aktif disarankan. Tidak ada resolusi konflik multi-perangkat/offline yang sempurna. Bila sinkronisasi gagal, gunakan tombol Coba simpan lagi sebelum menutup halaman. Jangan menganggap progres daring otomatis tersimpan ketika koneksi putus. Progres demo selalu terpisah.
- Seluruh tabel aplikasi memakai RLS, grant minimal, dan RPC dengan `search_path=''`. Profil pribadi hanya dapat dibaca pemilik; papan skor lintas kelompok melalui RPC terbatas. Anggota membaca daftar kelompok sendiri, mentor membaca rekaman dan absensi kelompok sendiri; peserta hanya dapat mengunggah/menghapus audio miliknya. Role mentor tidak dapat ditetapkan oleh klien. Komentar ditulis melalui RPC yang memeriksa role dan kelompok. Bucket tidak publik. Pengujian RLS nyata wajib dilakukan sebelum membuka pendaftaran.

## 5. Unggah ke GitHub

Buat repository baru di https://github.com/new bernama `ruang-belajar-arab`. Sebaiknya private dulu ketika uji coba. Jangan unggah `.env.local`, `node_modules` atau `.next`. `.gitignore` sudah mengecualikan semua itu dan tetap mengizinkan `.env.example`.

Jika sudah menginstal Git, jalankan pada folder project setelah npm install dan build lulus:

```bash
git init
git add .
git commit -m "Ruang Belajar Arab v4"
git branch -M main
git remote add origin https://github.com/USERNAME/ruang-belajar-arab.git
git push -u origin main
```

Ganti USERNAME. Jika remote sudah ada, gunakan `git remote set-url origin ...`. Alternatif: buat repo dengan README, pilih Add file → Upload files, unggah seluruh **isi folder** (bukan ZIP dan bukan folder induk). Pastikan file tersembunyi `.gitignore` dan `.env.example` ikut. `package.json` harus di root repo.

## 6. Deploy ke Vercel

1. Buka https://vercel.com dan masuk dengan GitHub. Add New → Project → Import repository `ruang-belajar-arab`.
2. Framework Preset **Next.js**, Root Directory **.**, Node.js **22.x** jika tersedia, Build Command `npm run build`, Install Command default (`npm install` atau sesuai lockfile), Output Directory default Next.js (jangan isi `public`).
3. Untuk mode demo, tidak perlu Environment Variables. Untuk mode daring, tambahkan kedua variabel `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` pada Environment Variables (Production, dan Preview bila ingin menguji). Jangan memasukkan service_role.
4. Klik Deploy. Buka URL HTTPS yang Vercel berikan. Cek navigasi, timer, reload progres, mikrofon, efek audio. Jika menambah/mengubah environment variables setelah deploy, buka Settings → Environment Variables, simpan, lalu Deployments → menu deployment → Redeploy. Variabel `NEXT_PUBLIC_*` diambil saat build.
5. Atur Site URL dan redirect URL Supabase ke alamat deployment yang tepat. Uji dua akun peserta dan satu mentor pada project pengujian, mengikuti TESTING.md. Setelah seluruh tes nyata lulus, baru bagikan ke 150 peserta ASC.

Dokumentasi resmi: https://vercel.com/docs/git, https://vercel.com/docs/environment-variables/managing-environment-variables.

## 7. Struktur kode

```text
app/                  App Router, layout, font, CSS responsif
components/Root.tsx   Auth dan sinkronisasi akun
components/Adventure.tsx  Peta, Tebak Kata, XP, misi, profil, pengaturan
components/Arena.tsx  Susun Kalimat, Cocokkan Kartu, Kilat Kata
components/Speaking.tsx   MediaRecorder dan album rekaman
components/ASC.tsx    Duel, podium, leaderboard, sesi, kehadiran, mentor
lib/data.ts           64 kosakata, 16 kalimat, empat wilayah
lib/game.ts           Progres, XP, ronde, nyawa dan migrasi
lib/arena.ts          Generator soal arena
lib/daily.ts          Misi, streak, mastery
lib/speaking.ts       12 situasi dan IndexedDB
lib/effects.ts        Efek suara dan getaran
lib/badges.ts         Lencana belajar
lib/asc.ts            Duel lokal, minggu WIB, jadwal demo
lib/cloud.ts          Supabase Auth, RPC, Storage
supabase/schema.sql   SQL database, seed, RLS, RPC, bucket
public/hud.svg        Maskot orisinal
 tests/               25 tes logika (Node)
```

Untuk mengembangkan materi, ubah `lib/data.ts` dan `lib/speaking.ts`. Untuk duel daring, sinkronkan perubahan bank kata ke `rba_private.word_bank` melalui migrasi SQL; jangan jalankan ulang schema penuh. File `supabase/schema.sql` sudah berisi 64 kosakata awal dari data.ts.

## Batasan teknis dan rilis

Kode lengkap Tahap 1–4 tersedia. Mode demo dan tes logika telah diperiksa. File pratinjau HTML menggunakan runtime Preact untuk uji antarmuka tanpa npm (bukan build Next.js dan tidak menghubungkan Supabase). Build asli, autentikasi nyata, SQL/RLS, sinkronisasi akun, penyimpanan cloud, dan deployment belum terverifikasi. Jadwal resmi, anggota, dan mentor masih harus dimasukkan oleh pengelola. Gunakan sebagai versi kandidat rilis; uji terlebih dahulu sebelum pemakaian resmi. Tidak ada akun Supabase, GitHub, atau Vercel yang dibuat atas nama pengguna.

Workflow opsional `.github/workflows/ci.yml` akan menjalankan npm test, typecheck, dan build demo pada push ke main / pull request melalui GitHub Actions. Lihat tab Actions untuk hasil; workflow ini belum dijalankan karena repo GitHub belum dibuat. Commit lockfile yang dihasilkan instalasi lokal agar versi dependensi dapat direproduksi.
