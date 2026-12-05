# Panduan Alur Sistem — JasTipGo

Dokumen ini menjelaskan arsitektur aplikasi **JasTipGo** (React Native Expo Router + Web Service PHP di `backend/filezilla/` + MySQL kampus `react_160423189`), alur penggunaan *end-to-end*, tabel pemetaan fungsi lintas layer, serta panduan mengubah konfigurasi server/database.

---

## 1. Arsitektur Ringkas

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ 1. UI Screen Layer (src/app/ & src/components/common/)                     │
│    Layar Expo Router, validasi form, state UI, modal & navigasi            │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │ hooks (useAuth) & event handler
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ 2. State & Session Layer (src/context/AuthContext.tsx)                     │
│    Manajemen sesi user aktif, peran (Penitip/Jastiper), saldo & auto-login │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │ pemanggilan method terstruktur
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ 3. Service Layer (src/services/api.ts)                                     │
│    fetchFromPhpServer() + timeout (AbortController) + cek response.ok      │
│    URL server & konstanta diambil terpusat dari src/constants/appConfig.ts │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │ HTTP GET / POST ke file *.php
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ 4. Web Service Layer (backend/filezilla/*.php)                             │
│    26 file PHP terpisah per fitur (siap upload via FileZilla ke ubaya.fun) │
│    Koneksi DB terpusat di backend/filezilla/connection.php                 │
│    100% menggunakan mysqli Prepared Statements & transaksi SQL             │
└───────────────────────────────────┬────────────────────────────────────────┘
                                    │ mysqli prepared statements
                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│ 5. Database Layer (MySQL Kampus: react_160423189 — backend/database.sql)   │
│    9 tabel utama JasTipGo (struktur kampus, tidak diubah):                 │
│    users, trips, categories, items, item_categories,                       │
│    requests, orders, order_details, trip_checkins                          │
└────────────────────────────────────────────────────────────────────────────┘
```

### Catatan Penyimpanan Lokal (`AsyncStorage`)
Karena struktur database kampus (`react_160423189`) sudah dikunci dan hanya menyediakan 9 tabel utama di atas, ada 3 data pendukung yang disimpan secara rapi di `AsyncStorage` (dan tetap terintegrasi otomatis dengan proses backend):
1. **Keranjang Belanja (`jastipgo_cart`)** — penyimpanan sementara sebelum checkout ke `checkout.php`.
2. **Riwayat Transaksi Dompet (`jastipgo_transactions`)** — tercatat otomatis setiap kali `topup.php`, `checkout.php`, `confirmorder.php`, atau `cancelorder.php` berhasil.
3. **Ulasan & Rating Jastiper (`jastipgo_reviews`)** — tersimpan lokal dan otomatis digabungkan dengan daftar pesanan dari `orderlist.php`.

---

## 2. Panduan Alur Sistem End-to-End

### Alur 1: Inisialisasi Aplikasi, Auto-Login (`AsyncStorage`), Login, Register, Edit Profil & Switch Role
1. `RootLayout` & `NavigationGate` (`src/app/_layout.tsx`) memeriksa status sesi dari `AuthProvider` (`src/context/AuthContext.tsx`).
2. `AuthProvider` membaca sesi tersimpan melalui `api.getSavedSession()` (`AsyncStorage` key `jastipgo_user_session`). Jika ada, pengguna langsung diarahkan ke `/(main)`; jika belum, diarahkan ke `/(auth)/login`.
3. Di `LoginScreen` (`src/app/(auth)/login.tsx`), `handleSubmit()` memanggil `login()` (`login.php`) atau `register()` (`register.php`), lalu menyimpan data user ke `AsyncStorage`.
4. Perubahan nama akun di `ProfileScreen` (`handleSaveProfile`) memanggil `updateProfile()` → `updateprofile.php`, sedangkan tombol **Switch Role** (`handleSwitchRole`) memungkinkan 1 akun berpindah peran antara `Penitip` dan `Jastiper` melalui `AuthContext.switchRole()` → `switchrole.php`.

### Alur 2: Penitip — Jelajah Katalog, Pencarian, Filter Multi-Kategori & Detail Produk
1. `CatalogScreen` (`src/app/(main)/index.tsx`) memanggil `api.getCatalog(searchQuery, selectedCategory)` → `cataloglist.php` (`GET`) untuk mengambil barang aktif (`is_active = 1`, `stok > 0`) dari trip berstatus `Aktif` / `Live`.
2. Pencarian (`LIKE`) dan filter multi-kategori (`FIND_IN_SET`) diproses melalui relasi `items` ↔ `item_categories` ↔ `categories`.
3. Menekan kartu barang membuka `ProductDetailScreen` (`src/app/product/[id].tsx`) yang memanggil `api.getItemDetail(id)` → `cataloglist.php?item_id=...`.

### Alur 3: Penitip — Keranjang Belanja, Validasi Saldo & Checkout (*Escrow*)
1. Tambah barang dari Katalog atau Detail Produk menyimpan item sementara di `AsyncStorage` via `api.addToCart()`.
2. Di `CartScreen` (`src/app/cart.tsx`), pengguna dapat mencentang barang, mengubah kuantitas (`api.updateCartQuantity()`), atau menghapus item (`api.removeCartItem()`).
3. Saat menekan **Checkout dengan saldo** (`handleCheckout`), aplikasi memvalidasi `user.saldo >= totalPrice` lalu memanggil `api.checkoutWithSaldo()` → `checkout.php`.
4. Di dalam transaksi SQL, `checkout.php` memotong saldo Penitip (*escrow*), mencari `jastiper_id` aktual dari tabel `items` & `trips`, membuat header `orders` (status `Dipesan`), menyimpan `order_details`, serta mengurangi `items.stok`. Frontend kemudian mencatat mutasi keluar di riwayat dompet dan mengosongkan keranjang.

### Alur 4: Penitip — Ajukan *Custom Request* + Upload Foto Referensi (Base64)
1. Dari tombol `+` di header Katalog, Penitip membuka `RequestScreen` (`src/app/request.tsx`).
2. Foto referensi dipilih melalui `ImagePickerSheet` lalu diunggah Base64 oleh `api.uploadBase64Image('requests', base64Data)` ke `uploadimage.php` (tersimpan di `images/requests/`).
3. `handleSubmit()` mengambil trip aktif (`triplist.php`), lalu mengirim request lewat `api.createRequest()` → `newrequest.php` ke tabel `requests` (status `Menunggu`).

### Alur 5: Jastiper — Buka Trip, Edit Trip, Tambah/Edit/Hapus Barang + Upload Foto
1. **Buka Trip:** `OpenTripScreen` (`src/app/open-trip.tsx`) memvalidasi tanggal format `YYYY-MM-DD` (`normalizeToIsoDate`) lalu memanggil `api.createTrip()` → `newtrip.php`.
2. **Edit Trip:** `EditTripScreen` (`src/app/edit-trip.tsx`) memuat data trip dan barangnya lewat `api.getTripDetail(tripId)` → `triplist.php?trip_id=...`, lalu menyimpan perubahan lewat `api.updateTrip()` → `edittrip.php`.
3. **Tambah/Edit/Hapus Barang:** `ItemFormScreen` (`src/app/item-form.tsx`) mengunggah foto barang ke `uploadimage.php` (`id=items`), menyimpan/mengubah barang beserta multi-kategori ke `newitem.php`, atau menghapus barang (*soft delete* `is_active = 0`) lewat `deleteitem.php`.

### Alur 6: Jastiper — Dashboard (ACC/Tolak Request, Summary Belanjaan, Update Status Barang)
1. `DashboardJastiperScreen` (`src/app/(main)/dashboard-jastiper.tsx`) memuat data secara paralel dari `requestlist.php`, `summaryorders.php`, `triplist.php`, dan ulasan lokal.
2. **ACC / Tolak Request:** Menekan **ACC** (`handleConfirmApprove` → `api.approveRequest()` → `accrequest.php`) memperbarui status request menjadi `ACC` dan langsung menayangkan barang baru ke tabel `items` & `item_categories` dalam satu transaksi. Menekan **Tolak** memanggil `api.rejectRequest()` → `rejectrequest.php`.
3. **Summary & Update Status:** Tab Summary menampilkan rekap jumlah barang aktif per trip (`summaryorders.php`). Tombol **Tandai Dibeli** / **Tandai Tiba** memanggil `api.updateItemStatus()` → `updateitemstatus.php` untuk memajukan status di tabel `orders`.

### Alur 7: Live Trip — GPS Check-in + Foto Selfie & Pelacakan Peta
1. `LiveTripScreen` (`src/app/(main)/live-trip.tsx`) memuat trip aktif (`triplist.php`) dan daftar titik check-in (`checkinlist.php`), lalu menampilkan pin lokasi pada peta interaktif.
2. Peta interaktif OpenStreetMap + Leaflet (via `iframe` pada Web dan `react-native-webview` pada Android/iOS) menandai setiap titik check-in dengan pin khusus untuk titik terbaru (`is_new = true`).
3. Khusus peran **Jastiper**, modal check-in mengambil koordinat GPS (`expo-location`) dan **mewajibkan** pengambilan foto selfie (kamera depan / webcam) untuk verifikasi lokasi.
3. `handleSubmitCheckin()` mengunggah selfie ke `uploadimage.php` (`id=checkins`), lalu menyimpan koordinat, nama toko, URL foto, serta `waktu_checkin` (`H:i`) via `checkinlocation.php` ke tabel `trip_checkins`.

### Alur 8: Penyelesaian Pesanan, Pencairan Saldo, Pembatalan/Refund, Top-Up, Riwayat & Ulasan
1. **Pesanan Saya:** `OrdersScreen` (`src/app/(main)/orders.tsx`) memuat pesanan lewat `api.getOrders()` → `orderlist.php`.
2. **Konfirmasi Terima & Pencairan Escrow:** Untuk pesanan berstatus `Tiba`, `handleConfirmReceived()` → `confirmorder.php` mengubah status menjadi `Selesai` (`is_saldo_released = 1`) dan meneruskan saldo ke Jastiper.
3. **Pembatalan & Refund:** Untuk pesanan berstatus `Dipesan`, `handleCancelOrder()` → `cancelorder.php` mengembalikan saldo Penitip, memulihkan stok `items`, dan menghapus pesanan tersebut dalam satu transaksi.
4. **Top-Up & Riwayat Transaksi:** `SaldoScreen` (`src/app/(main)/saldo.tsx`) memanggil `topup.php` (cek saldo terbaru lewat `getsaldo.php`) dan menampilkan arus masuk/keluar dompet dari `AsyncStorage`.
5. **Ulasan & Rating:** Pada tab Riwayat (`Selesai`), Penitip dapat mengirim rating 1–5 dan komentar melalui `api.submitReview()` yang tampil pada kartu pesanan, tab Ulasan Dashboard Jastiper, dan Profil Jastiper.

---

## 3. Tabel Pemetaan Fungsi & Lokasi File

| Alur | Tahap / Aksi Pengguna | File & Fungsi Frontend | Fungsi Service (`src/services/api.ts`) | Endpoint FileZilla (`backend/filezilla/`) | Tabel MySQL / Penyimpanan |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Alur 1** | Auto-Login & Sesi | `src/app/_layout.tsx` (`NavigationGate`), `AuthContext.tsx` | `api.getSavedSession()` | — (Lokal) | `AsyncStorage` (`jastipgo_user_session`) |
| **Alur 1** | Login Akun | `src/app/(auth)/login.tsx` (`handleSubmit`) | `api.login()` | `POST` `login.php` | `users` |
| **Alur 1** | Register Akun Baru | `src/app/(auth)/login.tsx` (`handleSubmit`) | `api.register()` | `POST` `register.php` | `users` |
| **Alur 1** | Ubah Nama Profil | `src/app/(main)/profile.tsx` (`handleSaveProfile`) | `api.updateProfile()` | `POST` `updateprofile.php` | `users` |
| **Alur 1** | Switch Role | `src/context/AuthContext.tsx` (`switchRole`) | `api.switchRole()` | `POST` `switchrole.php` | `users` |
| **Alur 2** | Jelajah Katalog & Filter | `src/app/(main)/index.tsx` (`useFocusEffect`, `handleRefresh`) | `api.getCatalog()` | `GET` `cataloglist.php` | `items`, `trips`, `users`, `item_categories`, `categories` |
| **Alur 2** | Detail Produk | `src/app/product/[id].tsx` (`useEffect`) | `api.getItemDetail()` | `GET` `cataloglist.php?item_id=...` | `items`, `trips`, `users`, `item_categories`, `categories` |
| **Alur 3** | Kelola Keranjang Belanja | `src/app/cart.tsx`, `src/app/(main)/index.tsx`, `product/[id].tsx` | `getCart()`, `addToCart()`, `updateCartQuantity()`, `removeCartItem()` | — (Lokal) | `AsyncStorage` (`jastipgo_cart`) |
| **Alur 3** | Checkout Saldo (*Escrow*) | `src/app/cart.tsx` (`handleCheckout`) | `api.checkoutWithSaldo()` | `POST` `checkout.php` | `users`, `items`, `trips`, `orders`, `order_details` (+ log `AsyncStorage`) |
| **Alur 4** | Upload Foto Referensi | `src/app/request.tsx` (`handleImageSelected`) | `api.uploadBase64Image('requests', ...)` | `POST` `uploadimage.php` | File server `images/requests/` |
| **Alur 4** | Kirim Custom Request | `src/app/request.tsx` (`handleSubmit`) | `api.getTrips()`, `api.createRequest()` | `GET` `triplist.php`, `POST` `newrequest.php` | `trips`, `requests` |
| **Alur 5** | Buka Trip Baru | `src/app/open-trip.tsx` (`handleOpenTrip`) | `api.createTrip()` | `POST` `newtrip.php` | `trips` |
| **Alur 5** | Detail & Edit Trip | `src/app/edit-trip.tsx` (`loadTripData`, `handleSave`) | `api.getTripDetail()`, `api.updateTrip()` | `GET` `triplist.php?trip_id=...`, `POST` `edittrip.php` | `trips`, `items`, `item_categories`, `categories` |
| **Alur 5** | Upload Foto Barang | `src/app/item-form.tsx` (`handleImageSelected`) | `api.uploadBase64Image('items', ...)` | `POST` `uploadimage.php` | File server `images/items/` |
| **Alur 5** | Tambah / Edit Barang | `src/app/item-form.tsx` (`handleSave`) | `api.saveItem()` | `POST` `newitem.php` | `items`, `categories`, `item_categories` |
| **Alur 5** | Hapus Barang | `src/app/item-form.tsx` (`handleDeleteItem`) | `api.deleteItem()` | `POST` `deleteitem.php` | `items` |
| **Alur 6** | Daftar Request Masuk | `src/app/(main)/dashboard-jastiper.tsx` (`loadDashboardData`) | `api.getRequests()` | `GET` `requestlist.php` | `requests`, `users`, `trips` |
| **Alur 6** | ACC / Tolak Request | `src/app/(main)/dashboard-jastiper.tsx` (`handleConfirmApprove`, `handleRejectRequest`) | `api.approveRequest()`, `api.rejectRequest()` | `POST` `accrequest.php`, `POST` `rejectrequest.php` | `requests`, `items`, `categories`, `item_categories` |
| **Alur 6** | Summary & Update Status | `src/app/(main)/dashboard-jastiper.tsx` (`handleFilterTrip`, `handleUpdateItemStatus`) | `api.getSummary()`, `api.updateItemStatus()` | `GET` `summaryorders.php`, `POST` `updateitemstatus.php` | `orders`, `order_details`, `items`, `trips`, `users` |
| **Alur 7** | Peta & Riwayat Check-in | `src/app/(main)/live-trip.tsx` (`loadCheckins`) | `api.getTrips()`, `api.getCheckins()` | `GET` `triplist.php`, `GET` `checkinlist.php` | `trips`, `trip_checkins`, `users` |
| **Alur 7** | GPS Check-in + Selfie | `src/app/(main)/live-trip.tsx` (`handleSubmitCheckin`) | `api.uploadBase64Image('checkins', ...)`, `api.createCheckin()` | `POST` `uploadimage.php`, `POST` `checkinlocation.php` | File server `images/checkins/`, `trip_checkins` |
| **Alur 8** | Daftar Pesanan | `src/app/(main)/orders.tsx` (`loadOrders`) | `api.getOrders()` | `GET` `orderlist.php` | `orders`, `order_details`, `items`, `trips`, `users` |
| **Alur 8** | Konfirmasi Terima (Escrow) | `src/app/(main)/orders.tsx` (`handleConfirmReceived`) | `api.confirmOrderReceived()` | `POST` `confirmorder.php` | `orders`, `users` (+ log `AsyncStorage`) |
| **Alur 8** | Batalkan Pesanan & Refund | `src/app/(main)/orders.tsx` (`handleCancelOrder`) | `api.cancelOrder()` | `POST` `cancelorder.php` | `orders`, `order_details`, `items`, `users` (+ log `AsyncStorage`) |
| **Alur 8** | Cek Saldo & Top-Up | `src/app/(main)/saldo.tsx` (`handleTopup`), `AuthContext` | `api.getSaldo()`, `api.topupSaldo()` | `GET` `getsaldo.php`, `POST` `topup.php` | `users` (+ log `AsyncStorage`) |
| **Alur 8** | Riwayat Transaksi Dompet | `src/app/(main)/saldo.tsx` (`loadTransactions`) | `api.getTransactions()` | — (Lokal) | `AsyncStorage` (`jastipgo_transactions`) |
| **Alur 8** | Ulasan & Rating Jastiper | `src/app/(main)/orders.tsx`, `dashboard-jastiper.tsx`, `profile.tsx` | `api.submitReview()`, `api.getReviews()` | — (Lokal) | `AsyncStorage` (`jastipgo_reviews`) |

---

## 4. Daftar Konfigurasi & Panduan Mengganti Server / Database

### File Konfigurasi & Konstanta Terpusat
- **`src/constants/appConfig.ts`** — Menyimpan `API_BASE_URL`, `REQUEST_TIMEOUT_MS`, `ENABLE_OFFLINE_FALLBACK`, key `AsyncStorage`, daftar kategori, nominal top-up cepat, placeholder URL, koordinat peta default, dan akun demo login.
- **`src/constants/status.ts`** — Menyimpan konstanta peran (`USER_ROLES`) dan status (`TRIP_STATUS`, `REQUEST_STATUS`, `ORDER_STATUS`, `SUMMARY_STATUS`) yang 100% cocok dengan ENUM pada `backend/database.sql`.
- **`src/utils/date.ts` & `src/utils/error.ts`** — Helper format tanggal `YYYY-MM-DD` dan ekstraksi pesan error.
- **`backend/filezilla/connection.php`** — Satu-satunya file konfigurasi koneksi MySQL untuk seluruh endpoint PHP di `backend/filezilla/`.

### Cara Mengganti URL Server / NRP (Frontend)
Buka **`src/constants/appConfig.ts`** lalu ubah baris berikut:
```ts
export const API_BASE_URL = 'https://ubaya.fun/160423189'; // Ganti NRP / URL server Anda
export const REQUEST_TIMEOUT_MS = 10000;
export const ENABLE_OFFLINE_FALLBACK = true; // Ubah ke false jika ingin wajib online
```

### Cara Mengganti Kredensial Database (Backend FileZilla)
Buka **`backend/filezilla/connection.php`** lalu ubah 4 variabel koneksi di bagian atas, kemudian unggah semua file `.php` dalam folder `backend/filezilla/` ke server via FileZilla:
```php
$databaseHost = "localhost";
$databaseUser = "react_160423189";
$databasePassword = "ubaya";
$databaseName = "react_160423189";
```
