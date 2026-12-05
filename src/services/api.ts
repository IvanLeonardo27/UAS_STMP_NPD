import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  User,
  Item,
  SaveItemPayload,
  Trip,
  CustomRequest,
  CartItem,
  Order,
  TripCheckin,
  PenitipLiveTrip,
  OrderSummaryItem,
  OrderSummaryResponse,
  UserRole,
  WalletTransaction,
  JastipReview,
} from '@/types/jastip';
import {
  ALL_FILTER_OPTION,
  API_BASE_URL,
  APP_CATEGORIES,
  DEFAULT_BALANCE,
  ENABLE_OFFLINE_FALLBACK,
  PLACEHOLDER_IMAGE_URLS,
  REQUEST_TIMEOUT_MS,
  STORAGE_KEYS,
} from '@/constants/appConfig';
import {
  ORDER_STATUS,
  REQUEST_STATUS,
  SUMMARY_STATUS,
  TRIP_STATUS,
  UpdatableOrderItemStatus,
  USER_ROLES,
  WALLET_TRANSACTION_TYPE,
} from '@/constants/status';
import { formatDateTimeToSql, formatTimeHm } from '@/utils/date';
import { getErrorMessage } from '@/utils/error';

export { API_BASE_URL };

// Format umum balasan JSON dari file PHP di backend/filezilla/
interface PhpApiResponse<T = unknown> {
  result: 'success' | 'error';
  message?: string;
  data?: T;
  saldo?: number;
  role?: UserRole;
  nama?: string;
  trip_id?: number;
  item_id?: number;
  request_id?: number;
  order_id?: number;
  order_code?: string;
  new_saldo?: number;
  checkin_id?: number;
  waktu_checkin?: string;
  image_url?: string;
  invalid_item_ids?: number[];
}

// Error khusus jika server membalas gagal karena aturan bisnis (misal password salah / saldo kurang)
class ServerValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ServerValidationError';
  }
}

export class InactiveTripCheckoutError extends ServerValidationError {
  invalidItemIds: number[];

  constructor(message: string, invalidItemIds: number[]) {
    super(message);
    this.name = 'InactiveTripCheckoutError';
    this.invalidItemIds = invalidItemIds;
  }
}

type LocalUserAccount = User & { password?: string };

// Data awal lokal (hanya dipakai jika ENABLE_OFFLINE_FALLBACK = true dan server tidak terjangkau)
const INITIAL_USERS: LocalUserAccount[] = [
  {
    id: 1,
    nama: 'Kevin Jastiper',
    email: 'kevin@jastipgo.com',
    role: USER_ROLES.JASTIPER,
    saldo: DEFAULT_BALANCE.jastiper,
    password: '123456',
  },
  {
    id: 2,
    nama: 'Rani Wijaya',
    email: 'rani@email.com',
    role: USER_ROLES.PENITIP,
    saldo: DEFAULT_BALANCE.penitip,
    password: '123456',
  },
];

const INITIAL_TRIPS: Trip[] = [];

const INITIAL_ITEMS: Item[] = [];

const INITIAL_REQUESTS: CustomRequest[] = [];

const INITIAL_CHECKINS: TripCheckin[] = [];

const INITIAL_ORDERS: Order[] = [];

const INITIAL_TRANSACTIONS: WalletTransaction[] = [];

// --- HELPER HTTP SEDERHANA (GET & POST KE FILE PHP DI SERVER) ---
async function fetchFromPhpServer<T>(
  phpFileName: string,
  method: 'GET' | 'POST',
  params?: Record<string, string>
): Promise<PhpApiResponse<T>> {
  const abortController = new AbortController();
  const timeoutId = setTimeout(() => abortController.abort(), REQUEST_TIMEOUT_MS);

  try {
    const cleanBaseUrl = API_BASE_URL.replace(/\/+$/, '');
    let requestUrl = `${cleanBaseUrl}/${phpFileName}`;

    const requestOptions: RequestInit = {
      method,
      signal: abortController.signal,
    };

    if (method === 'GET' && params && Object.keys(params).length > 0) {
      requestUrl += `?${new URLSearchParams(params).toString()}`;
    }

    if (method === 'POST' && params) {
      requestOptions.headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
      requestOptions.body = new URLSearchParams(params).toString();
    }

    const response = await fetch(requestUrl, requestOptions);
    const responseText = await response.text();

    let jsonData: PhpApiResponse<T>;
    try {
      jsonData = JSON.parse(responseText) as PhpApiResponse<T>;
    } catch {
      throw new Error(`Respons dari ${phpFileName} bukan JSON valid (HTTP ${response.status}).`);
    }

    if (!response.ok) {
      if (jsonData.result === 'error' && jsonData.message && response.status < 500) {
        if (Array.isArray(jsonData.invalid_item_ids) && jsonData.invalid_item_ids.length > 0) {
          throw new InactiveTripCheckoutError(jsonData.message, jsonData.invalid_item_ids);
        }
        throw new ServerValidationError(jsonData.message);
      }
      throw new Error(jsonData.message || `Gagal mengakses ${phpFileName} (HTTP ${response.status}).`);
    }

    if (jsonData.result === 'error') {
      if (Array.isArray(jsonData.invalid_item_ids) && jsonData.invalid_item_ids.length > 0) {
        throw new InactiveTripCheckoutError(
          jsonData.message || 'Beberapa barang berasal dari trip yang sudah tidak aktif.',
          jsonData.invalid_item_ids
        );
      }
      throw new ServerValidationError(jsonData.message || 'Permintaan ditolak oleh server.');
    }

    return jsonData;
  } catch (error: unknown) {
    if (error instanceof ServerValidationError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Koneksi ke server melebihi batas waktu (timeout).');
    }
    throw new Error(getErrorMessage(error, 'Tidak dapat terhubung ke server JasTipGo.'));
  } finally {
    clearTimeout(timeoutId);
  }
}

function shouldUseOfflineFallback(error: unknown): boolean {
  if (error instanceof ServerValidationError) {
    return false;
  }
  return ENABLE_OFFLINE_FALLBACK;
}

class JastipApiService {
  private async ensureLocalSeeded(): Promise<void> {
    try {
      const defaultDataPairs: [string, unknown][] = [
        [STORAGE_KEYS.USERS, INITIAL_USERS],
        [STORAGE_KEYS.TRIPS, INITIAL_TRIPS],
        [STORAGE_KEYS.ITEMS, INITIAL_ITEMS],
        [STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS],
        [STORAGE_KEYS.CHECKINS, INITIAL_CHECKINS],
        [STORAGE_KEYS.ORDERS, INITIAL_ORDERS],
        [STORAGE_KEYS.TRANSACTIONS, INITIAL_TRANSACTIONS],
      ];

      for (const [storageKey, defaultValue] of defaultDataPairs) {
        const existingData = await AsyncStorage.getItem(storageKey);
        if (!existingData) {
          await AsyncStorage.setItem(storageKey, JSON.stringify(defaultValue));
        }
      }
    } catch (error: unknown) {
      console.warn('Gagal menyiapkan data awal lokal:', getErrorMessage(error, 'Storage error'));
    }
  }

  private async getLocalUsers(): Promise<LocalUserAccount[]> {
    await this.ensureLocalSeeded();
    const rawUsers = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
    return rawUsers ? (JSON.parse(rawUsers) as LocalUserAccount[]) : [...INITIAL_USERS];
  }

  private async recordWalletTransaction(
    transactionPayload: Omit<WalletTransaction, 'id' | 'created_at'>
  ): Promise<WalletTransaction> {
    await this.ensureLocalSeeded();
    const rawTransactions = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    const allTransactions: WalletTransaction[] = rawTransactions
      ? (JSON.parse(rawTransactions) as WalletTransaction[])
      : [...INITIAL_TRANSACTIONS];

    const newTransaction: WalletTransaction = {
      ...transactionPayload,
      id: Date.now(),
      created_at: formatDateTimeToSql(new Date()),
    };

    allTransactions.unshift(newTransaction);
    await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(allTransactions));
    return newTransaction;
  }

  // =========================================================================
  // 1. AUTENTIKASI, SESI, PROFIL & PERAN
  // =========================================================================
  async getSavedSession(): Promise<User | null> {
    const rawSession = await AsyncStorage.getItem(STORAGE_KEYS.USER_SESSION);
    return rawSession ? (JSON.parse(rawSession) as User) : null;
  }

  async saveSession(user: User): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(user));
  }

  async clearSession(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_SESSION);
  }

  async login(email: string, password: string): Promise<User> {
    try {
      const serverResponse = await fetchFromPhpServer<User>('login.php', 'POST', {
        email,
        password,
      });

      if (!serverResponse.data) {
        throw new ServerValidationError('Data akun tidak ditemukan dari server.');
      }

      const loggedUser: User = {
        ...serverResponse.data,
        id: Number(serverResponse.data.id),
        saldo: Number(serverResponse.data.saldo),
      };
      await this.saveSession(loggedUser);
      return loggedUser;
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const localUsers = await this.getLocalUsers();
      const matchedAccount = localUsers.find(
        (account) => account.email.trim().toLowerCase() === email.trim().toLowerCase()
      );
      if (!matchedAccount) {
        throw new Error(`Akun dengan email "${email}" belum terdaftar.`);
      }
      if (password !== (matchedAccount.password ?? '')) {
        throw new Error('Kata sandi yang Anda masukkan salah. Silakan coba lagi.');
      }

      const sessionUser: User = {
        id: matchedAccount.id,
        nama: matchedAccount.nama,
        email: matchedAccount.email,
        role: matchedAccount.role,
        saldo: matchedAccount.saldo,
      };
      await this.saveSession(sessionUser);
      return sessionUser;
    }
  }

  async register(fullName: string, email: string, password: string, role: UserRole): Promise<User> {
    try {
      const serverResponse = await fetchFromPhpServer<User>('register.php', 'POST', {
        nama: fullName,
        email,
        password,
        role,
      });

      if (!serverResponse.data) {
        throw new ServerValidationError('Gagal memproses pendaftaran dari server.');
      }

      const registeredUser: User = {
        ...serverResponse.data,
        id: Number(serverResponse.data.id),
        saldo: Number(serverResponse.data.saldo),
      };
      await this.saveSession(registeredUser);
      return registeredUser;
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const localUsers = await this.getLocalUsers();
      const isEmailTaken = localUsers.some(
        (account) => account.email.trim().toLowerCase() === email.trim().toLowerCase()
      );
      if (isEmailTaken) {
        throw new Error(`Email "${email}" sudah terdaftar. Silakan pilih tab Masuk.`);
      }

      const initialBalance =
        role === USER_ROLES.JASTIPER ? DEFAULT_BALANCE.jastiper : DEFAULT_BALANCE.penitip;
      const newAccount: LocalUserAccount = {
        id: Math.floor(Math.random() * 9000) + 100,
        nama: fullName,
        email,
        role,
        saldo: initialBalance,
        password,
      };
      localUsers.push(newAccount);
      await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(localUsers));

      const sessionUser: User = {
        id: newAccount.id,
        nama: newAccount.nama,
        email: newAccount.email,
        role: newAccount.role,
        saldo: newAccount.saldo,
      };
      await this.saveSession(sessionUser);
      return sessionUser;
    }
  }

  async switchRole(user: User, newRole: UserRole): Promise<User> {
    const updatedUser: User = { ...user, role: newRole };
    try {
      await fetchFromPhpServer('switchrole.php', 'POST', {
        user_id: String(user.id),
        role: newRole,
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }
    }
    await this.saveSession(updatedUser);
    return updatedUser;
  }

  async updateProfile(user: User, updatedName: string): Promise<User> {
    const cleanName = updatedName.trim();
    if (!cleanName) {
      throw new Error('Nama lengkap tidak boleh kosong.');
    }

    const updatedUser: User = { ...user, nama: cleanName };
    try {
      await fetchFromPhpServer('updateprofile.php', 'POST', {
        user_id: String(user.id),
        nama: cleanName,
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }
    }
    await this.saveSession(updatedUser);
    return updatedUser;
  }

  // =========================================================================
  // 2. KATALOG BARANG & DETAIL PRODUK (cataloglist.php)
  // =========================================================================
  async getCatalog(searchKeyword: string = '', categoryFilter: string = ALL_FILTER_OPTION): Promise<Item[]> {
    try {
      const serverResponse = await fetchFromPhpServer<Item[]>('cataloglist.php', 'GET', {
        search: searchKeyword,
        category: categoryFilter,
      });
      return Array.isArray(serverResponse.data) ? serverResponse.data : [];
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      await this.ensureLocalSeeded();
      const rawItems = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
      let items: Item[] = rawItems ? (JSON.parse(rawItems) as Item[]) : [...INITIAL_ITEMS];

      items = items.filter((catalogItem) => catalogItem.stok > 0);

      if (categoryFilter && categoryFilter !== ALL_FILTER_OPTION) {
        items = items.filter((catalogItem) => catalogItem.category_list?.includes(categoryFilter));
      }

      if (searchKeyword.trim()) {
        const lowerQuery = searchKeyword.trim().toLowerCase();
        items = items.filter(
          (catalogItem) =>
            catalogItem.nama_barang.toLowerCase().includes(lowerQuery) ||
            (catalogItem.nama_trip && catalogItem.nama_trip.toLowerCase().includes(lowerQuery)) ||
            (catalogItem.lokasi_tujuan && catalogItem.lokasi_tujuan.toLowerCase().includes(lowerQuery)) ||
            catalogItem.category_list?.some((categoryName) =>
              categoryName.toLowerCase().includes(lowerQuery)
            )
        );
      }

      return items;
    }
  }

  async getItemDetail(itemId: number): Promise<Item | null> {
    try {
      const serverResponse = await fetchFromPhpServer<Item>('cataloglist.php', 'GET', {
        item_id: String(itemId),
      });
      return serverResponse.data ?? null;
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const catalogList = await this.getCatalog();
      return catalogList.find((catalogItem) => catalogItem.id === itemId) ?? null;
    }
  }

  // =========================================================================
  // 3. OPEN TRIP & KELOLA BARANG (triplist.php, newtrip.php, edittrip.php, newitem.php, deleteitem.php)
  // =========================================================================
  async getTrips(userId?: number): Promise<Trip[]> {
    try {
      const queryParams: Record<string, string> = {};
      if (userId) {
        queryParams.user_id = String(userId);
      }
      const serverResponse = await fetchFromPhpServer<Trip[]>('triplist.php', 'GET', queryParams);
      return Array.isArray(serverResponse.data) ? serverResponse.data : [];
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      await this.ensureLocalSeeded();
      const rawTrips = await AsyncStorage.getItem(STORAGE_KEYS.TRIPS);
      const trips: Trip[] = rawTrips ? (JSON.parse(rawTrips) as Trip[]) : [...INITIAL_TRIPS];
      if (userId) {
        const ownedTrips = trips.filter((trip) => trip.user_id === userId);
        return ownedTrips.length > 0 ? ownedTrips : trips;
      }
      return trips;
    }
  }

  async getActiveTrips(
    searchKeyword: string = '',
    categoryFilter: string = ALL_FILTER_OPTION
  ): Promise<Trip[]> {
    try {
      const serverResponse = await fetchFromPhpServer<Trip[]>('triplist.php', 'GET', {
        status: TRIP_STATUS.AKTIF,
        search: searchKeyword,
        category: categoryFilter,
      });
      return Array.isArray(serverResponse.data) ? serverResponse.data : [];
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const trips = await this.getTrips();
      const rawItems = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
      const allItems: Item[] = rawItems ? (JSON.parse(rawItems) as Item[]) : [...INITIAL_ITEMS];

      return trips
        .filter((trip) => trip.status === TRIP_STATUS.AKTIF)
        .filter((trip) => {
          const tripItems = allItems.filter((item) => item.trip_id === trip.id && item.stok > 0);
          const matchesCategory =
            categoryFilter === ALL_FILTER_OPTION ||
            tripItems.some((item) => item.category_list?.includes(categoryFilter));
          if (!matchesCategory) return false;

          if (!searchKeyword.trim()) return true;
          const lowerQuery = searchKeyword.trim().toLowerCase();
          return (
            trip.nama_trip.toLowerCase().includes(lowerQuery) ||
            trip.lokasi_tujuan.toLowerCase().includes(lowerQuery) ||
            tripItems.some(
              (item) =>
                item.nama_barang.toLowerCase().includes(lowerQuery) ||
                item.category_list?.some((cat) => cat.toLowerCase().includes(lowerQuery))
            )
          );
        });
    }
  }

  async updateTripStatus(
    tripId: number,
    nextStatus: typeof TRIP_STATUS.LIVE | typeof TRIP_STATUS.SELESAI
  ): Promise<void> {
    try {
      await fetchFromPhpServer('updatetripstatus.php', 'POST', {
        trip_id: String(tripId),
        status: nextStatus,
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const trips = await this.getTrips();
      const tripIndex = trips.findIndex((trip) => trip.id === tripId);
      if (tripIndex !== -1) {
        trips[tripIndex] = { ...trips[tripIndex], status: nextStatus };
        await AsyncStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(trips));
      }
    }
  }

  async getPenitipLiveTrips(penitipId: number): Promise<PenitipLiveTrip[]> {
    try {
      const serverResponse = await fetchFromPhpServer<PenitipLiveTrip[]>('livetriplist.php', 'GET', {
        user_id: String(penitipId),
      });
      return Array.isArray(serverResponse.data) ? serverResponse.data : [];
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const [trips, orders, requests, checkins, users] = await Promise.all([
        this.getTrips(),
        this.getOrders(penitipId, USER_ROLES.PENITIP),
        this.getRequests(),
        this.getCheckins(),
        this.getLocalUsers(),
      ]);

      return trips
        .filter((trip) => trip.status === TRIP_STATUS.LIVE)
        .filter((trip) => {
          const hasCheckout = orders.some(
            (order) =>
              order.penitip_id === penitipId &&
              order.nama_trip?.toLowerCase() === trip.nama_trip.toLowerCase()
          );
          const hasAccRequest = requests.some(
            (req) =>
              req.user_id === penitipId &&
              req.trip_id === trip.id &&
              req.status === REQUEST_STATUS.ACC
          );
          return hasCheckout || hasAccRequest;
        })
        .map((trip) => {
          const jastiper = users.find((u) => u.id === trip.user_id);
          return {
            trip_id: trip.id,
            nama_trip: trip.nama_trip,
            lokasi_tujuan: trip.lokasi_tujuan,
            tgl_berangkat: trip.tgl_berangkat,
            tgl_kembali: trip.tgl_kembali,
            status: trip.status,
            jastiper_id: trip.user_id,
            jastiper_nama: trip.jastiper_nama ?? jastiper?.nama ?? 'Jastiper',
            checkin_count: checkins.filter((c) => c.trip_id === trip.id).length,
          };
        });
    }
  }

  async getTripDetail(tripId: number): Promise<Trip | null> {
    try {
      const serverResponse = await fetchFromPhpServer<Trip>('triplist.php', 'GET', {
        trip_id: String(tripId),
      });
      return serverResponse.data ?? null;
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const trips = await this.getTrips();
      const targetTrip = trips.find((trip) => trip.id === tripId);
      if (!targetTrip) {
        return null;
      }
      const rawItems = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
      const allItems: Item[] = rawItems ? (JSON.parse(rawItems) as Item[]) : [];
      return {
        ...targetTrip,
        items: allItems.filter((catalogItem) => catalogItem.trip_id === tripId),
      };
    }
  }

  async createTrip(tripData: Omit<Trip, 'status' | 'id'> & { id?: number }): Promise<Trip> {
    try {
      const serverResponse = await fetchFromPhpServer<Trip>('newtrip.php', 'POST', {
        user_id: String(tripData.user_id),
        nama_trip: tripData.nama_trip,
        lokasi_tujuan: tripData.lokasi_tujuan,
        tgl_berangkat: tripData.tgl_berangkat,
        tgl_kembali: tripData.tgl_kembali,
      });

      if (serverResponse.data) {
        return serverResponse.data;
      }

      return {
        ...tripData,
        id: serverResponse.trip_id ?? Date.now(),
        status: TRIP_STATUS.AKTIF,
        items: [],
      };
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      await this.ensureLocalSeeded();
      const trips = await this.getTrips();
      const createdTrip: Trip = {
        ...tripData,
        id: tripData.id ?? Date.now(),
        status: TRIP_STATUS.AKTIF,
        items: [],
      };
      trips.unshift(createdTrip);
      await AsyncStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(trips));
      return createdTrip;
    }
  }

  async updateTrip(trip: Trip): Promise<void> {
    try {
      await fetchFromPhpServer('edittrip.php', 'POST', {
        trip_id: String(trip.id),
        nama_trip: trip.nama_trip,
        lokasi_tujuan: trip.lokasi_tujuan,
        tgl_berangkat: trip.tgl_berangkat,
        tgl_kembali: trip.tgl_kembali,
        status: trip.status,
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const trips = await this.getTrips();
      const tripIndex = trips.findIndex((existingTrip) => existingTrip.id === trip.id);
      if (tripIndex !== -1) {
        trips[tripIndex] = trip;
        await AsyncStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(trips));
      }
    }
  }

  async saveItem(itemData: SaveItemPayload): Promise<Item> {
    const categoryList =
      itemData.category_list && itemData.category_list.length > 0
        ? itemData.category_list
        : [APP_CATEGORIES[0]];

    try {
      let resolvedTripId = itemData.trip_id;
      if (!resolvedTripId && !itemData.id) {
        const trips = await this.getTrips(itemData.jastiper_id);
        const activeTrip =
          trips.find((trip) => trip.status === TRIP_STATUS.LIVE || trip.status === TRIP_STATUS.AKTIF) ??
          trips[0];
        if (!activeTrip) {
          throw new ServerValidationError('Belum ada trip aktif. Silakan buka trip terlebih dahulu.');
        }
        resolvedTripId = activeTrip.id;
      }

      const serverResponse = await fetchFromPhpServer('newitem.php', 'POST', {
        item_id: String(itemData.id ?? 0),
        trip_id: String(resolvedTripId ?? 0),
        nama_barang: itemData.nama_barang,
        harga: String(itemData.harga),
        stok: String(itemData.stok),
        deskripsi: itemData.deskripsi,
        foto_url: itemData.foto_url,
        categories: JSON.stringify(categoryList),
      });

      return {
        id: serverResponse.item_id ?? itemData.id ?? Date.now(),
        trip_id: resolvedTripId ?? 0,
        nama_barang: itemData.nama_barang,
        harga: itemData.harga,
        stok: itemData.stok,
        deskripsi: itemData.deskripsi,
        foto_url: itemData.foto_url,
        nama_trip: itemData.nama_trip,
        jastiper_id: itemData.jastiper_id,
        jastiper_nama: itemData.jastiper_nama,
        category_list: categoryList,
      };
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      await this.ensureLocalSeeded();
      const rawItems = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
      const items: Item[] = rawItems ? (JSON.parse(rawItems) as Item[]) : [...INITIAL_ITEMS];

      if (itemData.id) {
        const existingIndex = items.findIndex((catalogItem) => catalogItem.id === itemData.id);
        if (existingIndex !== -1) {
          items[existingIndex] = {
            ...items[existingIndex],
            ...itemData,
            id: itemData.id,
            trip_id: itemData.trip_id ?? items[existingIndex].trip_id,
            category_list: categoryList,
          };
          await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
          return items[existingIndex];
        }
      }

      const trips = await this.getTrips();
      const matchedTrip =
        trips.find((trip) => itemData.trip_id && trip.id === itemData.trip_id) ?? trips[0];
      if (!matchedTrip && !itemData.trip_id) {
        throw new Error('Belum ada trip aktif. Silakan buka trip terlebih dahulu.');
      }

      const session = await this.getSavedSession();
      const createdItem: Item = {
        id: Date.now(),
        trip_id: itemData.trip_id ?? matchedTrip.id,
        nama_barang: itemData.nama_barang,
        harga: itemData.harga,
        stok: itemData.stok,
        deskripsi: itemData.deskripsi,
        foto_url: itemData.foto_url || PLACEHOLDER_IMAGE_URLS.item,
        nama_trip: itemData.nama_trip ?? matchedTrip?.nama_trip,
        lokasi_tujuan: matchedTrip?.lokasi_tujuan,
        trip_status: matchedTrip?.status ?? TRIP_STATUS.AKTIF,
        jastiper_id: itemData.jastiper_id ?? matchedTrip?.user_id ?? session?.id,
        jastiper_nama: itemData.jastiper_nama ?? session?.nama,
        category_list: categoryList,
      };

      items.unshift(createdItem);
      await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
      return createdItem;
    }
  }

  async deleteItem(itemId: number): Promise<void> {
    try {
      await fetchFromPhpServer('deleteitem.php', 'POST', {
        item_id: String(itemId),
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const rawItems = await AsyncStorage.getItem(STORAGE_KEYS.ITEMS);
      if (rawItems) {
        const remainingItems = (JSON.parse(rawItems) as Item[]).filter(
          (catalogItem) => catalogItem.id !== itemId
        );
        await AsyncStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(remainingItems));
      }
    }
  }

  // =========================================================================
  // 4. CUSTOM REQUEST TITIPAN (requestlist.php, newrequest.php, accrequest.php, rejectrequest.php)
  // =========================================================================
  async getRequests(jastiperId?: number): Promise<CustomRequest[]> {
    try {
      const queryParams: Record<string, string> = {};
      if (jastiperId) {
        queryParams.jastiper_id = String(jastiperId);
      }
      const serverResponse = await fetchFromPhpServer<CustomRequest[]>(
        'requestlist.php',
        'GET',
        queryParams
      );
      return Array.isArray(serverResponse.data) ? serverResponse.data : [];
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      await this.ensureLocalSeeded();
      const rawRequests = await AsyncStorage.getItem(STORAGE_KEYS.REQUESTS);
      return rawRequests ? (JSON.parse(rawRequests) as CustomRequest[]) : [...INITIAL_REQUESTS];
    }
  }

  async getRequestsByTrip(tripId: number): Promise<CustomRequest[]> {
    try {
      const serverResponse = await fetchFromPhpServer<CustomRequest[]>('requestlist.php', 'GET', {
        trip_id: String(tripId),
      });
      return Array.isArray(serverResponse.data) ? serverResponse.data : [];
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const allRequests = await this.getRequests();
      return allRequests.filter((requestItem) => requestItem.trip_id === tripId);
    }
  }

  async createRequest(
    requestData: Omit<CustomRequest, 'id' | 'status' | 'stok_disetujui'>
  ): Promise<CustomRequest> {
    try {
      const serverResponse = await fetchFromPhpServer('newrequest.php', 'POST', {
        user_id: String(requestData.user_id),
        trip_id: String(requestData.trip_id),
        nama_barang: requestData.nama_barang,
        perkiraan_harga: String(requestData.perkiraan_harga),
        catatan: requestData.catatan,
        foto_referensi: requestData.foto_referensi,
      });

      return {
        ...requestData,
        id: serverResponse.request_id ?? Date.now(),
        status: REQUEST_STATUS.MENUNGGU,
        stok_disetujui: 0,
      };
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      await this.ensureLocalSeeded();
      const requests = await this.getRequests();
      const createdRequest: CustomRequest = {
        ...requestData,
        id: Date.now(),
        status: REQUEST_STATUS.MENUNGGU,
        stok_disetujui: 0,
      };
      requests.unshift(createdRequest);
      await AsyncStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
      return createdRequest;
    }
  }

  async approveRequest(requestId: number, approvedStock: number, approvedPrice?: number): Promise<void> {
    try {
      await fetchFromPhpServer('accrequest.php', 'POST', {
        request_id: String(requestId),
        stok: String(approvedStock),
        harga: String(approvedPrice ?? 0),
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const requests = await this.getRequests();
      const targetRequest = requests.find((requestItem) => requestItem.id === requestId);
      if (!targetRequest) {
        throw new Error('Request tidak ditemukan.');
      }

      targetRequest.status = REQUEST_STATUS.ACC;
      targetRequest.stok_disetujui = approvedStock;
      await AsyncStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));

      const session = await this.getSavedSession();
      await this.saveItem({
        trip_id: targetRequest.trip_id,
        nama_trip: targetRequest.nama_trip,
        nama_barang: targetRequest.nama_barang,
        harga: approvedPrice || targetRequest.perkiraan_harga,
        stok: approvedStock,
        deskripsi: `Request titipan dari ${targetRequest.pemohon_nama ?? USER_ROLES.PENITIP}: ${targetRequest.catatan}`,
        foto_url: targetRequest.foto_referensi || PLACEHOLDER_IMAGE_URLS.item,
        category_list: [APP_CATEGORIES[0]],
        jastiper_id: session?.id,
        jastiper_nama: session?.nama,
      });
    }
  }

  async rejectRequest(requestId: number): Promise<void> {
    try {
      await fetchFromPhpServer('rejectrequest.php', 'POST', {
        request_id: String(requestId),
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const requests = await this.getRequests();
      const targetRequest = requests.find((requestItem) => requestItem.id === requestId);
      if (targetRequest) {
        targetRequest.status = REQUEST_STATUS.DITOLAK;
        await AsyncStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
      }
    }
  }

  // =========================================================================
  // 5. KERANJANG BELANJA (Disimpan lokal di AsyncStorage karena DB kampus tidak punya tabel cart)
  // =========================================================================
  async getCart(_userId?: number): Promise<CartItem[]> {
    const rawCart = await AsyncStorage.getItem(STORAGE_KEYS.CART);
    return rawCart ? (JSON.parse(rawCart) as CartItem[]) : [];
  }

  async addToCart(
    item: Item,
    quantity: number = 1,
    _userId?: number
  ): Promise<{ cart: CartItem[]; remainingStock: number }> {
    const cart = await this.getCart();
    const existingCartItem = cart.find((cartItem) => cartItem.item_id === item.id);

    if (existingCartItem) {
      existingCartItem.qty += quantity;
    } else {
      cart.push({
        id: Date.now(),
        item_id: item.id,
        nama_barang: item.nama_barang,
        harga: item.harga,
        qty: quantity,
        foto_url: item.foto_url,
        stok: item.stok,
        nama_trip: item.nama_trip,
        selected: true,
      });
    }

    await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    const remainingStock = Math.max(0, item.stok - quantity);
    return { cart, remainingStock };
  }

  async updateCartQuantity(itemId: number, delta: number, _userId?: number): Promise<CartItem[]> {
    let cart = await this.getCart();
    const targetCartItem = cart.find((cartItem) => cartItem.item_id === itemId);

    if (targetCartItem) {
      const nextQuantity = targetCartItem.qty + delta;
      if (delta > 0 && targetCartItem.stok > 0 && nextQuantity > targetCartItem.stok) {
        targetCartItem.qty = targetCartItem.stok;
      } else {
        targetCartItem.qty = nextQuantity;
      }
      if (targetCartItem.qty <= 0) {
        cart = cart.filter((cartItem) => cartItem.item_id !== itemId);
      }
    }

    await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    return cart;
  }

  async removeCartItem(itemId: number, _userId?: number): Promise<CartItem[]> {
    const cart = await this.getCart();
    const updatedCart = cart.filter((cartItem) => cartItem.item_id !== itemId);
    await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updatedCart));
    return updatedCart;
  }

  async clearCart(_userId?: number): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.CART);
  }

  async removeItemsFromCart(itemIds: number[]): Promise<CartItem[]> {
    return this.removeCheckedOutItemsFromCart(itemIds);
  }

  private async removeCheckedOutItemsFromCart(checkedOutItemIds: number[]): Promise<CartItem[]> {
    const currentCart = await this.getCart();
    const remainingCart = currentCart.filter(
      (cartItem) => !checkedOutItemIds.includes(cartItem.item_id)
    );
    if (remainingCart.length === 0) {
      await AsyncStorage.removeItem(STORAGE_KEYS.CART);
    } else {
      await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(remainingCart));
    }
    return remainingCart;
  }

  // =========================================================================
  // 6. SALDO, TOP-UP & CHECKOUT (getsaldo.php, topup.php, checkout.php)
  // =========================================================================
  async getSaldo(userId: number): Promise<number> {
    try {
      const serverResponse = await fetchFromPhpServer('getsaldo.php', 'GET', {
        user_id: String(userId),
      });
      const currentSaldo = Number(serverResponse.saldo ?? 0);
      const session = await this.getSavedSession();
      if (session && session.id === userId && session.saldo !== currentSaldo) {
        await this.saveSession({ ...session, saldo: currentSaldo });
      }
      return currentSaldo;
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const session = await this.getSavedSession();
      if (session && session.id === userId) {
        return session.saldo;
      }
      return 0;
    }
  }

  async topupSaldo(userId: number, amount: number): Promise<number> {
    try {
      const serverResponse = await fetchFromPhpServer('topup.php', 'POST', {
        user_id: String(userId),
        amount: String(amount),
      });
      const updatedSaldo = Number(serverResponse.saldo ?? 0);
      const session = await this.getSavedSession();
      if (session && session.id === userId) {
        await this.saveSession({ ...session, saldo: updatedSaldo });
      }
      await this.recordWalletTransaction({
        user_id: userId,
        type: WALLET_TRANSACTION_TYPE.IN,
        title: 'Top Up Saldo',
        description: 'Pengisian saldo dompet JasTipGo',
        amount,
      });
      return updatedSaldo;
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const session = await this.getSavedSession();
      if (!session) {
        throw new Error('Sesi pengguna tidak ditemukan.');
      }

      const updatedSaldo = session.saldo + amount;
      await this.saveSession({ ...session, saldo: updatedSaldo });
      await this.recordWalletTransaction({
        user_id: userId,
        type: WALLET_TRANSACTION_TYPE.IN,
        title: 'Top Up Saldo',
        description: 'Pengisian saldo dompet JasTipGo',
        amount,
      });
      return updatedSaldo;
    }
  }

  async checkoutWithSaldo(user: User, cartItems: CartItem[], totalAmount: number): Promise<Order> {
    if (user.saldo < totalAmount) {
      throw new Error('Saldo tidak mencukupi untuk melakukan checkout.');
    }

    try {
      const itemsPayload = cartItems.map((cartItem) => ({
        item_id: cartItem.item_id,
        nama_barang: cartItem.nama_barang,
        qty: cartItem.qty,
        price: cartItem.harga,
      }));

      const serverResponse = await fetchFromPhpServer<Order>('checkout.php', 'POST', {
        user_id: String(user.id),
        total_harga: String(totalAmount),
        items: JSON.stringify(itemsPayload),
      });

      const updatedBalance =
        typeof serverResponse.new_saldo === 'number'
          ? serverResponse.new_saldo
          : user.saldo - totalAmount;
      await this.saveSession({ ...user, saldo: updatedBalance });
      await this.removeCheckedOutItemsFromCart(cartItems.map((cartItem) => cartItem.item_id));

      const orderCode = serverResponse.order_code ?? `JTG-${Date.now().toString().slice(-4)}`;
      await this.recordWalletTransaction({
        user_id: user.id,
        type: WALLET_TRANSACTION_TYPE.OUT,
        title: `Pembayaran ${cartItems.map((cartItem) => cartItem.nama_barang).join(', ')}`,
        description: `Checkout pesanan ${orderCode}`,
        amount: totalAmount,
      });

      if (serverResponse.data) {
        return serverResponse.data;
      }

      return {
        id: serverResponse.order_id ?? Date.now(),
        order_code: orderCode,
        penitip_id: user.id,
        jastiper_id: 0,
        total_harga: totalAmount,
        status: ORDER_STATUS.DIPESAN,
        is_saldo_released: 0,
        created_at: formatDateTimeToSql(new Date()),
      };
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      // Validasi status trip pada mode offline
      const [trips, rawItems] = await Promise.all([
        this.getTrips(),
        AsyncStorage.getItem(STORAGE_KEYS.ITEMS),
      ]);
      const localItems: Item[] = rawItems ? (JSON.parse(rawItems) as Item[]) : [...INITIAL_ITEMS];
      const invalidIds: number[] = [];
      const invalidNames: string[] = [];

      for (const cartItem of cartItems) {
        const matchedItem = localItems.find((item) => item.id === cartItem.item_id);
        const matchedTrip = matchedItem ? trips.find((t) => t.id === matchedItem.trip_id) : undefined;
        if (!matchedItem || !matchedTrip || matchedTrip.status !== TRIP_STATUS.AKTIF) {
          invalidIds.push(cartItem.item_id);
          invalidNames.push(cartItem.nama_barang);
        }
      }

      if (invalidIds.length > 0) {
        throw new InactiveTripCheckoutError(
          `Barang berikut berasal dari trip yang sudah tidak Aktif: ${invalidNames.join(', ')}.`,
          invalidIds
        );
      }

      const updatedUser: User = { ...user, saldo: user.saldo - totalAmount };
      await this.saveSession(updatedUser);

      const orderId = Date.now();
      const orderCode = `JTG-${Math.floor(1000 + Math.random() * 9000)}`;
      const existingOrders = await this.getOrders(user.id, user.role);

      const createdOrder: Order = {
        id: orderId,
        order_code: orderCode,
        penitip_id: user.id,
        jastiper_id: 0,
        total_harga: totalAmount,
        status: ORDER_STATUS.DIPESAN,
        is_saldo_released: 0,
        created_at: formatDateTimeToSql(new Date()),
        penitip_nama: user.nama,
        nama_trip: cartItems[0]?.nama_trip ?? 'Open Trip',
        details: cartItems.map((cartItem, detailIndex) => ({
          id: detailIndex + 1,
          order_id: orderId,
          item_id: cartItem.item_id,
          nama_barang: cartItem.nama_barang,
          harga: cartItem.harga,
          qty: cartItem.qty,
          subtotal: cartItem.harga * cartItem.qty,
        })),
      };

      existingOrders.unshift(createdOrder);
      await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(existingOrders));
      await this.removeCheckedOutItemsFromCart(cartItems.map((cartItem) => cartItem.item_id));

      await this.recordWalletTransaction({
        user_id: user.id,
        type: WALLET_TRANSACTION_TYPE.OUT,
        title: `Pembayaran ${cartItems.map((cartItem) => cartItem.nama_barang).join(', ')}`,
        description: `Checkout pesanan ${orderCode}`,
        amount: totalAmount,
      });

      return createdOrder;
    }
  }

  // =========================================================================
  // 7. PESANAN, KONFIRMASI TERIMA, BATAL/REFUND & UPDATE STATUS
  //    (orderlist.php, confirmorder.php, cancelorder.php, updateitemstatus.php)
  // =========================================================================
  private async mergeLocalReviewsIntoOrders(orders: Order[]): Promise<Order[]> {
    const rawReviews = await AsyncStorage.getItem(STORAGE_KEYS.REVIEWS);
    if (!rawReviews) {
      return orders;
    }
    const savedReviews = JSON.parse(rawReviews) as JastipReview[];
    return orders.map((order) => {
      const matchedReview = savedReviews.find((reviewItem) => reviewItem.order_id === order.id);
      if (matchedReview) {
        return {
          ...order,
          rating: matchedReview.rating,
          review_comment: matchedReview.review_comment,
        };
      }
      return order;
    });
  }

  async getOrders(userId?: number, role?: UserRole): Promise<Order[]> {
    const session = await this.getSavedSession();
    const resolvedUserId = userId ?? session?.id;
    const resolvedRole = role ?? session?.role ?? USER_ROLES.PENITIP;

    try {
      if (!resolvedUserId) {
        return [];
      }
      const serverResponse = await fetchFromPhpServer<Order[]>('orderlist.php', 'GET', {
        user_id: String(resolvedUserId),
        role: resolvedRole,
      });
      const serverOrders = Array.isArray(serverResponse.data) ? serverResponse.data : [];
      return this.mergeLocalReviewsIntoOrders(serverOrders);
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      await this.ensureLocalSeeded();
      const rawOrders = await AsyncStorage.getItem(STORAGE_KEYS.ORDERS);
      const localOrders: Order[] = rawOrders ? (JSON.parse(rawOrders) as Order[]) : [...INITIAL_ORDERS];
      return this.mergeLocalReviewsIntoOrders(localOrders);
    }
  }

  async confirmOrderReceived(orderId: number): Promise<void> {
    const currentOrders = await this.getOrders();
    const targetOrder = currentOrders.find((order) => order.id === orderId);

    try {
      await fetchFromPhpServer('confirmorder.php', 'POST', {
        order_id: String(orderId),
      });

      if (targetOrder) {
        const itemsText =
          targetOrder.details?.map((detail) => detail.nama_barang).join(', ') || 'Pesanan';
        await this.recordWalletTransaction({
          user_id: targetOrder.jastiper_id,
          type: WALLET_TRANSACTION_TYPE.IN,
          title: `Pencairan Jastip (${itemsText})`,
          description: `Pesanan ${targetOrder.order_code} selesai diterima pembeli`,
          amount: targetOrder.total_harga,
        });
      }
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      if (targetOrder) {
        targetOrder.status = ORDER_STATUS.SELESAI;
        targetOrder.is_saldo_released = 1;
        await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(currentOrders));

        const itemsText =
          targetOrder.details?.map((detail) => detail.nama_barang).join(', ') || 'Pesanan';
        await this.recordWalletTransaction({
          user_id: targetOrder.jastiper_id,
          type: WALLET_TRANSACTION_TYPE.IN,
          title: `Pencairan Jastip (${itemsText})`,
          description: `Pesanan ${targetOrder.order_code} selesai diterima pembeli`,
          amount: targetOrder.total_harga,
        });
      }
    }
  }

  async cancelOrder(orderId: number): Promise<void> {
    const currentOrders = await this.getOrders();
    const targetOrder = currentOrders.find((order) => order.id === orderId);

    try {
      await fetchFromPhpServer('cancelorder.php', 'POST', {
        order_id: String(orderId),
      });

      if (targetOrder) {
        await this.recordWalletTransaction({
          user_id: targetOrder.penitip_id,
          type: WALLET_TRANSACTION_TYPE.IN,
          title: 'Pengembalian Dana (Refund)',
          description: `Pembatalan pesanan ${targetOrder.order_code}`,
          amount: targetOrder.total_harga,
        });
      }
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      if (targetOrder) {
        const session = await this.getSavedSession();
        if (session && session.id === targetOrder.penitip_id) {
          await this.saveSession({ ...session, saldo: session.saldo + targetOrder.total_harga });
        }

        const remainingOrders = currentOrders.filter((order) => order.id !== orderId);
        await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(remainingOrders));

        await this.recordWalletTransaction({
          user_id: targetOrder.penitip_id,
          type: WALLET_TRANSACTION_TYPE.IN,
          title: 'Pengembalian Dana (Refund)',
          description: `Pembatalan pesanan ${targetOrder.order_code}`,
          amount: targetOrder.total_harga,
        });
      }
    }
  }

  async updateItemStatus(
    itemName: string,
    nextStatus: UpdatableOrderItemStatus,
    jastiperId?: number
  ): Promise<void> {
    const resolvedJastiperId = jastiperId ?? (await this.getSavedSession())?.id;
    try {
      await fetchFromPhpServer('updateitemstatus.php', 'POST', {
        nama_barang: itemName,
        next_status: nextStatus,
        jastiper_id: String(resolvedJastiperId ?? 0),
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const rawOrders = await AsyncStorage.getItem(STORAGE_KEYS.ORDERS);
      if (!rawOrders) return;

      const orders: Order[] = JSON.parse(rawOrders) as Order[];
      const lowerTarget = itemName.toLowerCase().trim();
      for (const order of orders) {
        if (order.status === ORDER_STATUS.SELESAI) continue;
        const hasMatchingItem = order.details?.some(
          (detail) => detail.nama_barang.toLowerCase().trim() === lowerTarget
        );
        if (hasMatchingItem) {
          order.status = nextStatus;
        }
      }
      await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    }
  }

  async updateOrderStatus(orderId: number, nextStatus: UpdatableOrderItemStatus): Promise<void> {
    try {
      await fetchFromPhpServer('updateorderstatus.php', 'POST', {
        order_id: String(orderId),
        status: nextStatus,
      });
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const rawOrders = await AsyncStorage.getItem(STORAGE_KEYS.ORDERS);
      if (!rawOrders) return;

      const orders: Order[] = JSON.parse(rawOrders) as Order[];
      const target = orders.find((order) => order.id === orderId);
      if (target && target.status !== ORDER_STATUS.SELESAI) {
        target.status = nextStatus;
        await AsyncStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
      }
    }
  }

  // =========================================================================
  // 8. LIVE TRIP GPS CHECK-IN (checkinlist.php, checkinlocation.php)
  // =========================================================================
  async getCheckins(tripId?: number): Promise<TripCheckin[]> {
    try {
      const queryParams: Record<string, string> = {};
      if (tripId) {
        queryParams.trip_id = String(tripId);
      }
      const serverResponse = await fetchFromPhpServer<TripCheckin[]>(
        'checkinlist.php',
        'GET',
        queryParams
      );
      return Array.isArray(serverResponse.data) ? serverResponse.data : [];
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      await this.ensureLocalSeeded();
      const rawCheckins = await AsyncStorage.getItem(STORAGE_KEYS.CHECKINS);
      return rawCheckins ? (JSON.parse(rawCheckins) as TripCheckin[]) : [...INITIAL_CHECKINS];
    }
  }

  async createCheckin(
    checkinData: Omit<TripCheckin, 'id' | 'waktu_checkin'>
  ): Promise<TripCheckin> {
    try {
      const serverResponse = await fetchFromPhpServer('checkinlocation.php', 'POST', {
        trip_id: String(checkinData.trip_id),
        jastiper_id: String(checkinData.jastiper_id),
        nama_lokasi: checkinData.nama_lokasi,
        latitude: String(checkinData.latitude),
        longitude: String(checkinData.longitude),
        foto_selfie_url: checkinData.foto_selfie_url,
      });

      return {
        ...checkinData,
        id: serverResponse.checkin_id ?? Date.now(),
        waktu_checkin: serverResponse.waktu_checkin ?? formatTimeHm(new Date()),
        is_new: true,
      };
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const checkins = await this.getCheckins();
      checkins.forEach((existingCheckin) => {
        existingCheckin.is_new = false;
      });

      const createdCheckin: TripCheckin = {
        ...checkinData,
        id: Date.now(),
        waktu_checkin: formatTimeHm(new Date()),
        is_new: true,
      };
      checkins.unshift(createdCheckin);
      await AsyncStorage.setItem(STORAGE_KEYS.CHECKINS, JSON.stringify(checkins));
      return createdCheckin;
    }
  }

  // =========================================================================
  // 9. SUMMARY BELANJAAN JASTIPER (summaryorders.php)
  // =========================================================================
  async getSummary(
    tripFilter: string = ALL_FILTER_OPTION,
    jastiperId?: number
  ): Promise<OrderSummaryResponse> {
    const resolvedJastiperId = jastiperId ?? (await this.getSavedSession())?.id;

    try {
      const queryParams: Record<string, string> = { trip_filter: tripFilter };
      if (resolvedJastiperId) {
        queryParams.jastiper_id = String(resolvedJastiperId);
      }
      const serverResponse = await fetchFromPhpServer<OrderSummaryResponse>(
        'summaryorders.php',
        'GET',
        queryParams
      );
      return (
        serverResponse.data ?? {
          total_barang: 0,
          summary_list: [],
          available_trips: [],
        }
      );
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const orders = await this.getOrders();
      const activeOrders = orders.filter((order) => order.status !== ORDER_STATUS.SELESAI);

      const availableTripSet = new Set<string>();
      activeOrders.forEach((order) => {
        if (order.nama_trip) availableTripSet.add(order.nama_trip);
      });

      const filteredOrders =
        tripFilter && tripFilter !== ALL_FILTER_OPTION
          ? activeOrders.filter(
              (order) =>
                order.nama_trip && order.nama_trip.toLowerCase().includes(tripFilter.toLowerCase())
            )
          : activeOrders;

      const summaryMap: Record<
        string,
        { quantity: number; buyers: Set<string>; tripName?: string; status: string }
      > = {};

      for (const order of filteredOrders) {
        const buyerName = order.penitip_nama ?? 'Pembeli';
        for (const detail of order.details ?? []) {
          if (!summaryMap[detail.nama_barang]) {
            summaryMap[detail.nama_barang] = {
              quantity: 0,
              buyers: new Set<string>(),
              tripName: order.nama_trip ?? 'Open Trip',
              status:
                order.status === ORDER_STATUS.DIPESAN ? SUMMARY_STATUS.PERLU_DIBELI : order.status,
            };
          }
          summaryMap[detail.nama_barang].quantity += detail.qty;
          summaryMap[detail.nama_barang].buyers.add(buyerName);
          if (order.status === ORDER_STATUS.DIPESAN) {
            summaryMap[detail.nama_barang].status = SUMMARY_STATUS.PERLU_DIBELI;
          }
        }
      }

      let totalQuantity = 0;
      const summaryList: OrderSummaryItem[] = Object.keys(summaryMap).map((itemName) => {
        totalQuantity += summaryMap[itemName].quantity;
        return {
          nama_barang: itemName,
          total_qty: summaryMap[itemName].quantity,
          pemesan: Array.from(summaryMap[itemName].buyers).join(', '),
          nama_trip: summaryMap[itemName].tripName,
          status: summaryMap[itemName].status,
        };
      });

      return {
        total_barang: totalQuantity,
        summary_list: summaryList,
        available_trips: Array.from(availableTripSet),
      };
    }
  }

  async getSummaryByTrip(tripId: number): Promise<OrderSummaryResponse> {
    try {
      const serverResponse = await fetchFromPhpServer<OrderSummaryResponse>(
        'summaryorders.php',
        'GET',
        { trip_id: String(tripId) }
      );
      return (
        serverResponse.data ?? {
          total_barang: 0,
          summary_list: [],
          available_trips: [],
        }
      );
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      const tripDetail = await this.getTripDetail(tripId);
      return this.getSummary(tripDetail?.nama_trip ?? ALL_FILTER_OPTION);
    }
  }

  // =========================================================================
  // 10. RIWAYAT TRANSAKSI DOMPET & ULASAN (Disimpan lokal di AsyncStorage
  //     karena tabel wallet_transactions dan reviews tidak tersedia di DB kampus)
  // =========================================================================
  async getTransactions(userId?: number): Promise<WalletTransaction[]> {
    await this.ensureLocalSeeded();
    const rawTransactions = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    const allTransactions: WalletTransaction[] = rawTransactions
      ? (JSON.parse(rawTransactions) as WalletTransaction[])
      : [...INITIAL_TRANSACTIONS];
    return userId
      ? allTransactions.filter((transaction) => transaction.user_id === userId)
      : allTransactions;
  }

  async submitReview(
    orderId: number,
    rating: number,
    reviewComment: string,
    tripId?: number
  ): Promise<void> {
    const orders = await this.getOrders();
    const targetOrder = orders.find((order) => order.id === orderId);

    let resolvedTripId = tripId;
    if (!resolvedTripId && targetOrder?.nama_trip) {
      const trips = await this.getTrips();
      const matchedTrip = trips.find(
        (t) => t.nama_trip.toLowerCase() === targetOrder.nama_trip?.toLowerCase()
      );
      resolvedTripId = matchedTrip?.id;
    }

    const rawReviews = await AsyncStorage.getItem(STORAGE_KEYS.REVIEWS);
    const savedReviews: JastipReview[] = rawReviews ? (JSON.parse(rawReviews) as JastipReview[]) : [];

    const newReview: JastipReview = {
      id: Date.now(),
      order_id: orderId,
      trip_id: resolvedTripId,
      order_code: targetOrder?.order_code ?? `ORD-${orderId}`,
      penitip_nama: targetOrder?.penitip_nama ?? USER_ROLES.PENITIP,
      nama_trip: targetOrder?.nama_trip ?? 'Open Trip',
      items_summary:
        targetOrder?.details?.map((detail) => `${detail.nama_barang} x${detail.qty}`).join(', ') ||
        'Barang Titipan',
      rating,
      review_comment: reviewComment,
      created_at: formatDateTimeToSql(new Date()),
    };

    const existingIndex = savedReviews.findIndex((reviewItem) => reviewItem.order_id === orderId);
    if (existingIndex !== -1) {
      savedReviews[existingIndex] = newReview;
    } else {
      savedReviews.unshift(newReview);
    }

    await AsyncStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(savedReviews));
  }

  async getReviews(_jastiperId?: number): Promise<JastipReview[]> {
    const rawReviews = await AsyncStorage.getItem(STORAGE_KEYS.REVIEWS);
    return rawReviews ? (JSON.parse(rawReviews) as JastipReview[]) : [];
  }

  async getReviewsByTrip(tripId: number, tripName?: string): Promise<JastipReview[]> {
    const allReviews = await this.getReviews();
    return allReviews.filter((reviewItem) => {
      if (reviewItem.trip_id) {
        return reviewItem.trip_id === tripId;
      }
      if (tripName) {
        return reviewItem.nama_trip.toLowerCase() === tripName.toLowerCase();
      }
      return false;
    });
  }

  // =========================================================================
  // 11. UPLOAD GAMBAR BASE64 (uploadimage.php)
  // =========================================================================
  async uploadBase64Image(folderId: string, base64Data: string): Promise<string> {
    try {
      const serverResponse = await fetchFromPhpServer('uploadimage.php', 'POST', {
        id: folderId,
        image: base64Data,
      });
      if (!serverResponse.image_url) {
        throw new Error('URL gambar tidak dikembalikan oleh server.');
      }
      return serverResponse.image_url;
    } catch (error: unknown) {
      if (!shouldUseOfflineFallback(error)) {
        throw error;
      }

      if (base64Data.startsWith('data:image/')) {
        return base64Data;
      }
      return `data:image/png;base64,${base64Data}`;
    }
  }
}

export const api = new JastipApiService();
