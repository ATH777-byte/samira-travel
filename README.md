# Web Travel Umroh

Situs paket umrah dengan pemesanan lewat WhatsApp dan panel operasional untuk admin.

- **Publik:** beranda, daftar paket (filter bulan dan harga), detail paket, tentang, kontak.
- **Pemesanan:** tombol "Pesan lewat WhatsApp" meminta nama, nomor telepon, dan jumlah jamaah, lalu membuka WhatsApp dengan pesan yang sudah terisi (nama paket, harga, nomor telepon, dan data paket: tanggal berangkat, durasi, kota, maskapai, hotel Makkah dan Madinah). Pesanan juga tercatat di panel admin.
- **Panel admin (`/admin`):** ringkasan, kelola paket (termasuk kuota dan sisa kursi), data pemesan dengan status, unduh CSV, dan pengaturan (nomor WhatsApp, alamat, nomor izin PPIU).
- **Teknologi:** React + Vite, Supabase (database dan login), Vercel (hosting).

## Coba dulu tanpa database (mode demo)

```bash
npm install
npm run dev
```

Tanpa file `.env`, web berjalan dalam mode demo dengan data contoh yang tersimpan di browser.
Panel `/admin` selalu meminta login. Di mode demo, akun login ditetapkan pemilik web (disimpan sebagai hash di `src/lib/demo.js`). Untuk penggunaan sungguhan, buat akun di Supabase (lihat bawah).

## Pasang dengan database sungguhan

1. **Buat proyek Supabase** di supabase.com (gratis untuk mulai).
2. **Buat tabel:** buka *SQL Editor*, tempel isi `supabase/schema.sql`, tekan *Run*.
3. **(Opsional) Data contoh:** jalankan `supabase/data-contoh.sql`. Semua nilainya hanya contoh.
4. **Buat akun admin:** *Authentication > Users > Add user* (isi email dan kata sandi, centang *Auto Confirm User*). Lalu buka `supabase/jadikan-admin.sql`, ganti emailnya, dan *Run*.
5. **Salin kunci:** *Project Settings > API*. Salin `Project URL` dan `anon public key`.
6. **Isi `.env`:** salin `.env.example` menjadi `.env` lalu isi kedua nilai itu.
7. **Deploy ke Vercel:** unggah proyek ke GitHub, di Vercel pilih *Add New Project*, impor repo itu, dan isi dua *Environment Variables* yang sama (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). `vercel.json` sudah mengatur agar semua alamat halaman berfungsi.
8. **Lengkapi data:** masuk ke `/admin/pengaturan`, isi nama travel, **nomor WhatsApp** (tombol pesan memakai nomor ini), alamat, dan **nomor izin PPIU**. Setelah itu tambahkan paket dan kurma.

## Yang perlu Anda isi sendiri

- **Nomor WhatsApp** (Pengaturan). Tanpa ini tombol pesan menampilkan pesan kesalahan.
- **Nomor izin PPIU** dari Kemenag. Penyelenggara umrah di Indonesia wajib menampilkannya.
- **Data paket sungguhan.** Hotel, maskapai, harga, tanggal, dan fasilitas di data contoh hanyalah contoh.
- **Teks halaman Tentang** ada di `src/pages/About.jsx`, dan daftar pertanyaan umum ada di `src/pages/Home.jsx`. Sesuaikan dengan kebijakan travel Anda.

## Keamanan

- Pengunjung hanya bisa **menambah** pesanan dan **membaca** paket serta kurma yang aktif. Mereka tidak bisa membaca data pemesan lain. Ini dijaga oleh aturan RLS di `schema.sql`, bukan oleh tampilan web.
- Hanya akun yang terdaftar di tabel `admin_users` yang bisa mengelola data.
- Kunci `anon` aman berada di web karena dibatasi aturan tadi. **Jangan pernah** memakai kunci `service_role` di proyek ini.
- Data pemesan berisi nama dan nomor telepon (data pribadi). Batasi siapa yang punya akun admin.

## Struktur

```
src/lib/api.js       data: Supabase (atau mode demo bila .env kosong)
src/lib/wa.js        pembuat pesan WhatsApp dan tautan wa.me
src/pages/           halaman publik
src/admin/           panel operasional
src/styles.css       seluruh gaya
supabase/            skema dan data contoh
```

## Catatan teknis

- Pesan WhatsApp dibuat di `src/lib/wa.js` (`packageMessage` dan `productMessage`). Ubah teksnya di sana bila ingin format lain.
- Nomor telepon ditulis `0812...` otomatis diubah ke format `62812...` yang dibutuhkan WhatsApp.
- Pembayaran sepenuhnya manual lewat WhatsApp. Belum ada pembayaran online.


## Panel operasional (`/admin`)

Tim operasional mengubah nama paket, harga, tanggal, hotel, maskapai, kuota, sisa kursi, fasilitas, dan rencana perjalanan lewat **Paket umrah**. Perubahan langsung tampil di web.
Tambah anggota tim: buat user di *Authentication > Users*, lalu jalankan `supabase/jadikan-admin.sql` dengan email orang itu.
Empat paket awal (Majol, Sukari, Safawi, Safara) ada di `supabase/data-contoh.sql`. **Harga dan hotel di sana hanya contoh**, ganti lewat panel.

## Keamanan dan anti-spam

- Jalankan `supabase/anti-spam.sql` sekali di SQL Editor: memvalidasi nama dan nomor HP, membatasi 3 pesanan per nomor dan 10 per jaringan setiap jam.
- Formulir pemesanan punya kolom jebakan bot, jeda minimal, batas 5 pesanan per jam per perangkat, dan pembersihan input.
- `vercel.json` memasang header keamanan (CSP, HSTS, anti-clickjacking). Workflow `Security Scan` menjalankan npm audit, pemindai secret, dan CodeQL tiap push.
- Jangan pernah meng-commit file `.env`. Gunakan `.env.example` sebagai contoh.
