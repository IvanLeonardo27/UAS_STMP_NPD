import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Href, useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { BottomNavBar } from '@/components/common/BottomNavBar';
import { PenitipLiveTrip } from '@/types/jastip';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/utils/error';

export default function PenitipLiveTripListScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const currentUserId = user?.id;

  const [liveTrips, setLiveTrips] = useState<PenitipLiveTrip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLiveTrips = useCallback(async () => {
    if (!currentUserId) {
      setLiveTrips([]);
      setIsLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const list = await api.getPenitipLiveTrips(currentUserId);
      setLiveTrips(list);
    } catch (error: unknown) {
      console.warn('Gagal memuat live trip penitip:', getErrorMessage(error, 'Live trip error'));
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [currentUserId]);

  useFocusEffect(
    useCallback(() => {
      loadLiveTrips();
    }, [loadLiveTrips])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadLiveTrips();
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="Live Trip" subtitle="Jastiper yang sedang belanja titipanmu" />

      {isLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={JasTipColors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        >
          {liveTrips.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="navigate-outline" size={34} color={JasTipColors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Belum ada jastiper yang sedang Live</Text>
              <Text style={styles.emptySubtitle}>
                Daftar ini hanya menampilkan jastiper dengan trip berstatus Live di mana kamu sudah
                melakukan checkout barang atau request titipanmu sudah di-ACC.
              </Text>
              <TouchableOpacity
                style={styles.browseBtn}
                onPress={() => router.replace('/(main)' as Href)}
                activeOpacity={0.85}
              >
                <Text style={styles.browseBtnText}>Jelajahi Trip Aktif</Text>
              </TouchableOpacity>
            </View>
          ) : (
            liveTrips.map((entry) => (
              <TouchableOpacity
                key={`${entry.jastiper_id}-${entry.trip_id}`}
                style={styles.tripCard}
                activeOpacity={0.85}
                onPress={() =>
                  router.push({
                    pathname: '/live-trip-map',
                    params: {
                      tripId: String(entry.trip_id),
                      namaTrip: entry.nama_trip,
                      jastiperNama: entry.jastiper_nama,
                    },
                  } as Href)
                }
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.avatarBox}>
                    <Ionicons name="person" size={20} color="#FFFFFF" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.jastiperName}>{entry.jastiper_nama}</Text>
                    <Text style={styles.tripName}>{entry.nama_trip}</Text>
                  </View>
                  <View style={styles.liveBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveBadgeText}>LIVE</Text>
                  </View>
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="location-outline" size={14} color={JasTipColors.primary} />
                    <Text style={styles.metaText}>{entry.lokasi_tujuan}</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="pin-outline" size={14} color={JasTipColors.primary} />
                    <Text style={styles.metaText}>{entry.checkin_count} titik check-in</Text>
                  </View>
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.trackHint}>Ketuk untuk buka peta &amp; foto selfie check-in</Text>
                  <Ionicons name="chevron-forward" size={18} color={JasTipColors.primary} />
                </View>
              </TouchableOpacity>
            ))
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
  scrollContent: { padding: 16, paddingBottom: 28 },
  tripCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCE8F0',
  },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatarBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: JasTipColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jastiperName: { fontSize: 15, fontWeight: '800', color: JasTipColors.text },
  tripName: { fontSize: 13, color: JasTipColors.textSecondary, marginTop: 2 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#DC2626' },
  liveBadgeText: { fontSize: 11, fontWeight: '800', color: '#B91C1C' },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEF3F7',
    marginBottom: 10,
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaText: { fontSize: 12, color: JasTipColors.text, fontWeight: '600' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  trackHint: { fontSize: 12, fontWeight: '700', color: JasTipColors.primary },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: JasTipColors.text, textAlign: 'center' },
  emptySubtitle: {
    fontSize: 12,
    color: JasTipColors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
    marginBottom: 18,
  },
  browseBtn: {
    backgroundColor: JasTipColors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  browseBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
});
