import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { BottomNavBar } from '@/components/common/BottomNavBar';
import { CustomRequest, OrderSummaryResponse, Trip, JastipReview } from '@/types/jastip';
import { api } from '@/services/api';
import { Href, useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { ALL_FILTER_OPTION, DEFAULT_APPROVED_STOCK } from '@/constants/appConfig';
import {
  ORDER_STATUS,
  REQUEST_STATUS,
  SUMMARY_STATUS,
  TRIP_STATUS,
  UpdatableOrderItemStatus,
} from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

export default function DashboardJastiperScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'requests' | 'summary' | 'reviews'>('requests');
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [reviews, setReviews] = useState<JastipReview[]>([]);
  const [selectedTripFilter, setSelectedTripFilter] = useState<string>(ALL_FILTER_OPTION);
  const [summaryData, setSummaryData] = useState<OrderSummaryResponse>({
    total_barang: 0,
    summary_list: [],
    available_trips: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal Persetujuan Request
  const [selectedRequest, setSelectedRequest] = useState<CustomRequest | null>(null);
  const [approvedStock, setApprovedStock] = useState<number>(DEFAULT_APPROVED_STOCK);
  const [isProcessing, setIsProcessing] = useState(false);

  const loadDashboardData = useCallback(
    async (filterOverride?: string) => {
      try {
        const tripFilter = filterOverride !== undefined ? filterOverride : selectedTripFilter;
        const [requestList, summary, tripList, reviewList] = await Promise.all([
          api.getRequests(user?.id),
          api.getSummary(tripFilter, user?.id),
          api.getTrips(user?.id),
          api.getReviews(user?.id),
        ]);
        setRequests(requestList);
        setSummaryData(summary);
        setActiveTrip(tripList[0] || null);
        setReviews(reviewList);
      } finally {
        setIsLoading(false);
        setRefreshing(false);
      }
    },
    [selectedTripFilter, user?.id]
  );

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [loadDashboardData])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleTabChange = (tab: 'requests' | 'summary' | 'reviews') => {
    setActiveTab(tab);
    loadDashboardData();
  };

  const handleFilterTrip = (tripName: string) => {
    setSelectedTripFilter(tripName);
    loadDashboardData(tripName);
  };

  const handleUpdateItemStatus = async (itemName: string, nextStatus: UpdatableOrderItemStatus) => {
    if (Platform.OS === 'web') {
      const isConfirmed = window.confirm(
        `Perbarui Status Pesanan:\n\nApakah barang "${itemName}" sudah ${nextStatus}?\n\nStatus di aplikasi pembeli (Pesanan Saya) akan otomatis maju ke tahap ${nextStatus}.`
      );
      if (isConfirmed) {
        await api.updateItemStatus(itemName, nextStatus, user?.id);
        await loadDashboardData();
        window.alert(`Sukses!\n\nStatus "${itemName}" berhasil diperbarui menjadi ${nextStatus}.`);
      }
      return;
    }

    Alert.alert(
      'Perbarui Status Pesanan',
      `Apakah barang "${itemName}" sudah ${nextStatus}?\n\nStatus di aplikasi pembeli (Pesanan Saya) akan otomatis maju ke tahap ${nextStatus}.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: `Ya, Tandai ${nextStatus}`,
          onPress: async () => {
            await api.updateItemStatus(itemName, nextStatus, user?.id);
            await loadDashboardData();
            Alert.alert('Sukses', `Status "${itemName}" berhasil diperbarui menjadi ${nextStatus}.`);
          },
        },
      ]
    );
  };

  const handleOpenApproveModal = (requestItem: CustomRequest) => {
    setSelectedRequest(requestItem);
    setApprovedStock(DEFAULT_APPROVED_STOCK);
  };

  const handleConfirmApprove = async () => {
    if (!selectedRequest) return;
    setIsProcessing(true);
    try {
      await api.approveRequest(selectedRequest.id, approvedStock, selectedRequest.perkiraan_harga);
      const approvedItemName = selectedRequest.nama_barang;
      setSelectedRequest(null);
      await loadDashboardData();
      Alert.alert(
        'Request Disetujui!',
        `Barang "${approvedItemName}" dengan stok ${approvedStock} telah otomatis ditambahkan ke katalog trip!`
      );
    } catch (error: unknown) {
      Alert.alert('Gagal', getErrorMessage(error, 'Gagal menyetujui request.'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRejectRequest = async (requestId: number) => {
    if (Platform.OS === 'web') {
      const isConfirmed = window.confirm(
        'Tolak Request:\n\nApakah Anda yakin ingin menolak request titipan ini?'
      );
      if (isConfirmed) {
        await api.rejectRequest(requestId);
        await loadDashboardData();
      }
      return;
    }

    Alert.alert('Tolak Request', 'Apakah Anda yakin ingin menolak request titipan ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Tolak',
        style: 'destructive',
        onPress: async () => {
          await api.rejectRequest(requestId);
          await loadDashboardData();
        },
      },
    ]);
  };

  const pendingRequests = requests.filter(
    (requestItem) => requestItem.status === REQUEST_STATUS.MENUNGGU
  );

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, reviewItem) => sum + (reviewItem.rating || 5), 0) / reviews.length).toFixed(1)
      : '5.0';

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={JasTipColors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="Dashboard Jastiper" />

      {/* Segmented Tabs (3 Tabs) */}
      <View style={styles.tabsWrapper}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'requests' && styles.tabButtonActive]}
          onPress={() => handleTabChange('requests')}
        >
          <Text style={[styles.tabText, activeTab === 'requests' && styles.tabTextActive]}>
            Request
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'summary' && styles.tabButtonActive]}
          onPress={() => handleTabChange('summary')}
        >
          <Text style={[styles.tabText, activeTab === 'summary' && styles.tabTextActive]}>
            Summary
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'reviews' && styles.tabButtonActive]}
          onPress={() => handleTabChange('reviews')}
        >
          <Text style={[styles.tabText, activeTab === 'reviews' && styles.tabTextActive]}>
            Ulasan ({reviews.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {/* Banner Perjalanan Aktif Jastiper */}
        {activeTrip && (
          <View style={styles.tripBannerCard}>
            <View style={styles.tripBannerHeader}>
              <View style={styles.tripPlaneBadge}>
                <Ionicons name="airplane" size={16} color="#FFFFFF" />
              </View>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.tripBannerSubtitle}>Perjalanan Aktif</Text>
                <Text style={styles.tripBannerTitle}>{activeTrip.nama_trip}</Text>
              </View>
              <View style={styles.tripStatusBadge}>
                <Text style={styles.tripStatusText}>{activeTrip.status || TRIP_STATUS.AKTIF}</Text>
              </View>
            </View>

            <View style={styles.tripDetailsRow}>
              <View style={styles.tripDetailItem}>
                <Ionicons name="location-outline" size={14} color={JasTipColors.primary} />
                <Text style={styles.tripDetailText}>{activeTrip.lokasi_tujuan}</Text>
              </View>
              <View style={styles.tripDetailItem}>
                <Ionicons name="calendar-outline" size={14} color={JasTipColors.primary} />
                <Text style={styles.tripDetailText}>
                  {activeTrip.tgl_berangkat} - {activeTrip.tgl_kembali}
                </Text>
              </View>
            </View>

            <View style={styles.tripCardButtonsRow}>
              <TouchableOpacity
                style={styles.tripCardEditBtn}
                onPress={() =>
                  router.push({
                    pathname: '/edit-trip',
                    params: { tripId: String(activeTrip.id) },
                  } as Href)
                }
              >
                <Ionicons name="create-outline" size={15} color={JasTipColors.primary} style={{ marginRight: 4 }} />
                <Text style={styles.tripCardEditBtnText}>Edit Trip</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.tripCardNewBtn}
                onPress={() => router.push('/open-trip' as Href)}
              >
                <Ionicons name="add" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.tripCardNewBtnText}>Buka Trip Baru</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'requests' && (
          // TAB 1: REQUEST MASUK
          <View>
            {pendingRequests.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="chatbubbles-outline" size={48} color={JasTipColors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada request baru</Text>
                <Text style={styles.emptyDesc}>
                  Permintaan titipan barang dari penitip akan muncul di sini.
                </Text>
              </View>
            ) : (
              pendingRequests.map((requestItem) => (
                <View key={requestItem.id} style={styles.requestCard}>
                  <View style={styles.reqHeaderRow}>
                    <View style={styles.reqIconBox}>
                      <Ionicons name="gift-outline" size={20} color={JasTipColors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reqTitle}>{requestItem.nama_barang}</Text>
                      <Text style={styles.reqSub}>
                        Diminta {requestItem.pemohon_nama || 'Penitip'} · est. Rp{' '}
                        {Number(requestItem.perkiraan_harga).toLocaleString('id-ID')}
                      </Text>
                      {requestItem.catatan ? (
                        <Text style={styles.reqNote}>Catatan: {requestItem.catatan}</Text>
                      ) : null}
                    </View>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.reqActionRow}>
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={() => handleRejectRequest(requestItem.id)}
                    >
                      <Text style={styles.rejectBtnText}>Tolak</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.accBtn}
                      onPress={() => handleOpenApproveModal(requestItem)}
                    >
                      <Text style={styles.accBtnText}>ACC</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}

            {/* Bottom Trip Action Buttons */}
            <View style={styles.tripActionsArea}>
              <TouchableOpacity
                style={styles.openTripBtn}
                onPress={() => router.push('/open-trip' as Href)}
                activeOpacity={0.8}
              >
                <Ionicons name="airplane-outline" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.openTripBtnText}>Buka trip baru</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.editTripBtn}
                onPress={() =>
                  router.push({
                    pathname: '/edit-trip',
                    params: activeTrip ? { tripId: String(activeTrip.id) } : undefined,
                  } as Href)
                }
                activeOpacity={0.8}
              >
                <Text style={styles.editTripBtnText}>Edit trip dan barang</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {activeTab === 'summary' && (
          // TAB 2: SUMMARY PESANAN
          <View>
            {/* Trip Filter Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterChipScroll}
              contentContainerStyle={styles.filterChipContainer}
            >
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  selectedTripFilter === ALL_FILTER_OPTION && styles.filterChipActive,
                ]}
                onPress={() => handleFilterTrip(ALL_FILTER_OPTION)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedTripFilter === ALL_FILTER_OPTION && styles.filterChipTextActive,
                  ]}
                >
                  Semua Trip
                </Text>
              </TouchableOpacity>
              {activeTrip && (
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    selectedTripFilter === activeTrip.nama_trip && styles.filterChipActive,
                  ]}
                  onPress={() => handleFilterTrip(activeTrip.nama_trip)}
                >
                  <Ionicons
                    name="airplane"
                    size={12}
                    color={selectedTripFilter === activeTrip.nama_trip ? '#FFFFFF' : JasTipColors.primary}
                    style={{ marginRight: 4 }}
                  />
                  <Text
                    style={[
                      styles.filterChipText,
                      selectedTripFilter === activeTrip.nama_trip && styles.filterChipTextActive,
                    ]}
                  >
                    {activeTrip.nama_trip}
                  </Text>
                </TouchableOpacity>
              )}
              {summaryData.available_trips
                ?.filter((tripName) => tripName !== activeTrip?.nama_trip)
                .map((tripName, tripIndex) => (
                  <TouchableOpacity
                    key={tripIndex}
                    style={[
                      styles.filterChip,
                      selectedTripFilter === tripName && styles.filterChipActive,
                    ]}
                    onPress={() => handleFilterTrip(tripName)}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        selectedTripFilter === tripName && styles.filterChipTextActive,
                      ]}
                    >
                      {tripName}
                    </Text>
                  </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Yellow notice summary */}
            <View style={styles.summaryBanner}>
              <Ionicons name="bag-check-outline" size={20} color="#7A6014" style={{ marginRight: 8 }} />
              <Text style={styles.summaryBannerText}>
                {summaryData.total_barang} barang dipesan oleh para pembeli
                {selectedTripFilter !== ALL_FILTER_OPTION ? ` (${selectedTripFilter})` : ''}
              </Text>
            </View>

            {summaryData.summary_list.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="cube-outline" size={48} color={JasTipColors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada barang belanjaan</Text>
                <Text style={styles.emptyDesc}>
                  Pesanan aktif atau belanjaan baru akan terangkum di sini.
                </Text>
              </View>
            ) : (
              summaryData.summary_list.map((summaryItem, summaryIndex) => (
                <View key={summaryIndex} style={styles.summaryCard}>
                  <View style={styles.summaryIconBox}>
                    <Ionicons name="cube-outline" size={22} color={JasTipColors.primary} />
                  </View>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.summaryItemName}>{summaryItem.nama_barang}</Text>
                    <Text style={styles.summaryBuyers}>{summaryItem.pemesan}</Text>
                    <View style={styles.summaryMetaRow}>
                      {summaryItem.nama_trip && (
                        <View style={styles.summaryTripBadge}>
                          <Ionicons
                            name="airplane-outline"
                            size={11}
                            color={JasTipColors.primary}
                            style={{ marginRight: 3 }}
                          />
                          <Text style={styles.summaryTripBadgeText}>{summaryItem.nama_trip}</Text>
                        </View>
                      )}
                      {summaryItem.status && (
                        <View
                          style={[
                            styles.summaryStatusBadge,
                            summaryItem.status === SUMMARY_STATUS.PERLU_DIBELI
                              ? styles.statusBadgeOrange
                              : styles.statusBadgeGreen,
                          ]}
                        >
                          <Text
                            style={[
                              styles.summaryStatusText,
                              summaryItem.status === SUMMARY_STATUS.PERLU_DIBELI
                                ? styles.statusTextOrange
                                : styles.statusTextGreen,
                            ]}
                          >
                            {summaryItem.status}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <View style={styles.summaryRightCol}>
                    <Text style={styles.summaryQtyBadge}>{summaryItem.total_qty}x</Text>
                    {summaryItem.status === SUMMARY_STATUS.PERLU_DIBELI && (
                      <TouchableOpacity
                        style={styles.markPurchasedBtn}
                        onPress={() =>
                          handleUpdateItemStatus(summaryItem.nama_barang, ORDER_STATUS.DIBELI)
                        }
                        activeOpacity={0.8}
                      >
                        <Ionicons name="bag-check" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                        <Text style={styles.markPurchasedBtnText}>Tandai Dibeli</Text>
                      </TouchableOpacity>
                    )}
                    {summaryItem.status === ORDER_STATUS.DIBELI && (
                      <TouchableOpacity
                        style={styles.markArrivedBtn}
                        onPress={() =>
                          handleUpdateItemStatus(summaryItem.nama_barang, ORDER_STATUS.TIBA)
                        }
                        activeOpacity={0.8}
                      >
                        <Ionicons name="paper-plane" size={12} color="#137333" style={{ marginRight: 4 }} />
                        <Text style={styles.markArrivedBtnText}>Tandai Tiba</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'reviews' && (
          // TAB 3: ULASAN & RATING PEMBELI
          <View>
            {/* Reputasi Hero Card */}
            <View style={styles.ratingHeroCard}>
              <View style={styles.ratingHeroLeft}>
                <Text style={styles.ratingHeroScore}>{averageRating}</Text>
                <View style={styles.heroStarsRow}>
                  {[1, 2, 3, 4, 5].map((starIndex) => (
                    <Ionicons
                      key={starIndex}
                      name={starIndex <= Math.round(Number(averageRating)) ? 'star' : 'star-outline'}
                      size={18}
                      color="#F59E0B"
                      style={{ marginRight: 2 }}
                    />
                  ))}
                </View>
                <Text style={styles.ratingHeroSubtitle}>
                  dari {reviews.length} ulasan pembeli
                </Text>
              </View>
              <View style={styles.ratingHeroDivider} />
              <View style={styles.ratingHeroRight}>
                <View style={styles.heroPill}>
                  <Ionicons name="shield-checkmark" size={13} color="#0D4B68" style={{ marginRight: 4 }} />
                  <Text style={styles.heroPillText}>Super Jastiper</Text>
                </View>
                <Text style={styles.heroSatisfactionText}>100% Kepuasan</Text>
                <Text style={styles.heroNote}>Pesanan diantar aman & tepat waktu</Text>
              </View>
            </View>

            {/* List Header */}
            <View style={styles.reviewsListHeader}>
              <Ionicons name="chatbox-ellipses-outline" size={18} color={JasTipColors.primary} style={{ marginRight: 6 }} />
              <Text style={styles.reviewsListTitle}>Daftar Ulasan & Rating Pembeli</Text>
            </View>

            {reviews.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="star-outline" size={48} color={JasTipColors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada ulasan pembeli</Text>
                <Text style={styles.emptyDesc}>
                  Ulasan dan rating bintang 5 dari pembeli yang menerima barang titipan akan muncul di sini.
                </Text>
              </View>
            ) : (
              reviews.map((reviewItem) => (
                <View key={reviewItem.id || reviewItem.order_id} style={styles.reviewCard}>
                  {/* Header Row: Buyer Info + Date */}
                  <View style={styles.reviewCardHeader}>
                    <View style={styles.reviewerAvatar}>
                      <Text style={styles.reviewerAvatarText}>
                        {reviewItem.penitip_nama ? reviewItem.penitip_nama.charAt(0).toUpperCase() : 'P'}
                      </Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={styles.reviewerName}>{reviewItem.penitip_nama}</Text>
                        <View style={styles.penitipBadge}>
                          <Text style={styles.penitipBadgeText}>Pembeli</Text>
                        </View>
                      </View>
                      <Text style={styles.reviewDate}>{reviewItem.created_at}</Text>
                    </View>
                    <View style={styles.verifiedTag}>
                      <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
                      <Text style={styles.verifiedTagText}>{ORDER_STATUS.SELESAI}</Text>
                    </View>
                  </View>

                  {/* Rating Stars Row */}
                  <View style={styles.reviewStarsRow}>
                    {[1, 2, 3, 4, 5].map((starIndex) => (
                      <Ionicons
                        key={starIndex}
                        name={starIndex <= reviewItem.rating ? 'star' : 'star-outline'}
                        size={18}
                        color="#F59E0B"
                        style={{ marginRight: 3 }}
                      />
                    ))}
                    <Text style={styles.reviewScoreBadge}>{reviewItem.rating}.0 / 5.0</Text>
                  </View>

                  {/* Trip & Items Meta */}
                  <View style={styles.reviewMetaRow}>
                    <View style={styles.reviewMetaChip}>
                      <Ionicons name="airplane" size={12} color="#0E627C" style={{ marginRight: 4 }} />
                      <Text style={styles.reviewMetaChipText}>{reviewItem.nama_trip}</Text>
                    </View>
                    <View style={styles.reviewOrderChip}>
                      <Text style={styles.reviewOrderChipText}>{reviewItem.order_code}</Text>
                    </View>
                  </View>

                  <Text style={styles.reviewItemsText}>
                    📦 {reviewItem.items_summary}
                  </Text>

                  {/* Comment Quote Bubble */}
                  <View style={styles.quoteBox}>
                    <Ionicons
                      name="chatbubble-ellipses"
                      size={16}
                      color="#0D9488"
                      style={{ marginRight: 8, marginTop: 2 }}
                    />
                    <Text style={styles.quoteText}>&ldquo;{reviewItem.review_comment}&rdquo;</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* DIALOG POPUP STOK SAAT ACC */}
      <Modal
        visible={!!selectedRequest}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedRequest(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.dialogIconBox}>
              <Ionicons name="cube" size={28} color={JasTipColors.primary} />
            </View>

            <Text style={styles.dialogTitle}>Setujui request?</Text>
            <Text style={styles.dialogSubtitle}>
              {selectedRequest?.nama_barang} · diminta {selectedRequest?.pemohon_nama || 'Penitip'}
            </Text>
            <Text style={styles.dialogDesc}>
              Tentukan stok agar tayang otomatis di katalog trip
            </Text>

            {/* Counter Control */}
            <View style={styles.dialogCounterRow}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setApprovedStock(Math.max(1, approvedStock - 1))}
              >
                <Text style={styles.counterBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.counterNumber}>{approvedStock}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setApprovedStock(approvedStock + 1)}
              >
                <Text style={styles.counterBtnText}>+</Text>
              </TouchableOpacity>
            </View>

            {/* Dialog Actions */}
            <View style={styles.dialogActionsRow}>
              <TouchableOpacity
                style={styles.dialogCancelBtn}
                onPress={() => setSelectedRequest(null)}
              >
                <Text style={styles.dialogCancelText}>Batal</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dialogConfirmBtn}
                onPress={handleConfirmApprove}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color="#5C4505" />
                ) : (
                  <Text style={styles.dialogConfirmText}>ACC & tayangkan</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <BottomNavBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: JasTipColors.background,
  },
  tripBannerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D8E8F2',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  tripBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tripPlaneBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: JasTipColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripBannerSubtitle: {
    fontSize: 11,
    fontWeight: '700',
    color: JasTipColors.textMuted,
    textTransform: 'uppercase',
  },
  tripBannerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: JasTipColors.text,
    marginTop: 1,
  },
  tripStatusBadge: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tripStatusText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#137333',
  },
  tripDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F5F8',
    marginBottom: 12,
  },
  tripDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  tripDetailText: {
    fontSize: 12,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  tripCardButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tripCardEditBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C7DCE8',
    backgroundColor: '#F5FAFD',
  },
  tripCardEditBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: JasTipColors.primary,
  },
  tripCardNewBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    borderRadius: 10,
    backgroundColor: JasTipColors.primary,
  },
  tripCardNewBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tabsWrapper: {
    flexDirection: 'row',
    backgroundColor: '#EDF3F7',
    marginHorizontal: 16,
    marginTop: -10,
    marginBottom: 12,
    borderRadius: 14,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: JasTipColors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  reqHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  reqIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reqTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: JasTipColors.text,
  },
  reqSub: {
    fontSize: 12,
    color: JasTipColors.textSecondary,
    marginTop: 2,
  },
  reqNote: {
    fontSize: 11,
    color: JasTipColors.textMuted,
    marginTop: 4,
    fontStyle: 'italic',
  },
  reqActionRow: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
  },
  rejectBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    backgroundColor: '#FFFFFF',
  },
  rejectBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  accBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: JasTipColors.accent,
  },
  accBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5C4505',
  },
  tripActionsArea: {
    marginTop: 16,
    gap: 10,
  },
  openTripBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: JasTipColors.primary,
    height: 48,
    borderRadius: 14,
  },
  openTripBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  editTripBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: JasTipColors.primary,
    backgroundColor: '#FFFFFF',
  },
  editTripBtnText: {
    color: JasTipColors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  summaryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF8E7',
    borderWidth: 1,
    borderColor: '#F5E2A8',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  summaryBannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#7A6014',
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  summaryIconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EEF4F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  summaryItemName: {
    fontSize: 14,
    fontWeight: '700',
    color: JasTipColors.text,
  },
  summaryBuyers: {
    fontSize: 12,
    color: JasTipColors.textSecondary,
    marginTop: 2,
  },
  summaryQtyBadge: {
    fontSize: 16,
    fontWeight: '800',
    color: JasTipColors.primary,
    paddingHorizontal: 8,
  },
  filterChipScroll: {
    marginBottom: 12,
  },
  filterChipContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 2,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D8E8F2',
  },
  filterChipActive: {
    backgroundColor: JasTipColors.primary,
    borderColor: JasTipColors.primary,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    flexWrap: 'wrap',
    gap: 6,
  },
  summaryTripBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF4F8',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  summaryTripBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: JasTipColors.primary,
  },
  summaryStatusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgeOrange: {
    backgroundColor: '#FFF4E5',
  },
  statusBadgeGreen: {
    backgroundColor: '#E6F4EA',
  },
  summaryStatusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusTextOrange: {
    color: '#B06000',
  },
  statusTextGreen: {
    color: '#137333',
  },
  summaryRightCol: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 6,
  },
  markPurchasedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: JasTipColors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  markPurchasedBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  markArrivedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F4EA',
    borderWidth: 1,
    borderColor: '#CEEAD6',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  markArrivedBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#137333',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: JasTipColors.text,
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: 12,
    color: JasTipColors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialogCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  dialogIconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: JasTipColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: JasTipColors.text,
    marginBottom: 4,
  },
  dialogSubtitle: {
    fontSize: 13,
    color: JasTipColors.textSecondary,
    marginBottom: 4,
  },
  dialogDesc: {
    fontSize: 12,
    color: JasTipColors.textMuted,
    textAlign: 'center',
    marginBottom: 20,
  },
  dialogCounterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF3F7',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 24,
  },
  counterBtn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: {
    fontSize: 20,
    fontWeight: '700',
    color: JasTipColors.text,
  },
  counterNumber: {
    paddingHorizontal: 20,
    fontSize: 18,
    fontWeight: '800',
    color: JasTipColors.text,
  },
  dialogActionsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  dialogCancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  dialogConfirmBtn: {
    flex: 2,
    height: 44,
    borderRadius: 12,
    backgroundColor: JasTipColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogConfirmText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5C4505',
  },
  // --- REPUTASI & ULASAN STYLES (Fitur Tambahan) ---
  ratingHeroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D8E8F2',
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  ratingHeroLeft: {
    alignItems: 'center',
    paddingRight: 16,
  },
  ratingHeroScore: {
    fontSize: 34,
    fontWeight: '900',
    color: '#0E627C',
  },
  heroStarsRow: {
    flexDirection: 'row',
    marginTop: 4,
    marginBottom: 4,
  },
  ratingHeroSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: JasTipColors.textMuted,
  },
  ratingHeroDivider: {
    width: 1,
    height: '80%',
    backgroundColor: '#E2ECF2',
    marginRight: 16,
  },
  ratingHeroRight: {
    flex: 1,
    justifyContent: 'center',
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  heroPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0D4B68',
  },
  heroSatisfactionText: {
    fontSize: 14,
    fontWeight: '800',
    color: JasTipColors.text,
  },
  heroNote: {
    fontSize: 11,
    color: JasTipColors.textSecondary,
    marginTop: 2,
  },
  reviewsListHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewsListTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: JasTipColors.text,
  },
  reviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2ECF2',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  reviewCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewerAvatarText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0284C7',
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '700',
    color: JasTipColors.text,
  },
  penitipBadge: {
    backgroundColor: '#EDF4F8',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  penitipBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: JasTipColors.primary,
  },
  reviewDate: {
    fontSize: 11,
    color: JasTipColors.textMuted,
    marginTop: 2,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  verifiedTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#15803D',
  },
  reviewStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewScoreBadge: {
    fontSize: 13,
    fontWeight: '800',
    color: '#B45309',
    marginLeft: 6,
  },
  reviewMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  reviewMetaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  reviewMetaChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#334155',
  },
  reviewOrderChip: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  reviewOrderChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
  },
  reviewItemsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 10,
  },
  quoteBox: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderLeftWidth: 3,
    borderLeftColor: '#0D9488',
    padding: 10,
    borderRadius: 8,
  },
  quoteText: {
    flex: 1,
    fontSize: 13,
    fontStyle: 'italic',
    color: '#334155',
    lineHeight: 18,
  },
});
