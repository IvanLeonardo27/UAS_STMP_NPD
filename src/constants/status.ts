export const USER_ROLES = {
  PENITIP: 'Penitip',
  JASTIPER: 'Jastiper',
} as const;

// Sesuai ENUM tabel trips pada database kampus: ('Aktif', 'Live', 'Selesai')
export const TRIP_STATUS = {
  AKTIF: 'Aktif',
  LIVE: 'Live',
  SELESAI: 'Selesai',
} as const;

// Sesuai ENUM tabel requests pada database kampus: ('Menunggu', 'ACC', 'Ditolak')
export const REQUEST_STATUS = {
  MENUNGGU: 'Menunggu',
  ACC: 'ACC',
  DITOLAK: 'Ditolak',
} as const;

// Sesuai ENUM tabel orders pada database kampus: ('Dipesan', 'Dibeli', 'Dikirim', 'Tiba', 'Selesai')
export const ORDER_STATUS = {
  DIPESAN: 'Dipesan',
  DIBELI: 'Dibeli',
  DIKIRIM: 'Dikirim',
  TIBA: 'Tiba',
  SELESAI: 'Selesai',
} as const;

export const SUMMARY_STATUS = {
  PERLU_DIBELI: 'Perlu Dibeli',
  DIBELI: ORDER_STATUS.DIBELI,
  DIKIRIM: ORDER_STATUS.DIKIRIM,
  TIBA: ORDER_STATUS.TIBA,
} as const;

export const WALLET_TRANSACTION_TYPE = {
  IN: 'in',
  OUT: 'out',
} as const;

export type UserRoleValue = (typeof USER_ROLES)[keyof typeof USER_ROLES];
export type TripStatusValue = (typeof TRIP_STATUS)[keyof typeof TRIP_STATUS];
export type RequestStatusValue = (typeof REQUEST_STATUS)[keyof typeof REQUEST_STATUS];
export type OrderStatusValue = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
export type UpdatableOrderItemStatus =
  | typeof ORDER_STATUS.DIBELI
  | typeof ORDER_STATUS.DIKIRIM
  | typeof ORDER_STATUS.TIBA;
export type WalletTransactionTypeValue =
  (typeof WALLET_TRANSACTION_TYPE)[keyof typeof WALLET_TRANSACTION_TYPE];
