import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Platform,
} from 'react-native';
import { Href, useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { BottomNavBar } from '@/components/common/BottomNavBar';
import { Trip } from '@/types/jastip';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { TRIP_STATUS } from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

export function JastiperTripsView() {
  const router = useRouter();
  const { user } = useAuth();
  const currentUserId = user?.id;

  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingTripId, setUpdatingTripId] = useState<number | null>(null);

  const loadMyTrips = useCallback(async () => {
    try {
      const tripList = await api.getTrips(currentUserId);
      setTrips(tripList);
    } catch (error: unknown) {
      console.warn('Gagal memuat daftar trip jastiper:', getErrorMessage(error, 'Trip list error'));
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [currentUserId]);

  useFocusEffect(
    useCallback(() => {
      loadMyTrips();
    }, [loadMyTrips])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadMyTrips();
  };

  const handleTransitionStatus = (
    trip: Trip,
    nextStatus: typeof TRIP_STATUS.LIVE | typeof TRIP_STATUS.SELESAI
  ) => {
    const title = nextStatus === TRIP_STATUS.LIVE ? 'Mulai Live Trip?' : 'Selesaikan Trip?';
    const warningMessage =
      nextStatus === TRIP_STATUS.LIVE
        ? `Trip "${trip.nama_trip}" akan berubah menjadi Live.\n\nPerubahan ini tidak dapat dibatalkan: barang dari trip ini tidak lagi muncul di Beranda Penitip, dan fitur GPS Check-in akan aktif.`
        : `Trip "${trip.nama_trip}" akan ditandai Selesai.\n\nPerubahan ini tidak dapat dibatalkan dan GPS Check-in akan dinonaktifkan.`;

    const executeUpdate = async () => {
      setUpdatingTripId(trip.id);
      try {
        await api.updateTripStatus(trip.id, nextStatus);
        await loadMyTrips();
      } catch (error: unknown) {
        const message = getErrorMessage(error, 'Gagal mengubah status trip.');
        if (Platform.OS === 'web') window.alert(message);
        else Alert.alert('Gagal', message);
      } finally {
        setUpdatingTripId(null);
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

  const getBadgeColors = (status: Trip['status']) => {
    if (status === TRIP_STATUS.LIVE) {
      return { bg: '#FEE2E2', text: '#B91C1C' };
    }
    if (status === TRIP_STATUS.SELESAI) {
      return { bg: '#E5E7EB', text: '#374151' };
    }
    return { bg: '#E6F4EA', text: '#137333' };
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="Trip Saya" subtitle="Kelola semua Open Trip milikmu" />

      <View style={styles.topActionWrapper}>
        <TouchableOpacity
          style={styles.openTripBtn}
          onPress={() => router.push('/open-trip' as Href)}
          activeOpacity={0.85}
        >
          <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
          <Text style={styles.openTripBtnText}>Buka Trip Baru</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={JasTipColors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        >
          {trips.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="airplane-outline" size={48} color={JasTipColors.textMuted} />
              <Text style={styles.emptyTitle}>Belum ada trip</Text>
              <Text style={styles.emptySub}>
                Tekan tombol &ldquo;Buka Trip Baru&rdquo; di atas untuk mulai menawarkan jastip.
              </Text>
            </View>
          ) : (
            trips.map((trip) => {
              const badgeColor = getBadgeColors(trip.status);
              const isBusy = updatingTripId === trip.id;

              return (
                <TouchableOpacity
                  key={trip.id}
                  style={styles.tripCard}
                  activeOpacity={0.85}
                  onPress={() =>
                    router.push({
                      pathname: '/jastiper-trip/[id]',
                      params: { id: String(trip.id) },
                    } as Href)
                  }
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.planeIconBox}>
                      <Ionicons name="airplane" size={18} color="#FFFFFF" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={styles.tripTitle}>{trip.nama_trip}</Text>
                      <Text style={styles.tripDestination}>{trip.lokasi_tujuan}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: badgeColor.bg }]}>
                      <Text style={[styles.statusBadgeText, { color: badgeColor.text }]}>
                        {trip.status}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="calendar-outline" size={14} color={JasTipColors.primary} />
                      <Text style={styles.metaText}>
                        {trip.tgl_berangkat} - {trip.tgl_kembali}
                      </Text>
                    </View>
                    {typeof trip.item_count === 'number' && (
                      <Text style={styles.itemCountText}>{trip.item_count} barang aktif</Text>
                    )}
                  </View>

                  <View style={styles.actionsRow}>
                    {trip.status === TRIP_STATUS.AKTIF && (
                      <TouchableOpacity
                        style={styles.goLiveBtn}
                        onPress={() => handleTransitionStatus(trip, TRIP_STATUS.LIVE)}
                        disabled={isBusy}
                        activeOpacity={0.8}
                      >
                        {isBusy ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons name="radio" size={15} color="#FFFFFF" style={{ marginRight: 5 }} />
                            <Text style={styles.goLiveBtnText}>Mulai Live</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    )}

                    {trip.status === TRIP_STATUS.LIVE && (
                      <TouchableOpacity
                        style={styles.finishBtn}
                        onPress={() => handleTransitionStatus(trip, TRIP_STATUS.SELESAI)}
                        disabled={isBusy}
                        activeOpacity={0.8}
                      >
                        {isBusy ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <>
                            <Ionicons
                              name="checkmark-done"
                              size={15}
                              color="#FFFFFF"
                              style={{ marginRight: 5 }}
                            />
                            <Text style={styles.finishBtnText}>Selesai</Text>
                          </>
                        )}
                      </TouchableOpacity>
                    )}

                    <View style={styles.detailHintBtn}>
                      <Text style={styles.detailHintText}>Kelola Trip</Text>
                      <Ionicons name="chevron-forward" size={16} color={JasTipColors.primary} />
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      )}

      <BottomNavBar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: JasTipColors.background },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topActionWrapper: { paddingHorizontal: 16, marginTop: -10, marginBottom: 8 },
  openTripBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: JasTipColors.primary,
    height: 46,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  openTripBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  scrollContent: { padding: 16, paddingTop: 8, paddingBottom: 28 },
  tripCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCE8F0',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  planeIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: JasTipColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tripTitle: { fontSize: 15, fontWeight: '800', color: JasTipColors.text },
  tripDestination: { fontSize: 12, color: JasTipColors.textSecondary, marginTop: 1 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusBadgeText: { fontSize: 11, fontWeight: '800' },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEF3F7',
    marginBottom: 10,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12, color: JasTipColors.textSecondary, fontWeight: '600' },
  itemCountText: { fontSize: 12, fontWeight: '700', color: JasTipColors.primary },
  actionsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  goLiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC2626',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  goLiveBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  finishBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#15803D',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  finishBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  detailHintBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    backgroundColor: '#EDF4F8',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  detailHintText: { fontSize: 12, fontWeight: '700', color: JasTipColors.primary },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2ECF2',
    marginTop: 16,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: JasTipColors.text, marginTop: 10 },
  emptySub: { fontSize: 12, color: JasTipColors.textSecondary, textAlign: 'center', marginTop: 4 },
});
