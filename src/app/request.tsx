import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { ImagePickerSheet } from '@/components/common/ImagePickerSheet';
import { api } from '@/services/api';
import { Trip } from '@/types/jastip';
import { useAuth } from '@/context/AuthContext';
import { Href, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PLACEHOLDER_IMAGE_URLS, UPLOAD_FOLDERS } from '@/constants/appConfig';
import { TRIP_STATUS } from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

export default function RequestScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{ tripId?: string; namaTrip?: string }>();
  const lockedTripId = params.tripId ? Number(params.tripId) : null;

  const [activeTrips, setActiveTrips] = useState<Trip[]>([]);
  const [selectedTripId, setSelectedTripId] = useState<number | null>(lockedTripId);
  const [itemName, setItemName] = useState('');
  const [estimatedPriceText, setEstimatedPriceText] = useState('');
  const [notes, setNotes] = useState('');
  const [referencePhotoUrl, setReferencePhotoUrl] = useState('');
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const allTrips = await api.getTrips();
        const openTrips = allTrips.filter((trip) => trip.status === TRIP_STATUS.AKTIF);
        const usableTrips = openTrips.length > 0 ? openTrips : allTrips;
        if (isMounted) {
          setActiveTrips(usableTrips);
          if (lockedTripId) {
            setSelectedTripId(lockedTripId);
          } else if (usableTrips.length > 0) {
            setSelectedTripId(usableTrips[0].id);
          }
        }
      } catch (error: unknown) {
        console.warn('Gagal memuat daftar trip:', getErrorMessage(error, 'Trip load error'));
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [lockedTripId]);

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const handleImageSelected = async (base64Data: string, localUri: string) => {
    const previousUrl = referencePhotoUrl;
    setReferencePhotoUrl(localUri);
    setIsUploadingImage(true);
    try {
      const uploadedUrl = await api.uploadBase64Image(UPLOAD_FOLDERS.REQUESTS, base64Data);
      setReferencePhotoUrl(uploadedUrl);
    } catch (error: unknown) {
      setReferencePhotoUrl(previousUrl);
      const errMsg = getErrorMessage(error, 'Gagal mengupload gambar referensi ke server.');
      if (Platform.OS === 'web') window.alert(errMsg);
      else Alert.alert('Upload Gambar Gagal', errMsg);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = async () => {
    if (isUploadingImage) {
      Alert.alert('Tunggu Sebentar', 'Gambar masih dalam proses upload ke server.');
      return;
    }
    if (referencePhotoUrl.startsWith('blob:') || referencePhotoUrl.startsWith('file:')) {
      Alert.alert('Upload Gambar Gagal', 'Gambar belum berhasil diupload ke server. Silakan pilih ulang gambar.');
      return;
    }
    if (!user) {
      Alert.alert('Sesi berakhir', 'Silakan login kembali untuk mengirim request.');
      return;
    }
    if (!itemName.trim()) {
      Alert.alert('Perhatian', 'Nama barang wajib diisi.');
      return;
    }
    const parsedPrice = Number(estimatedPriceText.replace(/[^0-9]/g, ''));
    if (!parsedPrice || parsedPrice <= 0) {
      Alert.alert('Perhatian', 'Perkiraan harga tidak valid.');
      return;
    }

    setIsSubmitting(true);
    try {
      const targetTrip =
        activeTrips.find((trip) => trip.id === selectedTripId) || activeTrips[0];
      if (!targetTrip) {
        throw new Error('Trip aktif belum tersedia. Silakan coba beberapa saat lagi.');
      }

      await api.createRequest({
        user_id: user.id,
        trip_id: targetTrip.id,
        nama_barang: itemName.trim(),
        perkiraan_harga: parsedPrice,
        catatan: notes.trim(),
        foto_referensi: referencePhotoUrl || PLACEHOLDER_IMAGE_URLS.request,
        pemohon_nama: user.nama,
        nama_trip: targetTrip.nama_trip,
      });

      if (Platform.OS === 'web') {
        window.alert(
          'Request Titipan Berhasil Dikirim!\n\nPermintaan titipan kamu sudah dikirim ke Jastiper. Setelah di-ACC oleh Jastiper, barang akan otomatis tayang di Katalog.'
        );
        if (lockedTripId) {
          router.back();
        } else {
          router.replace('/(main)' as Href);
        }
      } else {
        Alert.alert(
          'Request Dikirim!',
          'Permintaan titipan kamu telah diajukan ke Jastiper. Setelah di-ACC, barang akan otomatis tayang di Katalog.',
          [
            {
              text: 'OK',
              onPress: () => {
                if (lockedTripId) {
                  router.back();
                } else {
                  router.replace('/(main)' as Href);
                }
              },
            },
          ]
        );
      }
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Gagal mengirim request.');
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Gagal', message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="Ajukan Request" showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Banner Alert */}
        <View style={styles.bannerAlert}>
          <Ionicons name="information-circle-outline" size={18} color="#7A6014" style={{ marginRight: 8 }} />
          <Text style={styles.bannerText}>
            Barang belum ada di katalog? Ajukan ke jastiper.
          </Text>
        </View>

        {/* Upload Foto Referensi (Dashed Box) */}
        <TouchableOpacity
          style={styles.dashedUploadBox}
          onPress={() => setIsPickerVisible(true)}
          activeOpacity={0.8}
        >
          {referencePhotoUrl ? (
            <Image source={{ uri: referencePhotoUrl }} style={styles.previewImage} resizeMode="cover" />
          ) : (
            <View style={styles.placeholderCenter}>
              <Ionicons name="image-outline" size={32} color={JasTipColors.primary} style={{ marginBottom: 6 }} />
              <Text style={styles.promptText}>Foto referensi</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Form Container */}
        <View style={styles.formContainer}>
          {lockedTripId ? (
            <View style={{ marginBottom: 14 }}>
              <Text style={styles.fieldLabel}>Trip tujuan</Text>
              <View style={[styles.tripChip, styles.tripChipActive, { alignSelf: 'flex-start' }]}>
                <Text style={[styles.tripChipText, styles.tripChipTextActive]}>
                  {params.namaTrip ||
                    activeTrips.find((t) => t.id === lockedTripId)?.nama_trip ||
                    `Trip #${lockedTripId}`}
                </Text>
              </View>
            </View>
          ) : (
            activeTrips.length > 0 && (
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.fieldLabel}>Pilih trip tujuan</Text>
                <View style={styles.tripChipsWrap}>
                  {activeTrips.map((trip) => {
                    const isSelected = trip.id === selectedTripId;
                    return (
                      <TouchableOpacity
                        key={trip.id}
                        style={[styles.tripChip, isSelected && styles.tripChipActive]}
                        onPress={() => setSelectedTripId(trip.id)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.tripChipText, isSelected && styles.tripChipTextActive]}>
                          {trip.nama_trip}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )
          )}

          <Text style={styles.fieldLabel}>Nama barang</Text>
          <TextInput
            style={styles.inputField}
            placeholder="mis. Sushi Roll Mini"
            placeholderTextColor={JasTipColors.textMuted}
            value={itemName}
            onChangeText={setItemName}
          />

          <Text style={styles.fieldLabel}>Perkiraan harga (Rp)</Text>
          <TextInput
            style={styles.inputField}
            placeholder="90000"
            placeholderTextColor={JasTipColors.textMuted}
            value={estimatedPriceText}
            onChangeText={setEstimatedPriceText}
            keyboardType="numeric"
          />

          <Text style={styles.fieldLabel}>Catatan</Text>
          <TextInput
            style={[styles.inputField, styles.textArea]}
            placeholder="Varian rasa, ukuran, atau spesifikasi khusus..."
            placeholderTextColor={JasTipColors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />

          {/* Submit Button */}
          <TouchableOpacity
            style={styles.submitBtn}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.8}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitBtnText}>Kirim request</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <ImagePickerSheet
        visible={isPickerVisible}
        onClose={() => setIsPickerVisible(false)}
        onImageSelected={handleImageSelected}
      />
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
  bannerAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF8E7',
    borderWidth: 1,
    borderColor: '#F5E2A8',
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    color: '#7A6014',
    fontWeight: '600',
  },
  dashedUploadBox: {
    width: '100%',
    height: 150,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#B0C9D7',
    borderStyle: 'dashed',
    backgroundColor: '#EDF5FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  placeholderCenter: {
    alignItems: 'center',
  },
  promptText: {
    fontSize: 13,
    fontWeight: '600',
    color: JasTipColors.primary,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  tripChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tripChip: {
    backgroundColor: '#EDF4F8',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D6E4ED',
  },
  tripChipActive: {
    backgroundColor: JasTipColors.primary,
    borderColor: JasTipColors.primary,
  },
  tripChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  tripChipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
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
  textArea: {
    height: 70,
    textAlignVertical: 'top',
    paddingTop: 10,
  },
  submitBtn: {
    backgroundColor: JasTipColors.primary,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
