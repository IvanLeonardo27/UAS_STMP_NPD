import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
} from 'react-native';
import { Href, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { Item, Trip } from '@/types/jastip';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { TRIP_STATUS } from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

export default function PenitipTripDetailScreen() {
  const { id, highlightItemId } = useLocalSearchParams<{
    id: string;
    highlightItemId?: string;
  }>();
  const router = useRouter();
  const { user } = useAuth();
  const currentUserId = user?.id;

  const [trip, setTrip] = useState<Trip | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [addingItemId, setAddingItemId] = useState<number | null>(null);

  const loadTripDetail = useCallback(async () => {
    if (!id) return;
    try {
      const [tripData, cartItems] = await Promise.all([
        api.getTripDetail(Number(id)),
        api.getCart(currentUserId),
      ]);
      setTrip(tripData);
      setCartCount(cartItems.reduce((total, cartItem) => total + cartItem.qty, 0));
    } catch (error: unknown) {
      console.warn('Gagal memuat detail trip:', getErrorMessage(error, 'Trip detail error'));
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [id, currentUserId]);

  useFocusEffect(
    useCallback(() => {
      loadTripDetail();
    }, [loadTripDetail])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadTripDetail();
  };

  const handleAddToCart = async (item: Item) => {
    if (item.stok <= 0) return;
    setAddingItemId(item.id);
    try {
      const { cart, remainingStock } = await api.addToCart(item, 1, currentUserId);
      setCartCount(cart.reduce((total, cartItem) => total + cartItem.qty, 0));
      setTrip((prevTrip) =>
        prevTrip
          ? {
              ...prevTrip,
              items: prevTrip.items?.map((tripItem) =>
                tripItem.id === item.id ? { ...tripItem, stok: remainingStock } : tripItem
              ),
            }
          : null
      );

      const message = `"${item.nama_barang}" berhasil ditambahkan ke keranjang.`;
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Masuk Keranjang', message, [
          { text: 'Lanjut', style: 'cancel' },
          { text: 'Lihat Keranjang', onPress: () => router.push('/cart' as Href) },
        ]);
      }
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Gagal menambahkan barang ke keranjang.');
      if (Platform.OS === 'web') window.alert(message);
      else Alert.alert('Gagal', message);
    } finally {
      setAddingItemId(null);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <HeaderBar title="Detail Trip" showBack />
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={JasTipColors.primary} />
        </View>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.container}>
        <HeaderBar title="Detail Trip" showBack />
        <View style={styles.centerBox}>
          <Ionicons name="alert-circle-outline" size={48} color={JasTipColors.textMuted} />
          <Text style={styles.emptyTitle}>Trip tidak ditemukan</Text>
        </View>
      </View>
    );
  }

  const orderableItems = (trip.items ?? []).filter((item) => item.stok > 0);
  const highlightedIdNumber = highlightItemId ? Number(highlightItemId) : null;
  const isTripActive = trip.status === TRIP_STATUS.AKTIF;

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Detail Trip"
        showBack
        rightAction={
          <TouchableOpacity onPress={() => router.push('/cart' as Href)} style={styles.headerIconBtn}>
            <Ionicons name="cart-outline" size={24} color="#FFFFFF" />
            {cartCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {/* Kartu Info Trip */}
        <View style={styles.tripInfoCard}>
          <View style={styles.tripTopRow}>
            <View style={styles.tripIconBox}>
              <Ionicons name="airplane" size={20} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.tripTitle}>{trip.nama_trip}</Text>
              <Text style={styles.jastiperSub}>Jastiper: {trip.jastiper_nama || 'Jastiper'}</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>{trip.status}</Text>
            </View>
          </View>

          <View style={styles.tripMetaList}>
            <View style={styles.metaRow}>
              <Ionicons name="location-outline" size={16} color={JasTipColors.primary} />
              <Text style={styles.metaText}>{trip.lokasi_tujuan}</Text>
            </View>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={16} color={JasTipColors.primary} />
              <Text style={styles.metaText}>
                {trip.tgl_berangkat} s/d {trip.tgl_kembali}
              </Text>
            </View>
          </View>

          {/* Tombol Ajukan Request Barang Khusus Trip Ini */}
          {isTripActive ? (
            <TouchableOpacity
              style={styles.requestBtn}
              onPress={() =>
                router.push({
                  pathname: '/request',
                  params: {
                    tripId: String(trip.id),
                    namaTrip: trip.nama_trip,
                  },
                } as Href)
              }
              activeOpacity={0.85}
            >
              <Ionicons name="add-circle-outline" size={18} color="#5C4505" style={{ marginRight: 6 }} />
              <Text style={styles.requestBtnText}>Ajukan Request Barang di Trip Ini</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.inactiveNotice}>
              <Ionicons name="information-circle-outline" size={16} color="#9A3412" style={{ marginRight: 6 }} />
              <Text style={styles.inactiveNoticeText}>
                Trip ini sudah berstatus {trip.status} dan tidak menerima titipan baru.
              </Text>
            </View>
          )}
        </View>

        {/* Daftar Barang yang Bisa Dipesan */}
        <Text style={styles.sectionHeading}>
          Barang yang Bisa Dipesan ({orderableItems.length})
        </Text>

        {orderableItems.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="cube-outline" size={44} color={JasTipColors.textMuted} />
            <Text style={styles.emptyTitle}>Belum ada barang tersedia</Text>
            <Text style={styles.emptySubtitle}>
              Kamu tetap bisa mengajukan request barang khusus untuk trip ini lewat tombol di atas.
            </Text>
          </View>
        ) : (
          orderableItems.map((item) => {
            const isHighlighted = highlightedIdNumber === item.id;
            const formattedPrice = `Rp ${Number(item.harga).toLocaleString('id-ID')}`;

            return (
              <View
                key={item.id}
                style={[styles.itemCard, isHighlighted && styles.itemCardHighlighted]}
              >
                <View style={styles.itemRow}>
                  {item.foto_url ? (
                    <Image source={{ uri: item.foto_url }} style={styles.itemImage} resizeMode="cover" />
                  ) : (
                    <View style={styles.itemPlaceholder}>
                      <Ionicons name="cube-outline" size={26} color={JasTipColors.textMuted} />
                    </View>
                  )}

                  <View style={styles.itemBody}>
                    <View style={styles.itemTitleRow}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {item.nama_barang}
                      </Text>
                      {isHighlighted && (
                        <View style={styles.highlightBadge}>
                          <Text style={styles.highlightBadgeText}>Dipilih</Text>
                        </View>
                      )}
                    </View>

                    {/* Kategori */}
                    <View style={styles.categoryRow}>
                      {item.category_list && item.category_list.length > 0 ? (
                        item.category_list.map((cat, idx) => (
                          <View key={idx} style={styles.categoryChip}>
                            <Text style={styles.categoryChipText}>{cat}</Text>
                          </View>
                        ))
                      ) : (
                        <View style={styles.categoryChip}>
                          <Text style={styles.categoryChipText}>Umum</Text>
                        </View>
                      )}
                    </View>

                    {item.deskripsi ? (
                      <Text style={styles.itemDesc} numberOfLines={2}>
                        {item.deskripsi}
                      </Text>
                    ) : null}

                    <View style={styles.itemFooterRow}>
                      <View>
                        <Text style={styles.itemPrice}>{formattedPrice}</Text>
                        <Text style={styles.itemStock}>Sisa stok: {item.stok}</Text>
                      </View>

                      <TouchableOpacity
                        style={[
                          styles.addCartBtn,
                          (!isTripActive || item.stok <= 0) && styles.addCartBtnDisabled,
                        ]}
                        onPress={() => handleAddToCart(item)}
                        disabled={!isTripActive || item.stok <= 0 || addingItemId === item.id}
                        activeOpacity={0.8}
                      >
                        {addingItemId === item.id ? (
                          <ActivityIndicator size="small" color="#5C4505" />
                        ) : (
                          <>
                            <Ionicons name="cart" size={15} color="#5C4505" style={{ marginRight: 5 }} />
                            <Text style={styles.addCartBtnText}>+ Keranjang</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: JasTipColors.background,
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  headerIconBtn: {
    position: 'relative',
    padding: 2,
  },
  cartBadge: {
    position: 'absolute',
    top: -4,
    right: -6,
    backgroundColor: JasTipColors.accent,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#5C4505',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  tripInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DCE8F0',
    marginBottom: 18,
  },
  tripTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tripIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: JasTipColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: JasTipColors.text,
  },
  jastiperSub: {
    fontSize: 12,
    color: JasTipColors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#137333',
  },
  tripMetaList: {
    gap: 6,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#EEF3F7',
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    fontSize: 13,
    color: JasTipColors.text,
    fontWeight: '500',
  },
  requestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: JasTipColors.accent,
    height: 44,
    borderRadius: 12,
  },
  requestBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5C4505',
  },
  inactiveNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 10,
    padding: 10,
  },
  inactiveNoticeText: {
    flex: 1,
    fontSize: 12,
    color: '#9A3412',
    fontWeight: '600',
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: JasTipColors.text,
    marginBottom: 12,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  itemCardHighlighted: {
    borderColor: JasTipColors.accentDark,
    borderWidth: 2,
    backgroundColor: '#FFFDF5',
  },
  itemRow: {
    flexDirection: 'row',
    gap: 12,
  },
  itemImage: {
    width: 86,
    height: 86,
    borderRadius: 12,
    backgroundColor: '#EDF4F8',
  },
  itemPlaceholder: {
    width: 86,
    height: 86,
    borderRadius: 12,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: JasTipColors.text,
  },
  highlightBadge: {
    backgroundColor: JasTipColors.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  highlightBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#5C4505',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 4,
    marginBottom: 4,
  },
  categoryChip: {
    backgroundColor: '#EDF4F8',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: JasTipColors.primary,
  },
  itemDesc: {
    fontSize: 11,
    color: JasTipColors.textSecondary,
    lineHeight: 15,
    marginBottom: 6,
  },
  itemFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: JasTipColors.primary,
  },
  itemStock: {
    fontSize: 11,
    color: JasTipColors.textSecondary,
  },
  addCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: JasTipColors.accent,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  addCartBtnDisabled: {
    opacity: 0.45,
  },
  addCartBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#5C4505',
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: JasTipColors.text,
    marginTop: 10,
  },
  emptySubtitle: {
    fontSize: 12,
    color: JasTipColors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 17,
  },
});
