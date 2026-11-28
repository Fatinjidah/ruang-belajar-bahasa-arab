# Laporan pengujian — v4.0

## Hasil yang benar-benar dijalankan

- `npm test`: **25/25 lulus** (18 tes Tahap 1–3, tujuh tes Tahap 4: minggu WIB, tiga kesulitan/10 soal unik/4 pilihan, skor maksimal, lima kesalahan, reset minggu, absensi, rekonsiliasi bonus). Node 22.16.0.
- `tsc --noEmit --strict --target ES2022 --module esnext --moduleResolution bundler --allowImportingTsExtensions --lib dom,esnext lib/asc.ts lib/game.ts lib/daily.ts lib/badges.ts lib/arena.ts lib/data.ts lib/speaking.ts lib/effects.ts`: modul logika murni, tanpa React/Supabase SDK. Lulus.
- Transpilasi sintaks semua modul TS/TSX untuk pratinjau HTML: berhasil. Preact digunakan sebagai runtime alternatif, Framer Motion diganti visualisasi sederhana; tidak setara build Next.js.
- Chromium desktop dengan localStorage simulasi: pemuatan progres lama (120 XP), navigasi ASC, tujuh kelompok, pilih kelompok 4, 10 jawaban benar, hasil 100 poin, podium dan skor individu, absensi +20 XP, tombol absen tidak dapat diulang, duel tetap selesai setelah keluar/masuk halaman. Progres akhir 240 XP. Tidak ada pageerror pada alur tersebut.
- Chromium mobile 390×844: navigasi ASC dan duel, tidak ada overflow horizontal. Pengaturan perangkat reduced-motion aktif pada uji ini.
- Tes browser tahap sebelumnya meliputi permainan, misi dan album, serta perekaman menggunakan audio sintetis/penyimpanan simulasi. Bukan uji mikrofon fisik atau IndexedDB persisten.

## Blocker

`npm install --fetch-retries=0 --fetch-timeout=6000` gagal `EAI_AGAIN registry.npmjs.org` saat mengambil SDK Supabase. `npm run build` gagal `next: not found` karena dependensi tidak terpasang. Full typecheck/Next.js build, font Amiri dari next/font, dependency lockfile, dan animasi Framer Motion nyata **belum terverifikasi**. Tidak ada database Supabase atau akun Vercel terhubung. SQL belum dieksekusi terhadap PostgreSQL/Supabase, sehingga ini adalah implementasi yang harus melalui uji integrasi dan RLS sebelum digunakan resmi. Tidak ada klaim bahwa build atau deployment telah berhasil.

## Checklist pengujian integrasi di proyek Supabase baru

- [ ] Jalankan `schema.sql`; konfirmasi transaksi sukses, 11 tabel, tujuh grup, bank 64 kata, bucket private, semua tabel RLS aktif.
- [ ] `npm install`, `npm run typecheck`, `npm run build` tanpa env; jalankan `npm start`. Semua enam game bisa diakses tanpa login, banner demo muncul, tidak ada error.
- [ ] Ulangi build dengan dua env publik dan login. Buat peserta A (Kelompok 1), peserta B (Kelompok 2), mentor M (Kelompok 1). Set role M lewat SQL Editor. Pastikan login/logout tidak mengimpor progres demo atau akun lain.
- [ ] Main dengan A, reload dan login perangkat lain secara bergantian; pastikan XP, peta, misi, album, streak, dan lencana terbaca. Uji kegagalan jaringan dan tombol ulang sinkronisasi. Jangan mengedit progres pada dua perangkat bersamaan.
- [ ] Duel A/B di minggu sama, coba ulang, reload di tengah, kirim jawaban yang sama dua kali, cek batas 15 menit, hati habis, dan akhir pekan WIB. Pastikan skor agregat hanya berasal dari `game_scores` server dan skor satu akun tidak tercatat dua kali. Pastikan leaderboard akun lain dapat dibaca, tetapi tabel duel privat tidak tersedia melalui API. Tes kondisi seri dan lencana pekan lampau menggunakan data uji terpisah.
- [ ] Buat satu sesi aktif Kelompok 1 dan satu sesi Kelompok 2; A hanya melihat sesi yang sesuai. Absen dua kali dan periksa satu baris attendance; bonus sekali. Uji absen sebelum/sesudah waktu sesi. Uji login kembali setelah respons absensi putus.
- [ ] Rekam audio A dari HTTPS/localhost dengan izin mikrofon nyata, putar ulang, simpan, login ulang. M dapat mendengar/menulis komentar, A dapat melihat komentar. B tidak dapat mengakses audio/metadata A dan tidak dapat mengubah komentar atau role. A dapat menghapus rekaman sendiri. Uji ponsel Safari/Chrome dan berkas 60 detik.
- [ ] Dengan access token A/B/M (bukan service_role), uji SELECT/INSERT/UPDATE/DELETE langsung via SDK: A tidak dapat mengubah profil B, role sendiri, skor, absensi atau metadata komentar langsung; B tidak dapat membaca profil A atau rekaman grup 1, mentor M tidak dapat mengakses rekaman grup 2; peserta tanpa login tidak dapat membaca tabel/RPC. Public bucket URL tidak dapat membuka rekaman. Signed URL hanya dapat dibuat dengan izin dan kedaluwarsa 10 menit. SQL Editor menggunakan role admin dan melewati RLS, jadi jangan menggunakannya sebagai bukti pengujian RLS pengguna.
- [ ] Uji beban sederhana dengan sejumlah akun uji, pantau batas auth/email/storage/egress dan polling papan skor. Periksa nama panggilan dan data pribadi, izin pengelolaan rekaman, retensi, lalu minta persetujuan pemakaian.
- [ ] Deploy Vercel pada repo sendiri, env Production/Preview, redeploy setelah perubahan, cek redirect auth dan URL HTTPS. Baru bagikan ke peserta setelah hasil build dan integrasi sukses.
