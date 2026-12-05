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
  OrderSummaryResponse,
  UserRole,
  WalletTransaction,
  JastipReview,
} from '@/types/jastip';
import {
  ALL_FILTER_OPTION,
  API_BASE_URL,
  APP_CATEGORIES,
  PLACEHOLDER_IMAGE_URLS,
  REQUEST_TIMEOUT_MS,
  STORAGE_KEYS,
} from '@/constants/appConfig';
import {
  ORDER_STATUS,
  TripStatusValue,
  UpdatableOrderItemStatus,
  WALLET_TRANSACTION_TYPE,
} from '@/constants/status';
import { formatDateTimeToSql } from '@/utils/date';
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

class JastipApiService {
  private async recordWalletTransaction(
    entry: Omit<WalletTransaction, 'id' | 'created_at'>
  ): Promise<void> {
    const rawTransactions = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    const allTransactions: WalletTransaction[] = rawTransactions
      ? (JSON.parse(rawTransactions) as WalletTransaction[])
      : [];

    const newTransaction: WalletTransaction = {
      ...entry,
      id: Date.now(),
      created_at: formatDateTimeToSql(new Date()),
    };

    allTransactions.unshift(newTransaction);
    await AsyncStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(allTransactions));
  }

  // =========================================================================
  // 1. AUTENTIKASI & SESI PENGGUNA (login.php, register.php, switchrole.php, updateprofile.php)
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
    const serverResponse = await fetchFromPhpServer<User>('login.php', 'POST', {
      email,
      password,
    });

    if (!serverResponse.data) {
      throw new ServerValidationError('Data pengguna tidak ditemukan di server.');
    }

    const loggedUser: User = {
      ...serverResponse.data,
      id: Number(serverResponse.data.id),
      saldo: Number(serverResponse.data.saldo),
    };
    await this.saveSession(loggedUser);
    return loggedUser;
  }

  async register(fullName: string, email: string, password: string, role: UserRole): Promise<User> {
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
  }

  async switchRole(user: User, newRole: UserRole): Promise<User> {
    await fetchFromPhpServer('switchrole.php', 'POST', {
      user_id: String(user.id),
      role: newRole,
    });

    const updatedUser: User = { ...user, role: newRole };
    await this.saveSession(updatedUser);
    return updatedUser;
  }

  async updateProfile(user: User, updatedName: string): Promise<User> {
    const cleanName = updatedName.trim();
    if (!cleanName) {
      throw new Error('Nama tidak boleh kosong.');
    }

    await fetchFromPhpServer('updateprofile.php', 'POST', {
      user_id: String(user.id),
      nama: cleanName,
    });

    const updatedUser: User = { ...user, nama: cleanName };
    await this.saveSession(updatedUser);
    return updatedUser;
  }

  // =========================================================================
  // 2. KATALOG BARANG & TRIP (cataloglist.php, triplist.php, livetriplist.php)
  // =========================================================================
  async getCatalog(searchKeyword: string = '', categoryFilter: string = ALL_FILTER_OPTION): Promise<Item[]> {
    const serverResponse = await fetchFromPhpServer<Item[]>('cataloglist.php', 'GET', {
      search: searchKeyword,
      category: categoryFilter,
    });
    return Array.isArray(serverResponse.data) ? serverResponse.data : [];
  }

  async getItemDetail(itemId: number): Promise<Item | null> {
    const serverResponse = await fetchFromPhpServer<Item>('cataloglist.php', 'GET', {
      item_id: String(itemId),
    });
    return serverResponse.data ?? null;
  }

  async getTrips(userId?: number): Promise<Trip[]> {
    const queryParams: Record<string, string> = {};
    if (userId) {
      queryParams.user_id = String(userId);
    }
    const serverResponse = await fetchFromPhpServer<Trip[]>('triplist.php', 'GET', queryParams);
    return Array.isArray(serverResponse.data) ? serverResponse.data : [];
  }

  async getActiveTrips(
    searchKeyword: string = '',
    categoryFilter: string = ALL_FILTER_OPTION
  ): Promise<Trip[]> {
    const serverResponse = await fetchFromPhpServer<Trip[]>('triplist.php', 'GET', {
      status: 'Aktif',
      search: searchKeyword,
      category: categoryFilter,
    });
    return Array.isArray(serverResponse.data) ? serverResponse.data : [];
  }

  async updateTripStatus(
    tripId: number,
    nextStatus: Extract<TripStatusValue, 'Live' | 'Selesai'>
  ): Promise<void> {
    await fetchFromPhpServer('updatetripstatus.php', 'POST', {
      trip_id: String(tripId),
      status: nextStatus,
    });
  }

  async getPenitipLiveTrips(penitipId: number): Promise<PenitipLiveTrip[]> {
    const serverResponse = await fetchFromPhpServer<PenitipLiveTrip[]>('livetriplist.php', 'GET', {
      user_id: String(penitipId),
    });
    return Array.isArray(serverResponse.data) ? serverResponse.data : [];
  }

  async getTripDetail(tripId: number): Promise<Trip | null> {
    const serverResponse = await fetchFromPhpServer<Trip>('triplist.php', 'GET', {
      trip_id: String(tripId),
    });
    return serverResponse.data ?? null;
  }

  async createTrip(tripData: Omit<Trip, 'status' | 'id'> & { id?: number }): Promise<Trip> {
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
      id: serverResponse.trip_id ?? Date.now(),
      user_id: tripData.user_id,
      nama_trip: tripData.nama_trip,
      lokasi_tujuan: tripData.lokasi_tujuan,
      tgl_berangkat: tripData.tgl_berangkat,
      tgl_kembali: tripData.tgl_kembali,
      status: 'Aktif',
      items: [],
    };
  }

  async updateTrip(trip: Trip): Promise<void> {
    await fetchFromPhpServer('edittrip.php', 'POST', {
      trip_id: String(trip.id),
      nama_trip: trip.nama_trip,
      lokasi_tujuan: trip.lokasi_tujuan,
      tgl_berangkat: trip.tgl_berangkat,
      tgl_kembali: trip.tgl_kembali,
      status: trip.status,
    });
  }

  // =========================================================================
  // 3. KELOLA BARANG JASTIPER (newitem.php, deleteitem.php)
  // =========================================================================
  async saveItem(itemData: SaveItemPayload): Promise<Item> {
    const categoryList =
      itemData.category_list && itemData.category_list.length > 0
        ? itemData.category_list
        : [APP_CATEGORIES[0]];

    let resolvedTripId = itemData.trip_id;
    if (!resolvedTripId && !itemData.id) {
      const trips = await this.getTrips(itemData.jastiper_id);
      const activeTrip =
        trips.find((trip) => trip.status === 'Live' || trip.status === 'Aktif') ?? trips[0];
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
      foto_url: itemData.foto_url || PLACEHOLDER_IMAGE_URLS.item,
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
  }

  async deleteItem(itemId: number): Promise<void> {
    await fetchFromPhpServer('deleteitem.php', 'POST', {
      item_id: String(itemId),
    });
  }

  // =========================================================================
  // 4. REQUEST TITIPAN (requestlist.php, newrequest.php, accrequest.php, rejectrequest.php)
  // =========================================================================
  async getRequests(jastiperId?: number): Promise<CustomRequest[]> {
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
  }

  async getRequestsByTrip(tripId: number): Promise<CustomRequest[]> {
    const serverResponse = await fetchFromPhpServer<CustomRequest[]>('requestlist.php', 'GET', {
      trip_id: String(tripId),
    });
    return Array.isArray(serverResponse.data) ? serverResponse.data : [];
  }

  async createRequest(
    requestData: Omit<CustomRequest, 'id' | 'status' | 'stok_disetujui'>
  ): Promise<CustomRequest> {
    const serverResponse = await fetchFromPhpServer('newrequest.php', 'POST', {
      user_id: String(requestData.user_id),
      trip_id: String(requestData.trip_id),
      nama_barang: requestData.nama_barang,
      perkiraan_harga: String(requestData.perkiraan_harga),
      catatan: requestData.catatan,
      foto_referensi: requestData.foto_referensi || PLACEHOLDER_IMAGE_URLS.request,
    });

    return {
      ...requestData,
      id: serverResponse.request_id ?? Date.now(),
      status: 'Menunggu',
      stok_disetujui: 0,
    };
  }

  async approveRequest(requestId: number, approvedStock: number, approvedPrice?: number): Promise<void> {
    await fetchFromPhpServer('accrequest.php', 'POST', {
      request_id: String(requestId),
      stok: String(approvedStock),
      harga: String(approvedPrice ?? 0),
    });
  }

  async rejectRequest(requestId: number): Promise<void> {
    await fetchFromPhpServer('rejectrequest.php', 'POST', {
      request_id: String(requestId),
    });
  }

  // =========================================================================
  // 5. KERANJANG BELANJA (Disimpan lokal di AsyncStorage sebelum checkout)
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
    const serverResponse = await fetchFromPhpServer('getsaldo.php', 'GET', {
      user_id: String(userId),
    });
    const currentSaldo = Number(serverResponse.saldo ?? 0);
    const session = await this.getSavedSession();
    if (session && session.id === userId && session.saldo !== currentSaldo) {
      await this.saveSession({ ...session, saldo: currentSaldo });
    }
    return currentSaldo;
  }

  async topupSaldo(userId: number, amount: number): Promise<number> {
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
  }

  async checkoutWithSaldo(user: User, cartItems: CartItem[], totalAmount: number): Promise<Order> {
    if (user.saldo < totalAmount) {
      throw new Error('Saldo tidak mencukupi untuk melakukan checkout.');
    }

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
      penitip_nama: user.nama,
      nama_trip: cartItems[0]?.nama_trip || 'Open Trip',
      details: [],
    };
  }

  // =========================================================================
  // 7. PESANAN & STATUS PENGIRIMAN (orderlist.php, confirmorder.php, cancelorder.php, updateorderstatus.php)
  // =========================================================================
  async getOrders(userId?: number, role?: UserRole): Promise<Order[]> {
    const session = await this.getSavedSession();
    const resolvedUserId = userId ?? session?.id ?? 0;
    const resolvedRole = role ?? session?.role ?? 'Penitip';

    if (!resolvedUserId) {
      return [];
    }

    const serverResponse = await fetchFromPhpServer<Order[]>('orderlist.php', 'GET', {
      user_id: String(resolvedUserId),
      role: resolvedRole,
    });
    return Array.isArray(serverResponse.data) ? serverResponse.data : [];
  }

  async confirmOrderReceived(orderId: number): Promise<void> {
    await fetchFromPhpServer('confirmorder.php', 'POST', {
      order_id: String(orderId),
    });
  }

  async cancelOrder(orderId: number): Promise<void> {
    await fetchFromPhpServer('cancelorder.php', 'POST', {
      order_id: String(orderId),
    });
  }

  async updateItemStatus(
    itemName: string,
    nextStatus: UpdatableOrderItemStatus,
    jastiperId?: number
  ): Promise<void> {
    const resolvedJastiperId = jastiperId ?? (await this.getSavedSession())?.id;
    await fetchFromPhpServer('updateitemstatus.php', 'POST', {
      nama_barang: itemName,
      next_status: nextStatus,
      jastiper_id: String(resolvedJastiperId ?? 0),
    });
  }

  async updateOrderStatus(orderId: number, nextStatus: UpdatableOrderItemStatus): Promise<void> {
    await fetchFromPhpServer('updateorderstatus.php', 'POST', {
      order_id: String(orderId),
      status: nextStatus,
    });
  }

  // =========================================================================
  // 8. LIVE TRIP GPS CHECK-IN (checkinlist.php, checkinlocation.php)
  // =========================================================================
  async getCheckins(tripId?: number): Promise<TripCheckin[]> {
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
  }

  async createCheckin(
    checkinData: Omit<TripCheckin, 'id' | 'waktu_checkin' | 'is_new'>
  ): Promise<TripCheckin> {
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
      waktu_checkin: serverResponse.waktu_checkin ?? '',
      is_new: true,
    };
  }

  // =========================================================================
  // 9. SUMMARY PESANAN JASTIPER (summaryorders.php)
  // =========================================================================
  async getSummary(
    _selectedTripName: string = ALL_FILTER_OPTION,
    jastiperId?: number
  ): Promise<OrderSummaryResponse> {
    const resolvedJastiperId = jastiperId ?? (await this.getSavedSession())?.id ?? 0;
    const queryParams: Record<string, string> = {};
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
        orders_list: [],
        available_trips: [],
      }
    );
  }

  async getSummaryByTrip(tripId: number): Promise<OrderSummaryResponse> {
    const serverResponse = await fetchFromPhpServer<OrderSummaryResponse>(
      'summaryorders.php',
      'GET',
      { trip_id: String(tripId) }
    );
    return (
      serverResponse.data ?? {
        total_barang: 0,
        summary_list: [],
        orders_list: [],
        available_trips: [],
      }
    );
  }

  // =========================================================================
  // 10. ULASAN PESANAN (submitreview.php, reviewlist.php) & RIWAYAT DOMPET LOKAL
  // =========================================================================
  async getTransactions(userId?: number): Promise<WalletTransaction[]> {
    const rawTransactions = await AsyncStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    const allTransactions: WalletTransaction[] = rawTransactions
      ? (JSON.parse(rawTransactions) as WalletTransaction[])
      : [];
    return userId
      ? allTransactions.filter((transaction) => transaction.user_id === userId)
      : allTransactions;
  }

  async submitReview(
    orderId: number,
    rating: number,
    reviewComment: string,
    _tripId?: number
  ): Promise<void> {
    await fetchFromPhpServer('submitreview.php', 'POST', {
      order_id: String(orderId),
      ratings: String(rating),
      komentar: reviewComment.trim(),
    });
  }

  async getReviews(jastiperId?: number): Promise<JastipReview[]> {
    const queryParams: Record<string, string> = {};
    if (jastiperId) {
      queryParams.jastiper_id = String(jastiperId);
    }
    const serverResponse = await fetchFromPhpServer<JastipReview[]>(
      'reviewlist.php',
      'GET',
      queryParams
    );
    return Array.isArray(serverResponse.data) ? serverResponse.data : [];
  }

  async getReviewsByTrip(tripId: number, _tripName?: string): Promise<JastipReview[]> {
    const serverResponse = await fetchFromPhpServer<JastipReview[]>('reviewlist.php', 'GET', {
      trip_id: String(tripId),
    });
    return Array.isArray(serverResponse.data) ? serverResponse.data : [];
  }

  // =========================================================================
  // 11. UPLOAD GAMBAR BASE64 (uploadimage.php)
  // =========================================================================
  async uploadBase64Image(folderId: string, base64Data: string): Promise<string> {
    const serverResponse = await fetchFromPhpServer('uploadimage.php', 'POST', {
      id: folderId,
      image: base64Data,
    });
    if (!serverResponse.image_url) {
      throw new Error('URL gambar tidak dikembalikan oleh server.');
    }
    return serverResponse.image_url;
  }
}

export const api = new JastipApiService();
