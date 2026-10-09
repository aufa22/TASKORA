<div align="center">

# ✔ TASKORA
### Task Management · Focus Timer · Mood Tracker

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)

**Kelola tugas, jaga fokus, dan pilih ritme kerja sesuai mood.**

Prototipe Aplikasi Web · Mata Kuliah Rekayasa Kebutuhan

</div>

---

## Overview

**TASKORA** menyatukan pengelolaan tugas, timer fokus, dan rekomendasi berbasis mood dalam satu dashboard. Proyek ini menggunakan HTML, CSS, dan Vanilla JavaScript, dengan **Supabase Auth** untuk akun serta **localStorage per pengguna** untuk data produktivitas.

Implementasi tidak membutuhkan langkah build atau server aplikasi. Berkas frontend dapat disajikan melalui static hosting, termasuk GitHub Pages; autentikasi tetap bergantung pada layanan Supabase.

## Features

| Fitur | Perilaku |
|---|---|
| 🔐 Akun | Registrasi, login email/password, pemeriksaan sesi, dan logout |
| 📝 To-do list | Tambah, edit nama, hapus, dan tandai tugas selesai |
| 🎯 Prioritas | Low, Medium, dan High |
| 📅 Deadline | Tanggal opsional dengan penanda lewat deadline, hari ini, atau besok |
| 🔎 Filter | Semua, aktif, dan selesai |
| ⏱️ Fokus | Timer 25 menit dengan pencatatan sesi yang selesai |
| ☕ Istirahat | 5 menit setelah fokus; 30 menit setiap sesi fokus ketiga pada hari tersebut |
| 📊 Statistik | Total tugas, tugas selesai, fokus hari ini, dan streak hari aktif |
| 😊 Mood | Pilihan mood terakhir dan rekomendasi tugas aktif berdasarkan prioritas |
| 💾 Penyimpanan | Data lokal dipisahkan berdasarkan ID akun |

Timer istirahat siap dimulai setelah fokus selesai; pengguna menekan **Start** untuk menjalankannya. **Reset** mengembalikan timer ke sesi fokus 25 menit tanpa menghapus menit fokus yang sudah tercatat. Deadline ditampilkan di dashboard, tanpa notifikasi push.

## User Flow

1. Buat akun atau login menggunakan email dan password.
2. Tambahkan tugas dengan prioritas serta deadline opsional.
3. Gunakan filter untuk melihat tugas aktif atau selesai.
4. Jalankan sesi fokus; menit fokus dicatat setelah sesi selesai.
5. Pilih mood untuk menampilkan rekomendasi tugas yang belum selesai.
6. Pantau ringkasan tugas dan streak pada dashboard.

Registrasi mengikuti pengaturan konfirmasi email Supabase. Jika layanan mengembalikan sesi aktif, pengguna masuk ke dashboard; jika belum, aplikasi menampilkan instruksi konfirmasi email.

## Requirements Traceability

Pemetaan kebutuhan disusun dari perilaku prototipe yang diimplementasikan, mencakup **10 kebutuhan fungsional** dan **5 kebutuhan nonfungsional**. Kriteria penerimaan serta lokasi implementasi tersedia pada [docs/requirements.md](docs/requirements.md).

Dokumen ini merupakan pemetaan implementasi, bukan klaim hasil validasi stakeholder.

## Architecture & Storage

| Komponen | Tanggung jawab |
|---|---|
| HTML & CSS | Halaman registrasi, login, dan dashboard |
| `app.js` | Validasi input dan alur autentikasi |
| Supabase Auth | Akun, sesi, login, dan logout |
| `dashboard.js` | Interaksi dashboard dan rendering tugas |
| `taskora-core.js` | Aturan data, statistik, rekomendasi, dan timer |
| localStorage | Tugas, menit fokus per tanggal, hari aktif, dan mood terakhir |

Data produktivitas tetap berada di browser; Supabase tidak digunakan untuk sinkronisasi tugas. Kunci penyimpanan berbentuk `taskora:v2:<user-id>`. Data lama dengan kunci bersama seperti `tasks` tetap dibiarkan di browser dan tidak otomatis dihubungkan ke akun tertentu.

Streak dihitung dari tanggal lokal dengan minimal satu sesi fokus selesai. Beberapa sesi pada hari yang sama tetap dihitung sebagai satu hari aktif. Mood yang disimpan adalah pilihan terakhir, tanpa histori harian.

## Project Structure

| File | Isi |
|---|---|
| `index.html` | Registrasi dan pintu masuk situs |
| `login.html` | Login akun |
| `dashboard.html` | Dashboard produktivitas |
| `style.css` | Tampilan halaman akun |
| `dashboard.css` | Tampilan dashboard dan media query |
| `app.js` | Alur autentikasi |
| `dashboard.js` | Interaksi tugas, timer, mood, dan statistik |
| `taskora-core.js` | Logika bersama yang dapat diuji |
| `supabase.js` | Konfigurasi client Supabase |
| `tests/` | Pengujian logika inti dan autentikasi |
| `docs/requirements.md` | Pemetaan kebutuhan dan kriteria penerimaan |

## Run Locally

Dari folder utama proyek, jalankan server statis:

```bash
python -m http.server 8000
```

Buka [http://localhost:8000](http://localhost:8000). Tidak ada paket frontend yang perlu diinstal. Koneksi internet diperlukan untuk Supabase JS dari CDN, Supabase Auth, dan Google Fonts.

### Supabase Configuration

`supabase.js` memakai URL proyek dan **public anon key**. Konfigurasi bawaan berasal dari proyek yang diunggah; ketersediaan layanan dan pengaturan autentikasinya belum diuji terhadap akun nyata.

Untuk menggunakan proyek Supabase sendiri, isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` dengan konfigurasi client publik proyek tersebut. Konfirmasi email dan URL tujuan email mengikuti pengaturan Supabase Auth. Secret key atau `service_role` tidak digunakan oleh frontend.

## Validation

Pengujian menggunakan **Node.js 18+**:

```bash
node --test tests/*.test.cjs
```

**15 pengujian otomatis berhasil**, mencakup:

- Validasi registrasi, konfirmasi email, login berhasil/gagal, dan kegagalan jaringan.
- Penyimpanan terpisah antar akun serta pemulihan data JSON tidak valid.
- Pembaruan tugas berdasarkan ID stabil.
- Fokus per hari, streak, rekomendasi mood, dan validasi tanggal.
- Timer berdasarkan waktu berlalu, pencegahan Start berulang, serta penyelesaian sesi sekali.

Pengujian autentikasi memakai mock Supabase. Struktur HTML, tautan berkas lokal, dan sintaks JavaScript telah diperiksa. Pengujian visual browser serta login dengan layanan Supabase nyata belum dilakukan.

## Prototype Scope

TASKORA merupakan prototipe frontend dengan penyimpanan lokal. Catatan produktivitas tidak tersinkron antar perangkat dan dapat hilang jika data browser dihapus. Pemisahan kunci per akun bukan enkripsi penyimpanan.

Timer aktif tidak dipulihkan setelah reload; sesi fokus yang telah selesai tetap tersimpan. Pengoperasian menggunakan satu tab aktif per akun. Rekomendasi mood memakai aturan prioritas sederhana, tanpa model AI atau analisis psikologis.

## References

- [Supabase — JavaScript Auth](https://supabase.com/docs/reference/javascript/auth)
- [Supabase — Create a User](https://supabase.com/docs/reference/javascript/auth-signup)
- [Supabase — Client Initialization](https://supabase.com/docs/reference/javascript/initializing)

---

<div align="center">

**TASKORA · Rekayasa Kebutuhan**  
*Tasks in order. Focus in motion.*

</div>
