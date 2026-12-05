# JasTipGo — Aplikasi Jasa Titip (Expo React Native + PHP/MySQL)

Aplikasi mobile berbasis Expo Router (React Native) dengan Web Service PHP & MySQL (kampus Ubaya).

## Menjalankan Aplikasi

```bash
npm install
npx expo start
```

## Konfigurasi URL Server & Database

- **Frontend:** Ubah `API_BASE_URL` di `src/constants/appConfig.ts` (default: `https://ubaya.fun/160423189`).
- **Backend (FileZilla):** Seluruh file web service PHP berada di folder `backend/filezilla/`. Unggah isi folder tersebut ke server kampus via FileZilla. Konfigurasi koneksi database MySQL (`react_160423189`) ada di `backend/filezilla/connection.php`, dan dump struktur database kampus ada di `backend/database.sql`.

## Dokumentasi Alur Sistem

- Markdown: `docs/PANDUAN_ALUR_SISTEM.md`
- HTML (buka langsung di browser): `docs/panduan-alur-sistem.html`

## Validasi

```bash
npx expo lint
npx tsc --noEmit
```

## Credits Aset & Library Pihak Ketiga

- **Foto Placeholder & Demo:** [Unsplash](https://unsplash.com) (lisensi bebas royalti Unsplash License).
- **Peta Interaktif & Tile Map:** [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMap contributors) & [Leaflet](https://leafletjs.com/) (BSD-2-Clause).
- **Ikon UI:** [Ionicons](https://ionic.io/ionicons) via `@expo/vector-icons` (MIT License).
- **Komponen WebView Mobile:** `react-native-webview` (MIT License).

