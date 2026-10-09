# Pemetaan Kebutuhan dan Implementasi

Dokumen ini memetakan perilaku prototipe TASKORA yang tersedia. Daftar ini bukan hasil wawancara stakeholder atau pengganti SRS yang telah divalidasi.

| ID | Kebutuhan fungsional | Kriteria penerimaan | Implementasi |
|---|---|---|---|
| FR-01 | Registrasi akun | Email wajib valid; password minimal 6 karakter; tampilkan pesan konfirmasi jika belum ada sesi | `index.html`, `app.js` |
| FR-02 | Login dan logout | Login berhasil membuka dashboard; login gagal tetap di halaman login; logout berhasil kembali ke login | `login.html`, `app.js`, `dashboard.js` |
| FR-03 | Pengelolaan tugas | Tambah nama, prioritas, deadline; edit nama; hapus; tandai selesai | `dashboard.js` |
| FR-04 | Filter tugas | Semua/aktif/selesai; tindakan selalu mengenai ID tugas yang dipilih | `dashboard.js`, `taskora-core.js` |
| FR-05 | Informasi deadline | Tugas aktif diberi keterangan lewat deadline, hari ini, atau besok | `dashboard.js` |
| FR-06 | Timer fokus | Fokus 25 menit; selesai sekali; reset tidak menghapus catatan fokus | `dashboard.js`, `taskora-core.js` |
| FR-07 | Timer istirahat | Setelah fokus selesai, siapkan 5 menit istirahat; setiap sesi ketiga pada hari tersebut menyiapkan 30 menit | `dashboard.js`, `taskora-core.js` |
| FR-08 | Statistik | Total/selesai sesuai tugas; menit fokus per tanggal lokal; streak berdasarkan hari dengan sesi fokus selesai | `taskora-core.js`, `dashboard.js` |
| FR-09 | Mood dan rekomendasi | Pilihan mood tersimpan; rekomendasi berdasarkan prioritas hanya memakai tugas aktif | `taskora-core.js`, `dashboard.js` |
| FR-10 | Pemisahan data lokal | Akun berbeda memakai kunci penyimpanan berbeda pada browser yang sama | `taskora-core.js` |

| ID | Kebutuhan nonfungsional | Implementasi / cakupan |
|---|---|---|
| NFR-01 | Tampilan menyesuaikan lebar layar | Media query pada CSS; belum divalidasi visual pada browser dalam lingkungan pengujian ini |
| NFR-02 | Input pengguna diperlakukan sebagai teks | Nama tugas dan rekomendasi dirender memakai `textContent` |
| NFR-03 | Galat layanan ditampilkan | Pesan registrasi/login, kegagalan jaringan, dan penyimpanan tidak tersedia |
| NFR-04 | Perilaku dapat diuji | 15 pengujian Node untuk logika inti dan autentikasi dengan mock |
| NFR-05 | Dapat disajikan sebagai berkas statis | HTML/CSS/JS tanpa langkah build; layanan Supabase dan CDN tetap memerlukan koneksi internet |

## Batas Sistem

Data tugas, mood terakhir, dan statistik disimpan pada browser per user ID. Tidak ada sinkronisasi database, kolaborasi, atau histori mood harian. Timer yang sedang berjalan tidak dipulihkan setelah reload; catatan sesi fokus yang telah selesai tetap tersimpan. Satu tab aktif per akun digunakan sebagai skenario operasional prototipe.
