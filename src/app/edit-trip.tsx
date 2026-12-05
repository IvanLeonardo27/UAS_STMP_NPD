import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { api } from '@/services/api';
import { Item, Trip } from '@/types/jastip';
import { Href, useRouter, useLocalSearchParams, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import { DATE_FORMAT_HINT } from '@/constants/appConfig';
import { TRIP_STATUS, TripStatusValue } from '@/constants/status';
import { getDefaultTripDates, normalizeToIsoDate } from '@/utils/date';
import { getErrorMessage } from '@/utils/error';

export default function EditTripScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { tripId } = useLocalSearchParams<{ tripId?: string }>();
  const defaultDates = getDefaultTripDates();

  const [currentTripId, setCurrentTripId] = useState<number | null>(
    tripId ? Number(tripId) : null
  );
  const [tripName, setTripName] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState(defaultDates.departureDate);
  const [returnDate, setReturnDate] = useState(defaultDates.returnDate);
  const [tripStatus, setTripStatus] = useState<TripStatusValue>(TRIP_STATUS.AKTIF);
  const [items, setItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadTripData = useCallback(async () => {
    try {
      let targetTrip: Trip | null = null;
      if (tripId && Number(tripId) > 0) {
        targetTrip = await api.getTripDetail(Number(tripId));
      }
      if (!targetTrip) {
        const trips = await api.getTrips(user?.id);
        targetTrip = trips[0] ?? null;
        if (targetTrip) {
          const detailedTrip = await api.getTripDetail(targetTrip.id);
          if (detailedTrip) {
            targetTrip = detailedTrip;
          }
        }
      }

      if (targetTrip) {
        setCurrentTripId(targetTrip.id);
        setTripName(targetTrip.nama_trip);
        setDestination(targetTrip.lokasi_tujuan);
        setDepartureDate(targetTrip.tgl_berangkat);
        setReturnDate(targetTrip.tgl_kembali);
        setTripStatus(targetTrip.status || TRIP_STATUS.AKTIF);

        if (Array.isArray(targetTrip.items)) {
          setItems(targetTrip.items);
        } else {
          const catalog = await api.getCatalog();
          const tripItems = catalog.filter(
            (catalogItem) =>
              catalogItem.trip_id === targetTrip.id ||
              (catalogItem.nama_trip &&
                catalogItem.nama_trip.trim().toLowerCase() ===
                  targetTrip.nama_trip.trim().toLowerCase())
          );
          setItems(tripItems);
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [tripId, user?.id]);

  useFocusEffect(
    useCallback(() => {
      loadTripData();
    }, [loadTripData])
  );

  const handleSave = async () => {
    if (!user) {
      Alert.alert('Sesi berakhir', 'Silakan login kembali untuk menyimpan trip.');
      return;
    }
    if (!currentTripId) {
      Alert.alert('Perhatian', 'Data trip tidak ditemukan.');
      return;
    }

    const normalizedDeparture = normalizeToIsoDate(departureDate);
    const normalizedReturn = normalizeToIsoDate(returnDate);
    if (!normalizedDeparture || !normalizedReturn) {
      Alert.alert('Format Tanggal Salah', `Gunakan format tanggal ${DATE_FORMAT_HINT} yang valid.`);
      return;
    }

    setIsSaving(true);
    try {
      await api.updateTrip({
        id: currentTripId,
        user_id: user.id,
        nama_trip: tripName.trim(),
        lokasi_tujuan: destination.trim(),
        tgl_berangkat: normalizedDeparture,
        tgl_kembali: normalizedReturn,
        status: tripStatus,
      });
      if (Platform.OS === 'web') {
        window.alert('Perubahan data trip berhasil disimpan.');
        router.replace('/(main)' as Href);
      } else {
        Alert.alert('Berhasil', 'Perubahan data trip berhasil disimpan.', [
          { text: 'OK', onPress: () => router.replace('/(main)' as Href) },
        ]);
      }
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Gagal menyimpan perubahan.');
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Gagal', message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={JasTipColors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="Edit Trip" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Notice Pre-filled Banner */}
        <View style={styles.noticeBanner}>
          <Ionicons name="information-circle-outline" size={16} color="#7A6014" style={{ marginRight: 6 }} />
          <Text style={styles.noticeText}>
            Data terisi otomatis dari server. Ubah lalu simpan.
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.fieldLabel}>Nama trip</Text>
          <TextInput
            style={styles.inputField}
            value={tripName}
            onChangeText={setTripName}
          />

          <Text style={styles.fieldLabel}>Lokasi tujuan</Text>
          <TextInput
            style={styles.inputField}
            value={destination}
            onChangeText={setDestination}
          />

          {/* Dates */}
          <View style={styles.dateRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Berangkat</Text>
              <TextInput
                style={styles.inputField}
                value={departureDate}
                onChangeText={setDepartureDate}
                placeholder={DATE_FORMAT_HINT}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Kembali</Text>
              <TextInput
                style={styles.inputField}
                value={returnDate}
                onChangeText={setReturnDate}
                placeholder={DATE_FORMAT_HINT}
              />
            </View>
          </View>

          {/* Status Trip Selector */}
          <Text style={styles.fieldLabel}>Status trip</Text>
          <View style={styles.statusRow}>
            {([TRIP_STATUS.AKTIF, TRIP_STATUS.LIVE, TRIP_STATUS.SELESAI] as TripStatusValue[]).map(
              (statusOption) => {
                const isSelected = tripStatus === statusOption;
                return (
                  <TouchableOpacity
                    key={statusOption}
                    style={[styles.statusChip, isSelected && styles.statusChipActive]}
                    onPress={() => setTripStatus(statusOption)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.statusChipText, isSelected && styles.statusChipTextActive]}>
                      {statusOption}
                    </Text>
                  </TouchableOpacity>
                );
              }
            )}
          </View>

          {/* Barang di Trip Ini */}
          <Text style={[styles.fieldLabel, { marginTop: 10 }]}>Barang di trip ini</Text>
          <View style={styles.itemsBox}>
            {items.length === 0 ? (
              <View style={styles.emptyItemsBox}>
                <Ionicons name="cube-outline" size={26} color={JasTipColors.textMuted} style={{ marginBottom: 6 }} />
                <Text style={styles.emptyItemsTitle}>Belum ada barang di trip ini</Text>
                <Text style={styles.emptyItemsSub}>
                  Trip ini baru dibuat dan belum memiliki barang titipan. Klik tombol di bawah untuk menambahkan barang ke trip ini.
                </Text>
              </View>
            ) : (
              items.map((tripItem) => (
                <View key={tripItem.id} style={styles.itemRow}>
                  <View style={styles.itemIconBox}>
                    <Ionicons name="cube-outline" size={18} color={JasTipColors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemRowTitle}>{tripItem.nama_barang}</Text>
                    <Text style={styles.itemRowSub}>
                      Rp {Number(tripItem.harga).toLocaleString('id-ID')} · stok {tripItem.stok}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      router.push({
                        pathname: '/item-form',
                        params: {
                          itemId: String(tripItem.id),
                          tripId: currentTripId ? String(currentTripId) : undefined,
                          namaTrip: tripName,
                          namaBarang: tripItem.nama_barang,
                          harga: String(tripItem.harga),
                          stok: String(tripItem.stok),
                          deskripsi: tripItem.deskripsi,
                          fotoUrl: tripItem.foto_url,
                          categories: JSON.stringify(tripItem.category_list ?? []),
                          from: 'edit-trip',
                        },
                      } as Href)
                    }
                    style={{ padding: 6 }}
                  >
                    <Ionicons name="create-outline" size={18} color={JasTipColors.primary} />
                  </TouchableOpacity>
                </View>
              ))
            )}

            {/* Tombol Tambah Barang ke Trip Ini */}
            <TouchableOpacity
              style={styles.addBarangBtn}
              onPress={() =>
                router.push({
                  pathname: '/item-form',
                  params: {
                    tripId: currentTripId ? String(currentTripId) : undefined,
                    namaTrip: tripName,
                    from: 'edit-trip',
                  },
                } as Href)
              }
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={18} color={JasTipColors.primary} style={{ marginRight: 6 }} />
              <Text style={styles.addBarangBtnText}>Tambah barang ke trip ini</Text>
            </TouchableOpacity>
          </View>

          {/* Simpan Perubahan Button */}
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={handleSave}
            disabled={isSaving}
            activeOpacity={0.8}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>Simpan perubahan</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: JasTipColors.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF8E7',
    borderWidth: 1,
    borderColor: '#F5E2A8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    color: '#7A6014',
    lineHeight: 16,
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: JasTipColors.text,
    marginBottom: 6,
  },
  inputField: {
    height: 46,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: JasTipColors.text,
    backgroundColor: '#FBFDFE',
    marginBottom: 14,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statusChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    backgroundColor: '#F7FAFC',
    alignItems: 'center',
  },
  statusChipActive: {
    backgroundColor: JasTipColors.primary,
    borderColor: JasTipColors.primary,
  },
  statusChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  statusChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  itemsBox: {
    backgroundColor: '#F7FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2ECF2',
    marginBottom: 20,
    gap: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#EBF1F5',
  },
  itemIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EEF6FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  itemRowTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: JasTipColors.text,
  },
  itemRowSub: {
    fontSize: 11,
    color: JasTipColors.textSecondary,
    marginTop: 2,
  },
  emptyItemsBox: {
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  emptyItemsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: JasTipColors.textSecondary,
    marginBottom: 4,
  },
  emptyItemsSub: {
    fontSize: 11,
    color: JasTipColors.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 8,
  },
  addBarangBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: JasTipColors.primary,
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 4,
  },
  addBarangBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: JasTipColors.primary,
  },
  saveBtn: {
    backgroundColor: JasTipColors.primary,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
