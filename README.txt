Database Mission - Kelompok 5 (PTI 2025A)
Tema No. 4: Basis Data (UAS Strategi Pembelajaran Kejuruan)

Struktur File:
- index.html   (Halaman utama game digital interaktif)
- style.css    (Desain modern glassmorphism, jalur papan zig-zag 4 zona, animasi & responsif)
- data.js      (Sumber data tunggal: meta kelompok, 6 modul, 24 petak 4 zona, & 30 kartu soal)
- script.js    (Engine game: setup tim, lempar dadu urutan, juru jawab bergantian, deck reshuffle, timer 30d & 35m, feedback guru, leaderboard & refleksi)
- kartu.html   (Halaman kartu siap cetak PDF: 30 kartu soal + 24 kartu modul + desain belakang)

Fitur Sesuai Ketentuan UAS:
1. Papan 24 petak dalam 4 zona pembelajaran (Konsep & Tabel, Key & Relasi ERD, Query SQL, Normalisasi & Kasus) dengan alur zig-zag (ular) START -> FINISH.
2. 30 kartu soal berkode unik (M-01 s.d. M-12 Mudah, S-01 s.d. S-12 Sedang, K-01 s.d. K-06 Kasus) dengan snippet SQL/skema tabel, kocok tanpa ulang & otomatis kocok ulang saat habis.
3. Setup 2-4 tim (default 4 tim), nama anggota untuk rotasi Juru Jawab (Cooperative Learning), dan lempar dadu penentuan urutan bermain.
4. Timer diskusi per soal (default 30 detik) dan timer sesi bermain kelas (default 35 menit, bisa dijeda).
5. Efek Optimasi (+2) & Deadlock (-2) tidak menjalankan petak tujuan lagi.
6. Umpan balik & penjelasan guru setiap selesai menjawab (benar, salah, maupun waktu habis).
7. Layar akhir menampilkan peringkat lengkap serta daftar soal sulit untuk sesi Diskusi & Refleksi 10 menit.
8. Tombol "Panduan" memuat tab Aturan Main, Strategi UAS (GBL/PBL/Cooperative Learning + skenario 60 menit), Kunci Jawaban 30 kartu (bisa dicari/filter), & Identitas Kelompok.

Cara Menjalankan:
1. Pastikan semua file berada di dalam satu folder yang sama.
2. Buka `index.html` di browser (Chrome/Edge/Firefox).
3. Untuk mencetak kartu atau menyimpan ke PDF (folder Google Drive `02_Desain Kartu Tantangan`), klik tombol "Kartu Cetak" di header atau buka `kartu.html`, lalu tekan Ctrl+P.

PENTING (Edit Identitas Kelompok):
- Buka file `data.js` lalu ganti placeholder pada bagian `GAME_META.members` dengan Nama & NPM asli anggota Kelompok 5.
