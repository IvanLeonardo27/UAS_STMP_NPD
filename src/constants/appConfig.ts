import { ORDER_STATUS, REQUEST_STATUS, TRIP_STATUS, USER_ROLES } from '@/constants/status';

// Konfigurasi utama Web Service JasTipGo (ubah NRP / URL di sini jika pindah server)
export const API_BASE_URL = 'https://ubaya.fun/react/160423189/file';
export const REQUEST_TIMEOUT_MS = 10000;
export const ENABLE_OFFLINE_FALLBACK = false;

// Key penyimpanan lokal AsyncStorage
export const STORAGE_KEYS = {
  USER_SESSION: 'jastipgo_user_session',
  USERS: 'jastipgo_users',
  ITEMS: 'jastipgo_items',
  TRIPS: 'jastipgo_trips',
  REQUESTS: 'jastipgo_requests',
  CART: 'jastipgo_cart',
  ORDERS: 'jastipgo_orders',
  CHECKINS: 'jastipgo_checkins',
  TRANSACTIONS: 'jastipgo_transactions',
  REVIEWS: 'jastipgo_reviews',
} as const;

export const ALL_FILTER_OPTION = 'Semua' as const;

export const APP_CATEGORIES = ['Kuliner', 'Oleh-oleh', 'Kosmetik', 'Fashion', 'Elektronik'] as const;
export const CATALOG_FILTER_CATEGORIES = [ALL_FILTER_OPTION, ...APP_CATEGORIES] as const;

export const QUICK_TOPUP_AMOUNTS = [50000, 100000, 250000, 500000] as const;
export const MIN_TOPUP_AMOUNT = 10000;

export const DEFAULT_ITEM_STOCK = 10;
export const DEFAULT_FALLBACK_ITEM_STOCK = 5;
export const DEFAULT_APPROVED_STOCK = 10;

export const UPLOAD_FOLDERS = {
  ITEMS: 'items',
  REQUESTS: 'requests',
  CHECKINS: 'checkins',
} as const;

export const PLACEHOLDER_IMAGE_URLS = {
  item: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=400&q=80',
  request: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=400&q=80',
  selfie: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
} as const;

export const DEFAULT_BALANCE = {
  penitip: 350000,
  jastiper: 1250000,
} as const;

export const DEFAULT_MAP_COORDINATES = {
  latitude: -7.2575,
  longitude: 112.7521,
  accuracyLabel: '10 m',
} as const;

export const LIVE_TRIP_SUGGESTED_LOCATIONS = [
  'Big C Supercenter Bangkok',
  'Siam Paragon',
  'Don Quijote Shibuya',
] as const;

export const DEMO_LOGIN_ACCOUNTS = {
  [USER_ROLES.PENITIP]: {
    label: 'Penitip (Rani)',
    email: 'rani@email.com',
    password: '123456',
  },
  [USER_ROLES.JASTIPER]: {
    label: 'Jastiper (Kevin)',
    email: 'kevin@jastipgo.com',
    password: '123456',
  },
} as const;

export const DATE_FORMAT_HINT = 'YYYY-MM-DD';

export const DEFAULT_STATUS_VALUES = {
  trip: TRIP_STATUS.AKTIF,
  request: REQUEST_STATUS.MENUNGGU,
  order: ORDER_STATUS.DIPESAN,
} as const;
