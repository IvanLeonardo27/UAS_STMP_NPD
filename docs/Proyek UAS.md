# **1. Deskripsi Umum Proyek** 

**JasTipGo** adalah aplikasi mobile berbasis React Native yang menyediakan platform perantara untuk jasa penitipan barang (Jastip). Aplikasi mempunyai backend **Web Service PHP + MySQL** di server https://ubaya.fun/[NRP]. 

**<mark>Sistem Akses Peran:</mark>** <mark>Pengguna dapat berperan sebagai</mark> _<mark>Penitip</mark>_ <mark>(membuat request barang & belanja via cart) maupun</mark> _<mark>Jastiper</mark>_ <mark>(membuka Open Trip dengan tanggal berangkat/kembali, memasukkan barang/stok, mengACC request, serta melakukan tracking GPS check-in lokasi toko).</mark> 

# **2. Spesifikasi Layar & Ketentuan Teknis Detail** 

## **A. Otentikasi, Peran & SharedPreferences (Bobot: 10%)** 

- **<mark>R</mark> egistrasi & Login Peran:** Pengguna mendaftar akun terlebih dahulu. Satu akun dapat berperan sebagai jastiper atau penitip. Sesi user_id dan peran aktif disimpan menggunakan SharedPreferences. Jika sesi tersimpan, aplikasi wajib melompati layar login (Auto-Login). 

## **B. Halaman Utama Tile & Filter Multi-Kategori (Bobot: 5%)** 

- **<mark>K</mark> atalog Berbentuk Tile Card:** Tampilan utama menyajikan daftar barang dalam bentuk _Tile Grid_ yang memuat foto, nama barang, nama trip, sisa stok, dan harga dari barang. Barang yang ditampilkan adalah yang trip nya sedang aktif. Fitur pencarian mendukung kombinasi Nama Barang, Nama Trip/Destinasi, dan Kategori. 

- **<mark>M</mark> ulti-Kategori (Many-to-Many):** 1 barang titipan dapat memiliki lebih dari 1 kategori (contoh: "Tokyo Banana" berkategori _Kuliner_ sekaligus _Oleh-oleh_ ). 

## **C. Form Submission Open Trip, Request & Edit Data (Bobot: 20%)** 

- **<mark>O</mark> pen Trip & Catalog Management:** Jastiper dapat membuka trip dengan mengisi nama trip, tanggal keberangkatan, tanggal kembali, serta lokasi tujuan. Setiap trip memiliki daftar barang yang akan dibeli selama trip. Detail barang tersebut adalah nama, harga, deskripsi, foto, dan stok. 

- **<mark>A</mark> dd Request & ACC Request:** Apabila penitip ingin titip barang yang tidak ada dalam katalog barang trip, maka penitip dapat mengajukan barang dengan cara membuat request. Jastiper dapat menyetujui request dan menetapkan kuantitas stok agar otomatis tayang di katalog. 

- <mark>●</mark> **<mark>E</mark> dit Data:** Jastiper dapat mengedit postingan trip/barang (data pre-filled dari server) dan memperbaruinya di database. 

- **<mark>S</mark> ummary** : Jastiper dapat melihat summary barang-barang apa saja yang telah dipesan oleh seluruh pembeli 

## **D. Image Picking & Base64 Uploading (Bobot: 5%)** 

- **<mark>I</mark> magePicker Plugin:** Pilihan foto melalui ModalBottomSheet (Kamera atau Galeri). Foto dikonversi ke string **Base64** dan dikirim via POST ke uploadimage.php di server ubaya.fun/[NRP]. Berkas disimpan di direktori server images/[id]/[timestamp].png. 

## **E. Shopping Cart (Bobot: 10%)** 

- <mark>P</mark> enitip dapat menambahkan barang ke dalam keranjang dan melakukan check out. Setelah checkout, maka barang tersebut akan terhapus dari cart. 

## **G. Saldo (Bobot: 10%)** 

- <mark>P</mark> embayaran dilakukan menggunakan saldo penitip. Saldo akan berpindah ke saldo jastiper apabila transaksi telah selesai. 

- <mark>T</mark> opup saldo dilakukan dengan form topup sederhana yang langsung memasukkan nilai topup. 

## **H. Live Trip Tracking GPS (Bobot: 15%)** 

- **<mark>G</mark> PS Check-in & Tracking Peta:** Saat trip berstatus _Berangkat / Live Trip_ pada tanggalnya, Jastiper dapat menekan tombol _"Check-in Lokasi Saat Ini"_ . Saat melakukan Check-in Lokasi, dilakukan bersamaan dengan foto selfie. Sehingga meminimalkan penggunaan fake gps. 

- <mark>P</mark> enitip dapat melacak riwayat check-in Jastiper pada peta interaktif secara real-time. 

## **I. Web Service Backend API (Bobot: 10%)** 

- <mark>S</mark> eluruh Web Service (PHP API + MySQL) aktif di **https://ubaya.fun/[NRP]** menyediakan endpoint: Auth, Search/Tile Catalog, Insert Trip & Request, ACC Request, Edit Data, Upload Base64 Image, GPS Check-in, dan Checkout Header-Detail. 

# **3. Matriks Rubrik Penilaian (Total 100 Poin)** 

|Komponen Layar / Fitur|Poin Maks|
|---|---|
|**1. Otentikasi & SharedPref**|**10**|
|**2. Tile View & Multi-Kategori**|**5**|
|**3. Form Input, Request & Edit**|**20**|





<!-- Start of picture text -->
4. Image Pick & Uploading 5<br>5. Cart  10<br>6. Mekanisme Saldo  10<br>7. GPS Tracking  15<br>8. Web Service (ubaya.fun) 10<br>9. 3 fitur tambahan untuk meningkatkan fungsionalitas aplikasi 15<br>TOTAL POIN PENILAIAN 100<br><!-- End of picture text -->

# **4. Ketentuan Pengerjaan & Pengumpulan** 

<mark>1.</mark> **<mark>K</mark> etentuan Kelompok & Framework:** Proyek dikerjakan secara berkelompok (maksimal 3 Orang, boleh lintas KP) dengan framework React Native. Pengerjaan dengan framework lain otomatis menggugurkan proyek Anda (Nilai UAS = 0). 

<mark>2. D</mark> iperbolehkan menggunakan library selain yang diajarkan di kelas dan aset bebas royalti (wajib menuliskan credits). 

<mark>3. K</mark> umpulkan dalam bentuk ZIP bernama JasTipGo_[NRP1]_[NRP2]_[NRP3].zip (isi: folder app). Kumpulkan di ULS sebelum tenggat waktu. 

<mark>4.</mark> **<mark>P</mark> enalti Keterlambatan & Sanksi Plagiarisme:** Penalti keterlambatan 1 poin per menit (maksimal 30 menit). Keterlambatan lebih dari 1 jam menyebabkan Anda tidak diperbolehkan mengikuti demo. Segala bentuk kecurangan/plagiarisme menyebabkan Nilai Akhir Semester (NAS) langsung dinolkan. 

