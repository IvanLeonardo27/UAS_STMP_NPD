import React, { useState, useCallback, useRef, useEffect } from 'react';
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
  TextInput,
  Image,
} from 'react-native';
import { Href, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import {
  CustomRequest,
  JastipReview,
  Order,
  OrderSummaryResponse,
  Trip,
} from '@/types/jastip';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import {
  DEFAULT_APPROVED_STOCK,
  DEFAULT_MAP_COORDINATES,
  LIVE_TRIP_SUGGESTED_LOCATIONS,
  UPLOAD_FOLDERS,
} from '@/constants/appConfig';
import {
  ORDER_STATUS,
  REQUEST_STATUS,
  TRIP_STATUS,
} from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

interface WebVideoElementLike {
  srcObject: MediaStream | null;
  videoWidth: number;
  videoHeight: number;
  play: () => Promise<void>;
}

export default function JastiperTripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const numericTripId = Number(id);

  const [activeTab, setActiveTab] = useState<'items' | 'requests' | 'summary' | 'reviews'>('items');
  const [trip, setTrip] = useState<Trip | null>(null);
  const [requests, setRequests] = useState<CustomRequest[]>([]);
  const [summaryData, setSummaryData] = useState<OrderSummaryResponse>({
    total_barang: 0,
    summary_list: [],
    orders_list: [],
    available_trips: [],
  });
  const [reviews, setReviews] = useState<JastipReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Modal ACC Request
  const [selectedRequest, setSelectedRequest] = useState<CustomRequest | null>(null);
  const [approvedStock, setApprovedStock] = useState<number>(DEFAULT_APPROVED_STOCK);
  const [isProcessingRequest, setIsProcessingRequest] = useState(false);

  // Modal GPS Check-in + Selfie
  const [checkinModalVisible, setCheckinModalVisible] = useState(false);
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState<number>(DEFAULT_MAP_COORDINATES.latitude);
  const [longitude, setLongitude] = useState<number>(DEFAULT_MAP_COORDINATES.longitude);
  const [gpsAccuracy, setGpsAccuracy] = useState<string>(DEFAULT_MAP_COORDINATES.accuracyLabel);
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [selfieBase64, setSelfieBase64] = useState<string | null>(null);
  const [isFetchingGps, setIsFetchingGps] = useState(false);
  const [isSubmittingCheckin, setIsSubmittingCheckin] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const videoRef = useRef<WebVideoElementLike | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopWebCamera = () => {
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach((track) => track.stop());
      } catch {
        // Ignore cleanup errors
      }
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => stopWebCamera();
  }, []);

  const loadTripDetailData = useCallback(async () => {
    if (!numericTripId) return;
    try {
      const [tripDetail, tripRequests, tripSummary] = await Promise.all([
        api.getTripDetail(numericTripId),
        api.getRequestsByTrip(numericTripId),
        api.getSummaryByTrip(numericTripId),
      ]);
      setTrip(tripDetail);
      setRequests(tripRequests);
      setSummaryData(tripSummary);

      const tripReviews = await api.getReviewsByTrip(numericTripId, tripDetail?.nama_trip);
      setReviews(tripReviews);
    } catch (error: unknown) {
      console.warn('Gagal memuat detail trip jastiper:', getErrorMessage(error, 'Load error'));
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [numericTripId]);

  useFocusEffect(
    useCallback(() => {
      loadTripDetailData();
    }, [loadTripDetailData])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadTripDetailData();
  };

  const handleTransitionStatus = (
    nextStatus: typeof TRIP_STATUS.LIVE | typeof TRIP_STATUS.SELESAI
  ) => {
    if (!trip) return;
    const title = nextStatus === TRIP_STATUS.LIVE ? 'Mulai Live Trip?' : 'Selesaikan Trip?';
    const warningMessage =
      nextStatus === TRIP_STATUS.LIVE
        ? `Trip "${trip.nama_trip}" akan berubah menjadi Live.\n\nPerubahan ini tidak dapat dibatalkan: barang dari trip ini tidak lagi muncul di Beranda Penitip, dan fitur GPS Check-in akan aktif.`
        : `Trip "${trip.nama_trip}" akan ditandai Selesai.\n\nPerubahan ini tidak dapat dibatalkan dan GPS Check-in akan dinonaktifkan.`;

    const executeUpdate = async () => {
      setIsUpdatingStatus(true);
      try {
        await api.updateTripStatus(trip.id, nextStatus);
        await loadTripDetailData();
      } catch (error: unknown) {
        const message = getErrorMessage(error, 'Gagal mengubah status trip.');
        if (Platform.OS === 'web') window.alert(message);
        else Alert.alert('Gagal', message);
      } finally {
        setIsUpdatingStatus(false);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n\n${warningMessage}`)) {
        executeUpdate();
      }
      return;
    }

    Alert.alert(title, warningMessage, [
      { text: 'Batal', style: 'cancel' },
      { text: nextStatus === TRIP_STATUS.LIVE ? 'Ya, Mulai Live' : 'Ya, Selesai', onPress: executeUpdate },
    ]);
  };

  // --- REQUEST HANDLERS ---
  const handleConfirmApprove = async () => {
    if (!selectedRequest) return;
    setIsProcessingRequest(true);
    try {
      await api.approveRequest(selectedRequest.id, approvedStock, selectedRequest.perkiraan_harga);
      const itemName = selectedRequest.nama_barang;
      setSelectedRequest(null);
      await loadTripDetailData();
      const message = `Request "${itemName}" disetujui dengan stok ${approvedStock} dan ditambahkan ke katalog trip.`;
      if (Platform.OS === 'web') window.alert(message);
      else Alert.alert('Berhasil', message);
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Gagal menyetujui request.');
      if (Platform.OS === 'web') window.alert(message);
      else Alert.alert('Gagal', message);
    } finally {
      setIsProcessingRequest(false);
    }
  };

  const handleRejectRequest = (requestId: number) => {
    const executeReject = async () => {
      await api.rejectRequest(requestId);
      await loadTripDetailData();
    };
    if (Platform.OS === 'web') {
      if (window.confirm('Apakah Anda yakin ingin menolak request titipan ini?')) {
        executeReject();
      }
      return;
    }
    Alert.alert('Tolak Request', 'Apakah Anda yakin ingin menolak request titipan ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Tolak', style: 'destructive', onPress: executeReject },
    ]);
  };

  // --- SUMMARY ORDER STATUS HANDLER ---
  const handleShipOrder = (order: Order) => {
    const executeShip = async () => {
      try {
        await api.updateOrderStatus(order.id, ORDER_STATUS.DIKIRIM);
        await loadTripDetailData();
      } catch (error: unknown) {
        const msg = getErrorMessage(error, 'Gagal mengubah status pesanan.');
        if (Platform.OS === 'web') window.alert(msg);
        else Alert.alert('Gagal', msg);
      }
    };
    const confirmMsg = `Tandai pesanan ${order.order_code} milik ${order.penitip_nama ?? 'Penitip'} sebagai Dikirim?`;
    if (Platform.OS === 'web') {
      if (window.confirm(confirmMsg)) {
        executeShip();
      }
      return;
    }
    Alert.alert('Kirim Pesanan', confirmMsg, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Ya, Kirim', onPress: executeShip },
    ]);
  };

  // --- GPS CHECK-IN + SELFIE HANDLERS ---
  const startWebCamera = async () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.mediaDevices) {
      setIsCameraLoading(true);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        });
        streamRef.current = stream;
        setIsCameraActive(true);
        setTimeout(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        }, 150);
      } catch {
        setIsCameraActive(false);
      } finally {
        setIsCameraLoading(false);
      }
    } else {
      takeNativeCamera();
    }
  };

  const captureWebcamPhoto = () => {
    if (!videoRef.current) return;
    const videoEl = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = videoEl.videoWidth || 640;
    canvas.height = videoEl.videoHeight || 640;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoEl as unknown as CanvasImageSource, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setSelfieUri(dataUrl);
      setSelfieBase64(dataUrl);
      stopWebCamera();
    }
  };

  const takeNativeCamera = async () => {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin kamera depan untuk selfie check-in.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      cameraType: ImagePicker.CameraType.front,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
      base64: true,
    });
    if (!result.canceled && result.assets.length > 0) {
      setSelfieUri(result.assets[0].uri);
      setSelfieBase64(result.assets[0].base64 ?? null);
    }
  };

  const pickGalleryFallback = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
      base64: true,
    });
    if (!result.canceled && result.assets.length > 0) {
      setSelfieUri(result.assets[0].uri);
      setSelfieBase64(result.assets[0].base64 ?? null);
      stopWebCamera();
    }
  };

  const handleOpenCheckinModal = async () => {
    if (!trip || trip.status !== TRIP_STATUS.LIVE) return;
    if (!locationName && trip.lokasi_tujuan) {
      setLocationName(trip.lokasi_tujuan);
    }
    setCheckinModalVisible(true);
    setIsFetchingGps(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLatitude(currentLocation.coords.latitude);
        setLongitude(currentLocation.coords.longitude);
        setGpsAccuracy(`${Math.round(currentLocation.coords.accuracy || 10)} m`);
      }
    } catch {
      // Gunakan koordinat fallback jika izin GPS gagal
    } finally {
      setIsFetchingGps(false);
    }
    startWebCamera();
  };

  const handleSubmitCheckin = async () => {
    if (!user || !trip) return;
    if (!locationName.trim()) {
      const msg = 'Nama lokasi toko wajib diisi.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Perhatian', msg);
      return;
    }
    if (!selfieUri) {
      const msg = 'Foto selfie wajib diambil saat check-in lokasi.';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Foto Selfie Wajib', msg);
      return;
    }

    setIsSubmittingCheckin(true);
    try {
      let uploadedSelfieUrl = selfieUri;
      if (selfieBase64) {
        uploadedSelfieUrl = await api.uploadBase64Image(UPLOAD_FOLDERS.CHECKINS, selfieBase64);
      } else if (uploadedSelfieUrl.startsWith('blob:') || uploadedSelfieUrl.startsWith('file:')) {
        throw new Error('Data foto selfie tidak lengkap untuk diupload ke server. Silakan ambil foto ulang.');
      }

      await api.createCheckin({
        trip_id: trip.id,
        jastiper_id: user.id,
        nama_lokasi: locationName.trim(),
        latitude,
        longitude,
        foto_selfie_url: uploadedSelfieUrl,
        nama_trip: trip.nama_trip,
        jastiper_nama: user.nama,
      });

      stopWebCamera();
      setCheckinModalVisible(false);
      setSelfieUri(null);
      setSelfieBase64(null);
      const msg = 'Check-in GPS dan selfie berhasil dikirim!';
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Berhasil', msg);
    } catch (error: unknown) {
      const msg = getErrorMessage(error, 'Gagal mengirim check-in.');
      if (Platform.OS === 'web') window.alert(msg);
      else Alert.alert('Gagal', msg);
    } finally {
      setIsSubmittingCheckin(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <HeaderBar title="Detail Trip Jastiper" showBack />
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={JasTipColors.primary} />
        </View>
      </View>
    );
  }

  if (!trip) {
    return (
      <View style={styles.container}>
        <HeaderBar title="Detail Trip Jastiper" showBack />
        <View style={styles.centerBox}>
          <Text style={styles.emptyTitle}>Trip tidak ditemukan</Text>
        </View>
      </View>
    );
  }

  const tripItems = trip.items ?? [];
  const pendingRequests = requests.filter((req) => req.status === REQUEST_STATUS.MENUNGGU);
  const isLive = trip.status === TRIP_STATUS.LIVE;
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, rev) => sum + rev.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  return (
    <View style={styles.container}>
      <HeaderBar title="Kelola Trip" subtitle={trip.nama_trip} showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {/* Kartu Info & Kontrol Trip */}
        <View style={styles.tripCard}>
          <View style={styles.tripHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.tripTitle}>{trip.nama_trip}</Text>
              <Text style={styles.tripSub}>
                {trip.lokasi_tujuan} · {trip.tgl_berangkat} - {trip.tgl_kembali}
              </Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>{trip.status}</Text>
            </View>
          </View>

          {/* Aksi Utama: Edit Trip & Ubah Status Satu Arah */}
          <View style={styles.tripButtonsRow}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() =>
                router.push({
                  pathname: '/edit-trip',
                  params: { tripId: String(trip.id) },
                } as Href)
              }
            >
              <Ionicons name="create-outline" size={16} color={JasTipColors.primary} style={{ marginRight: 5 }} />
              <Text style={styles.editBtnText}>Edit Trip</Text>
            </TouchableOpacity>

            {trip.status === TRIP_STATUS.AKTIF && (
              <TouchableOpacity
                style={styles.goLiveBtn}
                onPress={() => handleTransitionStatus(TRIP_STATUS.LIVE)}
                disabled={isUpdatingStatus}
              >
                <Ionicons name="radio" size={15} color="#FFFFFF" style={{ marginRight: 5 }} />
                <Text style={styles.goLiveBtnText}>Mulai Live</Text>
              </TouchableOpacity>
            )}

            {trip.status === TRIP_STATUS.LIVE && (
              <TouchableOpacity
                style={styles.finishBtn}
                onPress={() => handleTransitionStatus(TRIP_STATUS.SELESAI)}
                disabled={isUpdatingStatus}
              >
                <Ionicons name="checkmark-done" size={15} color="#FFFFFF" style={{ marginRight: 5 }} />
                <Text style={styles.finishBtnText}>Selesai</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Kontrol GPS Check-in (Hanya aktif saat status Live) */}
          <View style={styles.gpsActionRow}>
            <TouchableOpacity
              style={[styles.checkinBtn, !isLive && styles.checkinBtnDisabled]}
              onPress={handleOpenCheckinModal}
              disabled={!isLive}
              activeOpacity={0.8}
            >
              <Ionicons
                name="location"
                size={16}
                color={isLive ? '#FFFFFF' : '#7B8D98'}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.checkinBtnText, !isLive && { color: '#7B8D98' }]}>
                {isLive ? 'Check-in Lokasi Saat Ini' : 'Check-in aktif saat status Live'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.mapLinkBtn}
              onPress={() =>
                router.push({
                  pathname: '/live-trip-map',
                  params: {
                    tripId: String(trip.id),
                    namaTrip: trip.nama_trip,
                    jastiperNama: user?.nama ?? 'Jastiper',
                  },
                } as Href)
              }
            >
              <Ionicons name="map-outline" size={18} color={JasTipColors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* 4 Tabs khusus Trip Ini */}
        <View style={styles.tabsRow}>
          {[
            { key: 'items', label: `Barang (${tripItems.length})` },
            { key: 'requests', label: `Request (${pendingRequests.length})` },
            { key: 'summary', label: `Summary (${summaryData.total_barang})` },
            { key: 'reviews', label: `Ulasan (${reviews.length})` },
          ].map((tabItem) => {
            const isActive = activeTab === tabItem.key;
            return (
              <TouchableOpacity
                key={tabItem.key}
                style={[styles.tabBtn, isActive && styles.tabBtnActive]}
                onPress={() => setActiveTab(tabItem.key as typeof activeTab)}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tabItem.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* TAB 1: KELOLA BARANG TRIP */}
        {activeTab === 'items' && (
          <View>
            <TouchableOpacity
              style={styles.addItemBtn}
              onPress={() =>
                router.push({
                  pathname: '/item-form',
                  params: {
                    tripId: String(trip.id),
                    namaTrip: trip.nama_trip,
                    from: 'jastiper-trip',
                  },
                } as Href)
              }
              activeOpacity={0.85}
            >
              <Ionicons name="add" size={18} color={JasTipColors.primary} style={{ marginRight: 6 }} />
              <Text style={styles.addItemBtnText}>Tambah Barang ke Trip Ini</Text>
            </TouchableOpacity>

            {tripItems.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="cube-outline" size={40} color={JasTipColors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada barang di trip ini</Text>
              </View>
            ) : (
              tripItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.itemCard}
                  onPress={() =>
                    router.push({
                      pathname: '/item-form',
                      params: {
                        itemId: String(item.id),
                        tripId: String(trip.id),
                        namaTrip: trip.nama_trip,
                        namaBarang: item.nama_barang,
                        harga: String(item.harga),
                        stok: String(item.stok),
                        deskripsi: item.deskripsi,
                        fotoUrl: item.foto_url,
                        categories: JSON.stringify(item.category_list ?? []),
                        from: 'jastiper-trip',
                      },
                    } as Href)
                  }
                >
                  {item.foto_url ? (
                    <Image source={{ uri: item.foto_url }} style={styles.itemThumb} />
                  ) : (
                    <View style={styles.itemThumbPlaceholder}>
                      <Ionicons name="cube-outline" size={22} color={JasTipColors.textMuted} />
                    </View>
                  )}
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.itemTitle}>{item.nama_barang}</Text>
                    <Text style={styles.itemSub}>
                      Rp {Number(item.harga).toLocaleString('id-ID')} · Stok {item.stok}
                    </Text>
                  </View>
                  <Ionicons name="create-outline" size={18} color={JasTipColors.primary} />
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {/* TAB 2: REQUEST MASUK KHUSUS TRIP INI */}
        {activeTab === 'requests' && (
          <View>
            {pendingRequests.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="chatbubbles-outline" size={40} color={JasTipColors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada request baru di trip ini</Text>
              </View>
            ) : (
              pendingRequests.map((req) => (
                <View key={req.id} style={styles.requestCard}>
                  <Text style={styles.itemTitle}>{req.nama_barang}</Text>
                  <Text style={styles.itemSub}>
                    Diminta {req.pemohon_nama || 'Penitip'} · est. Rp{' '}
                    {Number(req.perkiraan_harga).toLocaleString('id-ID')}
                  </Text>
                  {req.catatan ? <Text style={styles.reqNote}>Catatan: {req.catatan}</Text> : null}

                  <View style={styles.reqActions}>
                    <TouchableOpacity
                      style={styles.rejectBtn}
                      onPress={() => handleRejectRequest(req.id)}
                    >
                      <Text style={styles.rejectBtnText}>Tolak</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.accBtn}
                      onPress={() => {
                        setSelectedRequest(req);
                        setApprovedStock(DEFAULT_APPROVED_STOCK);
                      }}
                    >
                      <Text style={styles.accBtnText}>ACC</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* TAB 3: SUMMARY PESANAN KHUSUS TRIP INI */}
        {activeTab === 'summary' && (
          <View>
            <View style={styles.summaryBanner}>
              <Ionicons name="bag-check-outline" size={18} color="#7A6014" style={{ marginRight: 8 }} />
              <Text style={styles.summaryBannerText}>
                Total {summaryData.total_barang} barang dipesan khusus untuk trip ini
              </Text>
            </View>

            <Text style={styles.sectionLabel}>Jumlah per Item yang Dibeli</Text>
            {summaryData.summary_list.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="cube-outline" size={36} color={JasTipColors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada item yang dipesan di trip ini</Text>
              </View>
            ) : (
              summaryData.summary_list.map((summaryItem, idx) => (
                <View key={idx} style={styles.summaryCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{summaryItem.nama_barang}</Text>
                    <Text style={styles.itemSub}>Pemesan: {summaryItem.pemesan}</Text>
                  </View>
                  <Text style={styles.qtyBadge}>{summaryItem.total_qty}x</Text>
                </View>
              ))
            )}

            <Text style={[styles.sectionLabel, { marginTop: 18 }]}>Daftar per Order</Text>
            {!summaryData.orders_list || summaryData.orders_list.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="receipt-outline" size={40} color={JasTipColors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada order di trip ini</Text>
              </View>
            ) : (
              summaryData.orders_list.map((order) => {
                const totalItemQty = (order.details ?? []).reduce((sum, d) => sum + d.qty, 0);
                const canShip =
                  order.status === ORDER_STATUS.DIPESAN || order.status === ORDER_STATUS.DIBELI;

                return (
                  <View key={order.id} style={styles.orderCard}>
                    <View style={styles.orderHeader}>
                      <View>
                        <Text style={styles.orderCodeText}>{order.order_code}</Text>
                        <Text style={styles.itemSub}>
                          Pembeli: {order.penitip_nama ?? 'Penitip'} · {totalItemQty} item
                        </Text>
                      </View>
                      <View style={styles.orderStatusPill}>
                        <Text style={styles.orderStatusText}>{order.status}</Text>
                      </View>
                    </View>

                    <View style={styles.orderDetailsList}>
                      {(order.details ?? []).map((detail) => (
                        <View key={detail.id} style={styles.orderDetailRow}>
                          <Text style={styles.orderDetailName}>
                            {detail.qty}x {detail.nama_barang}
                          </Text>
                          <Text style={styles.orderDetailMeta}>
                            Rp {Number(detail.subtotal).toLocaleString('id-ID')}
                          </Text>
                        </View>
                      ))}
                    </View>

                    <View style={styles.orderFooter}>
                      <Text style={styles.orderTotalText}>
                        Total: Rp {Number(order.total_harga).toLocaleString('id-ID')}
                      </Text>
                      {canShip && (
                        <TouchableOpacity
                          style={styles.shipOrderBtn}
                          onPress={() => handleShipOrder(order)}
                        >
                          <Ionicons name="paper-plane-outline" size={14} color="#FFFFFF" style={{ marginRight: 6 }} />
                          <Text style={styles.shipOrderBtnText}>Kirim Pesanan</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </View>
        )}

        {/* TAB 4: ULASAN KHUSUS TRIP INI */}
        {activeTab === 'reviews' && (
          <View>
            <View style={styles.ratingHero}>
              <Text style={styles.ratingScore}>{averageRating} / 5.0</Text>
              <Text style={styles.itemSub}>Dari {reviews.length} ulasan pada trip ini</Text>
            </View>

            {reviews.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="star-outline" size={40} color={JasTipColors.textMuted} />
                <Text style={styles.emptyTitle}>Belum ada ulasan untuk trip ini</Text>
              </View>
            ) : (
              reviews.map((rev) => (
                <View key={rev.id} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <Text style={styles.itemTitle}>{rev.penitip_nama}</Text>
                    <Text style={styles.reviewStars}>⭐ {rev.rating}.0</Text>
                  </View>
                  <Text style={styles.itemSub}>{rev.items_summary}</Text>
                  <Text style={styles.reviewComment}>&ldquo;{rev.review_comment}&rdquo;</Text>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      {/* MODAL ACC REQUEST */}
      <Modal
        visible={!!selectedRequest}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedRequest(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Setujui request?</Text>
            <Text style={styles.dialogSub}>
              {selectedRequest?.nama_barang} · tetapkan stok agar tayang di katalog
            </Text>
            <View style={styles.counterRow}>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setApprovedStock(Math.max(1, approvedStock - 1))}
              >
                <Text style={styles.counterBtnText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.counterNum}>{approvedStock}</Text>
              <TouchableOpacity
                style={styles.counterBtn}
                onPress={() => setApprovedStock(approvedStock + 1)}
              >
                <Text style={styles.counterBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.dialogCancelBtn}
                onPress={() => setSelectedRequest(null)}
              >
                <Text style={styles.dialogCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dialogConfirmBtn}
                onPress={handleConfirmApprove}
                disabled={isProcessingRequest}
              >
                {isProcessingRequest ? (
                  <ActivityIndicator color="#5C4505" />
                ) : (
                  <Text style={styles.dialogConfirmText}>ACC &amp; Tayangkan</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL CHECK-IN GPS + SELFIE */}
      <Modal
        visible={checkinModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          stopWebCamera();
          setCheckinModalVisible(false);
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.checkinModalBox}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.dialogTitle}>Check-in Lokasi Saat Ini</Text>
              <TouchableOpacity
                onPress={() => {
                  stopWebCamera();
                  setCheckinModalVisible(false);
                }}
              >
                <Ionicons name="close" size={22} color={JasTipColors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.selfieBox}>
              {selfieUri ? (
                <Image source={{ uri: selfieUri }} style={styles.selfiePreview} resizeMode="cover" />
              ) : isCameraActive && Platform.OS === 'web' ? (
                <View style={{ width: '100%', height: '100%' }}>
                  {React.createElement('video', {
                    ref: videoRef,
                    autoPlay: true,
                    playsInline: true,
                    muted: true,
                    style: { width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' },
                  })}
                  <TouchableOpacity style={styles.snapBtn} onPress={captureWebcamPhoto}>
                    <Ionicons name="camera" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={{ color: '#FFFFFF', fontWeight: '700' }}>Jepret Selfie</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.selfieEmpty}>
                  {isCameraLoading ? (
                    <ActivityIndicator color={JasTipColors.primary} />
                  ) : (
                    <>
                      <Ionicons name="camera-reverse-outline" size={34} color={JasTipColors.primary} />
                      <View style={styles.selfieBtnRow}>
                        <TouchableOpacity style={styles.camBtn} onPress={startWebCamera}>
                          <Text style={styles.camBtnText}>Kamera</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.camBtn} onPress={pickGalleryFallback}>
                          <Text style={styles.camBtnText}>Galeri</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  )}
                </View>
              )}
            </View>

            <Text style={styles.fieldLabel}>Nama Toko / Lokasi</Text>
            <TextInput
              style={styles.inputField}
              value={locationName}
              onChangeText={setLocationName}
              placeholder="mis. Don Quijote Shibuya"
            />
            <View style={styles.chipsRow}>
              {LIVE_TRIP_SUGGESTED_LOCATIONS.map((loc) => (
                <TouchableOpacity
                  key={loc}
                  style={styles.suggestChip}
                  onPress={() => setLocationName(loc)}
                >
                  <Text style={styles.suggestChipText}>+ {loc}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.gpsText}>
              {isFetchingGps
                ? 'Mengambil koordinat GPS...'
                : `GPS: ${latitude.toFixed(4)}, ${longitude.toFixed(4)} · akurasi ${gpsAccuracy}`}
            </Text>

            <View style={styles.dialogActions}>
              <TouchableOpacity
                style={styles.dialogCancelBtn}
                onPress={() => {
                  setSelfieUri(null);
                  setSelfieBase64(null);
                  startWebCamera();
                }}
              >
                <Text style={styles.dialogCancelText}>Ulangi Foto</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.dialogConfirmBtn}
                onPress={handleSubmitCheckin}
                disabled={isSubmittingCheckin}
              >
                {isSubmittingCheckin ? (
                  <ActivityIndicator color="#5C4505" />
                ) : (
                  <Text style={styles.dialogConfirmText}>Kirim Check-in</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: JasTipColors.background },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { padding: 16, paddingBottom: 36 },
  tripCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DCE8F0',
    marginBottom: 14,
  },
  tripHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  tripTitle: { fontSize: 16, fontWeight: '800', color: JasTipColors.text },
  tripSub: { fontSize: 12, color: JasTipColors.textSecondary, marginTop: 2 },
  statusBadge: { backgroundColor: '#EDF4F8', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusBadgeText: { fontSize: 11, fontWeight: '800', color: JasTipColors.primary },
  tripButtonsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  editBtn: {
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
  editBtnText: { fontSize: 13, fontWeight: '700', color: JasTipColors.primary },
  goLiveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    borderRadius: 10,
    backgroundColor: '#DC2626',
  },
  goLiveBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  finishBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    borderRadius: 10,
    backgroundColor: '#15803D',
  },
  finishBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  gpsActionRow: { flexDirection: 'row', gap: 8 },
  checkinBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    borderRadius: 10,
    backgroundColor: JasTipColors.primary,
  },
  checkinBtnDisabled: { backgroundColor: '#E5ECF0' },
  checkinBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  mapLinkBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C7DCE8',
    backgroundColor: '#F5FAFD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  tabBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#E3EDF3',
  },
  tabBtnActive: { backgroundColor: JasTipColors.primary },
  tabText: { fontSize: 11.5, fontWeight: '600', color: JasTipColors.textSecondary },
  tabTextActive: { color: '#FFFFFF', fontWeight: '700' },
  addItemBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: JasTipColors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 11,
    marginBottom: 12,
  },
  addItemBtnText: { fontSize: 13, fontWeight: '700', color: JasTipColors.primary },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  itemThumb: { width: 52, height: 52, borderRadius: 10, backgroundColor: '#EDF4F8' },
  itemThumbPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: { fontSize: 14, fontWeight: '700', color: JasTipColors.text },
  itemSub: { fontSize: 12, color: JasTipColors.textSecondary, marginTop: 2 },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  reqNote: { fontSize: 12, color: JasTipColors.textMuted, marginTop: 4 },
  reqActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  rejectBtn: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#F5B5B6',
    backgroundColor: '#FFF5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectBtnText: { fontSize: 12, fontWeight: '700', color: '#D9383A' },
  accBtn: {
    flex: 1,
    height: 36,
    borderRadius: 9,
    backgroundColor: JasTipColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accBtnText: { fontSize: 12, fontWeight: '700', color: '#5C4505' },
  summaryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF8E7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  summaryBannerText: { fontSize: 12, fontWeight: '700', color: '#7A6014' },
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
  summaryStatus: { fontSize: 11, fontWeight: '700', color: JasTipColors.primary, marginTop: 4 },
  qtyBadge: {
    backgroundColor: '#EDF4F8',
    color: JasTipColors.primary,
    fontWeight: '800',
    fontSize: 13,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusBtnPrimary: {
    backgroundColor: JasTipColors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusBtnPrimaryText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  statusBtnGreen: {
    backgroundColor: '#E6F4EA',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusBtnGreenText: { fontSize: 11, fontWeight: '700', color: '#137333' },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: JasTipColors.text,
    marginBottom: 8,
  },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  orderCodeText: { fontSize: 14, fontWeight: '800', color: JasTipColors.text },
  orderStatusPill: {
    backgroundColor: '#EDF4F8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  orderStatusText: { fontSize: 11, fontWeight: '700', color: JasTipColors.primary },
  orderDetailsList: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F5F9',
    paddingVertical: 8,
    marginBottom: 10,
    gap: 4,
  },
  orderDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderDetailName: { fontSize: 12, fontWeight: '600', color: JasTipColors.text, flex: 1 },
  orderDetailMeta: { fontSize: 12, color: JasTipColors.textSecondary, fontWeight: '600' },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderTotalText: { fontSize: 13, fontWeight: '800', color: JasTipColors.text },
  shipOrderBtn: {
    backgroundColor: JasTipColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  shipOrderBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  ratingHero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  ratingScore: { fontSize: 20, fontWeight: '800', color: '#D97706' },
  reviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  reviewStars: { fontSize: 12, fontWeight: '700', color: '#D97706' },
  reviewComment: { fontSize: 12, color: JasTipColors.text, fontStyle: 'italic', marginTop: 6 },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  emptyTitle: { fontSize: 13, fontWeight: '700', color: JasTipColors.textSecondary, marginTop: 8 },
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
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
  },
  dialogTitle: { fontSize: 16, fontWeight: '800', color: JasTipColors.text },
  dialogSub: { fontSize: 12, color: JasTipColors.textSecondary, textAlign: 'center', marginTop: 4 },
  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 18, marginVertical: 18 },
  counterBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnText: { fontSize: 18, fontWeight: '700', color: JasTipColors.primary },
  counterNum: { fontSize: 20, fontWeight: '800', color: JasTipColors.text },
  dialogActions: { flexDirection: 'row', gap: 10, width: '100%' },
  dialogCancelBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancelText: { fontSize: 13, fontWeight: '600', color: JasTipColors.textSecondary },
  dialogConfirmBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: JasTipColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogConfirmText: { fontSize: 13, fontWeight: '700', color: '#5C4505' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  checkinModalBox: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  selfieBox: {
    width: '100%',
    height: 170,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#EDF4F8',
    marginBottom: 12,
  },
  selfiePreview: { width: '100%', height: '100%' },
  snapBtn: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: JasTipColors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  selfieEmpty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  selfieBtnRow: { flexDirection: 'row', gap: 10 },
  camBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C7DCE8',
  },
  camBtnText: { fontSize: 12, fontWeight: '700', color: JasTipColors.primary },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: JasTipColors.text, marginBottom: 4 },
  inputField: {
    height: 42,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 13,
    marginBottom: 8,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  suggestChip: { backgroundColor: '#EDF4F8', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7 },
  suggestChipText: { fontSize: 11, fontWeight: '600', color: JasTipColors.primary },
  gpsText: { fontSize: 11, color: JasTipColors.textSecondary, marginBottom: 12 },
});
