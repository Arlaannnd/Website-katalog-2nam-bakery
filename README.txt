2NAM BAKERY - FRONT-END DEMO

TUJUAN
Versi ini dibuat agar halaman Admin dan Pelanggan dapat dipresentasikan tanpa backend atau database online.

CARA MENJALANKAN
1. Ekstrak folder ZIP.
2. Buka folder dengan Visual Studio Code.
3. Jika tersedia, jalankan Live Server.
4. Buka index.html untuk halaman Admin.
5. Buka customer.html untuk halaman Pelanggan.
6. Gunakan browser dan origin yang sama untuk kedua halaman agar localStorage yang sama dapat dibaca.

DEMO ADMIN
- Tambah produk dan upload gambar.
- Edit atau hapus produk.
- Tambah dan hapus kategori.
- Cari dan filter produk.
- Dashboard menghitung jumlah produk dan kategori.

DEMO PELANGGAN
- Membaca produk yang disimpan dari halaman Admin.
- Cari/filter produk.
- Tambahkan produk ke keranjang dan ubah jumlah.
- Tombol WhatsApp menyusun pesan pesanan otomatis.

PENTING
- Data hanya tersimpan di localStorage browser/perangkat ini.
- Ini bukan database online dan bukan sinkronisasi lintas perangkat.
- Untuk demo admin dan pelanggan, buka keduanya pada browser yang sama dan melalui alamat/origin yang sama (misalnya keduanya melalui Live Server).
- Ganti nomor WhatsApp di customer.js pada konstanta WHATSAPP_NUMBER.
- Fitur WhatsApp membutuhkan koneksi internet.
- Jika localStorage browser dihapus, data demo ikut terhapus.
- Foto dioptimalkan menjadi JPEG agar ukuran penyimpanan lebih kecil.
