import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { BottomNavBar } from '@/components/common/BottomNavBar';
import { JastiperTripsView } from '@/components/jastiper/JastiperTripsView';
import { Item, Trip } from '@/types/jastip';
import { api } from '@/services/api';
import { Href, useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { ALL_FILTER_OPTION, CATALOG_FILTER_CATEGORIES } from '@/constants/appConfig';
import { USER_ROLES } from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

const CATEGORIES = [...CATALOG_FILTER_CATEGORIES];

function PenitipHomeView() {
  const router = useRouter();
  const { user } = useAuth();
  const currentUserId = user?.id;

  const [viewMode, setViewMode] = useState<'trip' | 'barang'>('trip');
  const [activeTrips, setActiveTrips] = useState<Trip[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_FILTER_OPTION);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const loadPenitipHomeData = useCallback(async () => {
    try {
      const [tripsData, catalogData, cartItems] = await Promise.all([
        api.getActiveTrips(searchQuery, selectedCategory),
        api.getCatalog(searchQuery, selectedCategory),
        api.getCart(currentUserId),
      ]);
      setActiveTrips(tripsData);
      setItems(catalogData);
      setCartCount(cartItems.reduce((total, cartItem) => total + cartItem.qty, 0));
    } catch (error: unknown) {
      console.warn('Gagal memuat beranda penitip:', getErrorMessage(error, 'Home load error'));
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, selectedCategory, currentUserId]);

  useFocusEffect(
    useCallback(() => {
      loadPenitipHomeData();
    }, [loadPenitipHomeData])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadPenitipHomeData();
  };

  const renderTripCard = ({ item: trip }: { item: Trip }) => (
    <TouchableOpacity
      style={styles.tripCard}
      activeOpacity={0.85}
      onPress={() =>
        router.push({ pathname: '/trip/[id]', params: { id: String(trip.id) } } as Href)
      }
    >
      <View style={styles.tripCardHeader}>
        <View style={styles.tripIconBox}>
          <Ionicons name="airplane" size={18} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.tripCardTitle} numberOfLines={1}>
            {trip.nama_trip}
          </Text>
          <Text style={styles.tripJastiperText} numberOfLines={1}>
            Jastiper: {trip.jastiper_nama || 'Jastiper'}
          </Text>
        </View>
        <View style={styles.activeBadge}>
          <Text style={styles.activeBadgeText}>{trip.status}</Text>
        </View>
      </View>

      <View style={styles.tripCardMeta}>
        <View style={styles.tripMetaItem}>
          <Ionicons name="location-outline" size={14} color={JasTipColors.primary} />
          <Text style={styles.tripMetaText}>{trip.lokasi_tujuan}</Text>
        </View>
        <View style={styles.tripMetaItem}>
          <Ionicons name="calendar-outline" size={14} color={JasTipColors.primary} />
          <Text style={styles.tripMetaText}>
            {trip.tgl_berangkat} - {trip.tgl_kembali}
          </Text>
        </View>
      </View>

      <View style={styles.tripCardFooter}>
        <Text style={styles.tripItemCount}>
          {typeof trip.item_count === 'number' ? `${trip.item_count} barang tersedia` : 'Lihat katalog trip'}
        </Text>
        <Ionicons name="chevron-forward" size={18} color={JasTipColors.primary} />
      </View>
    </TouchableOpacity>
  );

  const renderItemTile = ({ item }: { item: Item }) => {
    const formattedPrice = `Rp ${Number(item.harga).toLocaleString('id-ID')}`;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() =>
          router.push({
            pathname: '/trip/[id]',
            params: {
              id: String(item.trip_id),
              highlightItemId: String(item.id),
            },
          } as Href)
        }
      >
        <View style={styles.imageWrapper}>
          {item.foto_url ? (
            <Image source={{ uri: item.foto_url }} style={styles.itemImage} resizeMode="cover" />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons name="cube-outline" size={32} color={JasTipColors.textMuted} />
            </View>
          )}
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.itemName} numberOfLines={1}>
            {item.nama_barang}
          </Text>
          <Text style={styles.tripName} numberOfLines={1}>
            {item.nama_trip || 'Open Trip'}
          </Text>

          <View style={styles.categoryBadgeRow}>
            {item.category_list && item.category_list.length > 0 ? (
              item.category_list.slice(0, 2).map((categoryName, categoryIndex) => (
                <View key={categoryIndex} style={styles.categoryChip}>
                  <Text style={styles.categoryChipText}>{categoryName}</Text>
                </View>
              ))
            ) : (
              <View style={styles.categoryChip}>
                <Text style={styles.categoryChipText}>Umum</Text>
              </View>
            )}
          </View>

          <Text style={styles.priceText}>{formattedPrice}</Text>
          <Text style={styles.stockText}>Sisa {item.stok}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Beranda"
        subtitle="Open Trip Aktif"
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

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={JasTipColors.textMuted} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari barang, trip, destinasi, atau kategori"
            placeholderTextColor={JasTipColors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={16} color={JasTipColors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Switch Mode: Trip | Barang */}
      <View style={styles.modeSwitchWrapper}>
        <TouchableOpacity
          style={[styles.modeBtn, viewMode === 'trip' && styles.modeBtnActive]}
          onPress={() => setViewMode('trip')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="airplane-outline"
            size={15}
            color={viewMode === 'trip' ? '#FFFFFF' : JasTipColors.textSecondary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.modeBtnText, viewMode === 'trip' && styles.modeBtnTextActive]}>
            Trip ({activeTrips.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeBtn, viewMode === 'barang' && styles.modeBtnActive]}
          onPress={() => setViewMode('barang')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="grid-outline"
            size={15}
            color={viewMode === 'barang' ? '#FFFFFF' : JasTipColors.textSecondary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.modeBtnText, viewMode === 'barang' && styles.modeBtnTextActive]}>
            Barang ({items.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Multi-Kategori Chips */}
      <View style={styles.categoryListWrapper}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={(categoryName) => categoryName}
          contentContainerStyle={styles.categoryContent}
          renderItem={({ item: categoryName }) => {
            const isActive = selectedCategory === categoryName;
            return (
              <TouchableOpacity
                style={[styles.categoryFilterBtn, isActive && styles.categoryFilterBtnActive]}
                onPress={() => setSelectedCategory(categoryName)}
              >
                <Text
                  style={[styles.categoryFilterText, isActive && styles.categoryFilterTextActive]}
                >
                  {categoryName}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Content Area */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={JasTipColors.primary} />
        </View>
      ) : viewMode === 'trip' ? (
        <FlatList
          key="trip-list"
          data={activeTrips}
          keyExtractor={(trip) => String(trip.id)}
          contentContainerStyle={styles.listContent}
          renderItem={renderTripCard}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="airplane-outline" size={48} color={JasTipColors.textMuted} />
              <Text style={styles.emptyTitle}>Belum ada trip aktif yang cocok</Text>
              <Text style={styles.emptySubtitle}>
                Coba ubah kata kunci pencarian atau kategori filter di atas.
              </Text>
            </View>
          }
        />
      ) : (
        <FlatList
          key="item-grid"
          data={items}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          renderItem={renderItemTile}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="cube-outline" size={48} color={JasTipColors.textMuted} />
              <Text style={styles.emptyTitle}>Belum ada barang di trip aktif</Text>
              <Text style={styles.emptySubtitle}>
                Coba ubah kata kunci pencarian atau kategori filter di atas.
              </Text>
            </View>
          }
        />
      )}

      <BottomNavBar />
    </View>
  );
}

export default function MainHomeScreen() {
  const { role } = useAuth();

  if (role === USER_ROLES.JASTIPER) {
    return <JastiperTripsView />;
  }

  return <PenitipHomeView />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: JasTipColors.background },
  headerIconBtn: { position: 'relative', padding: 2 },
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
  cartBadgeText: { fontSize: 10, fontWeight: '800', color: '#5C4505' },
  searchContainer: { paddingHorizontal: 16, marginTop: -10, marginBottom: 8 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 44,
    borderWidth: 1,
    borderColor: '#D8E5ED',
  },
  searchInput: { flex: 1, fontSize: 13, color: JasTipColors.text },
  modeSwitchWrapper: {
    flexDirection: 'row',
    backgroundColor: '#E3EDF3',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    padding: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 9,
  },
  modeBtnActive: { backgroundColor: JasTipColors.primary },
  modeBtnText: { fontSize: 13, fontWeight: '600', color: JasTipColors.textSecondary },
  modeBtnTextActive: { color: '#FFFFFF', fontWeight: '700' },
  categoryListWrapper: { marginBottom: 8 },
  categoryContent: { paddingHorizontal: 16, gap: 8 },
  categoryFilterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D9E6EE',
  },
  categoryFilterBtnActive: { backgroundColor: JasTipColors.primary, borderColor: JasTipColors.primary },
  categoryFilterText: { fontSize: 12, fontWeight: '600', color: JasTipColors.textSecondary },
  categoryFilterTextActive: { color: '#FFFFFF' },
  listContent: { paddingHorizontal: 16, paddingBottom: 20 },
  columnWrapper: { gap: 12, marginBottom: 12 },
  tripCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCE8F0',
  },
  tripCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  tripIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: JasTipColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripCardTitle: { fontSize: 15, fontWeight: '800', color: JasTipColors.text },
  tripJastiperText: { fontSize: 12, color: JasTipColors.textSecondary, marginTop: 1 },
  activeBadge: { backgroundColor: '#E6F4EA', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
  activeBadgeText: { fontSize: 11, fontWeight: '700', color: '#137333' },
  tripCardMeta: {
    gap: 4,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEF3F7',
    marginBottom: 8,
  },
  tripMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tripMetaText: { fontSize: 12, color: JasTipColors.textSecondary, fontWeight: '500' },
  tripCardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tripItemCount: { fontSize: 12, fontWeight: '700', color: JasTipColors.primary },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  imageWrapper: {
    width: '100%',
    height: 120,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemImage: { width: '100%', height: '100%' },
  placeholderImage: { alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: 10 },
  itemName: { fontSize: 13, fontWeight: '700', color: JasTipColors.text },
  tripName: { fontSize: 11, color: JasTipColors.textSecondary, marginTop: 2, marginBottom: 6 },
  categoryBadgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 6 },
  categoryChip: {
    backgroundColor: JasTipColors.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryChipText: { fontSize: 9, fontWeight: '700', color: '#5C4505' },
  priceText: { fontSize: 13, fontWeight: '800', color: JasTipColors.text },
  stockText: { fontSize: 11, color: JasTipColors.textSecondary, marginTop: 4 },
  centerContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60, paddingHorizontal: 20 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: JasTipColors.text, marginTop: 12 },
  emptySubtitle: { fontSize: 12, color: JasTipColors.textSecondary, textAlign: 'center', marginTop: 4 },
});
