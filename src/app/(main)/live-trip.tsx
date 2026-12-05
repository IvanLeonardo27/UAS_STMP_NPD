import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { BottomNavBar } from '@/components/common/BottomNavBar';
import { TripCheckin, Trip } from '@/types/jastip';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { WebView } from 'react-native-webview';
import {
  DEFAULT_MAP_COORDINATES,
  LIVE_TRIP_SUGGESTED_LOCATIONS,
  UPLOAD_FOLDERS,
} from '@/constants/appConfig';
import { TRIP_STATUS, USER_ROLES } from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

interface WebVideoElementLike {
  srcObject: MediaStream | null;
  videoWidth: number;
  videoHeight: number;
  play: () => Promise<void>;
}

export default function LiveTripScreen() {
  const { role, user } = useAuth();

  const [checkins, setCheckins] = useState<TripCheckin[]>([]);
  const [activeTrip, setActiveTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modal Check-in States
  const [modalVisible, setModalVisible] = useState(false);
  const [locationName, setLocationName] = useState('');
  const [latitude, setLatitude] = useState<number>(DEFAULT_MAP_COORDINATES.latitude);
  const [longitude, setLongitude] = useState<number>(DEFAULT_MAP_COORDINATES.longitude);
  const [gpsAccuracy, setGpsAccuracy] = useState<string>(DEFAULT_MAP_COORDINATES.accuracyLabel);
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [selfieBase64, setSelfieBase64] = useState<string | null>(null);
  const [isFetchingGps, setIsFetchingGps] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Live Camera Web & Native States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isCameraLoading, setIsCameraLoading] = useState(false);
  const videoRef = useRef<WebVideoElementLike | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopWebCamera = () => {
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach((track) => track.stop());
      } catch (error: unknown) {
        console.warn('Stop track error:', getErrorMessage(error, 'Failed to stop camera stream'));
      }
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const loadCheckins = async () => {
    try {
      const trips = await api.getTrips();
      const liveTrip =
        trips.find(
          (trip) => trip.status === TRIP_STATUS.LIVE || trip.status === TRIP_STATUS.AKTIF
        ) || trips[0];
      setActiveTrip(liveTrip || null);
      const checkinList = await api.getCheckins(liveTrip?.id);
      setCheckins(checkinList);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCheckins();
    return () => {
      stopWebCamera();
    };
  }, []);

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
      } catch (error: unknown) {
        console.warn('Webcam tidak dapat diakses / ditolak:', getErrorMessage(error, 'Camera error'));
        setIsCameraActive(false);
      } finally {
        setIsCameraLoading(false);
      }
    } else {
      takeNativeCamera();
    }
  };

  const captureWebcamPhoto = () => {
    if (videoRef.current) {
      try {
        const videoElement = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = videoElement.videoWidth || 640;
        canvas.height = videoElement.videoHeight || 640;
        const canvasContext = canvas.getContext('2d');
        if (canvasContext) {
          canvasContext.translate(canvas.width, 0);
          canvasContext.scale(-1, 1);
          canvasContext.drawImage(videoElement as unknown as CanvasImageSource, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
          setSelfieUri(dataUrl);
          setSelfieBase64(dataUrl);
          stopWebCamera();
        }
      } catch (error: unknown) {
        console.warn('Capture photo error:', getErrorMessage(error, 'Failed to capture photo'));
      }
    }
  };

  const takeNativeCamera = async () => {
    try {
      const { granted } = await ImagePicker.requestCameraPermissionsAsync();
      if (!granted) {
        Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin kamera depan untuk verifikasi selfie.');
        return;
      }

      const pickerResult = await ImagePicker.launchCameraAsync({
        cameraType: ImagePicker.CameraType.front,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.6,
        base64: true,
      });

      if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
        const selectedAsset = pickerResult.assets[0];
        setSelfieUri(selectedAsset.uri);
        setSelfieBase64(selectedAsset.base64 ?? null);
      }
    } catch (error: unknown) {
      console.warn('Native selfie error:', getErrorMessage(error, 'Failed to launch camera'));
    }
  };

  const pickImageFallback = async () => {
    try {
      const pickerResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });
      if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets.length > 0) {
        const selectedAsset = pickerResult.assets[0];
        setSelfieUri(selectedAsset.uri);
        setSelfieBase64(selectedAsset.base64 ?? null);
        stopWebCamera();
      }
    } catch (error: unknown) {
      console.warn('Pick image fallback error:', getErrorMessage(error, 'Failed to pick image'));
    }
  };

  const handleOpenCheckinModal = async () => {
    if (!locationName && activeTrip?.lokasi_tujuan) {
      setLocationName(activeTrip.lokasi_tujuan);
    }
    setModalVisible(true);
    setIsFetchingGps(true);

    try {
      // 1. Ambil izin lokasi
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLatitude(currentLocation.coords.latitude);
        setLongitude(currentLocation.coords.longitude);
        setGpsAccuracy(`${Math.round(currentLocation.coords.accuracy || 10)} m`);
      }
    } catch (error: unknown) {
      console.warn('GPS location error:', getErrorMessage(error, 'Failed to fetch GPS coordinates'));
    } finally {
      setIsFetchingGps(false);
    }

    // 2. Aktifkan kamera web / kamera selfie depan secara otomatis
    startWebCamera();
  };

  const closeCheckinModal = () => {
    stopWebCamera();
    setModalVisible(false);
  };

  const handleSubmitCheckin = async () => {
    if (!user) {
      const message = 'Sesi login berakhir. Silakan masuk kembali.';
      if (Platform.OS === 'web') window.alert(message);
      else Alert.alert('Sesi Berakhir', message);
      return;
    }

    if (!activeTrip) {
      const message = 'Belum ada trip aktif. Silakan buka trip terlebih dahulu.';
      if (Platform.OS === 'web') window.alert(message);
      else Alert.alert('Perhatian', message);
      return;
    }

    if (!locationName.trim()) {
      if (Platform.OS === 'web') {
        window.alert('Perhatian: Nama lokasi toko wajib diisi.');
      } else {
        Alert.alert('Perhatian', 'Nama lokasi toko wajib diisi.');
      }
      return;
    }

    if (!selfieUri) {
      const selfieRequiredMessage =
        'Foto selfie wajib diambil terlebih dahulu saat check-in lokasi untuk verifikasi GPS.';
      if (Platform.OS === 'web') {
        window.alert(`Perhatian: ${selfieRequiredMessage}`);
      } else {
        Alert.alert('Foto Selfie Wajib', selfieRequiredMessage);
      }
      return;
    }

    setIsSubmitting(true);
    try {
      let resolvedSelfieUrl = selfieUri;
      if (selfieBase64) {
        resolvedSelfieUrl = await api.uploadBase64Image(UPLOAD_FOLDERS.CHECKINS, selfieBase64);
      }

      await api.createCheckin({
        trip_id: activeTrip.id,
        jastiper_id: user.id,
        nama_lokasi: locationName.trim(),
        latitude,
        longitude,
        foto_selfie_url: resolvedSelfieUrl,
        nama_trip: activeTrip.nama_trip,
        jastiper_nama: user.nama,
      });

      stopWebCamera();
      setModalVisible(false);
      setSelfieUri(null);
      setSelfieBase64(null);
      await loadCheckins();
      if (Platform.OS === 'web') {
        window.alert('Berhasil: Check-in lokasi dan selfie berhasil dikirim!');
      } else {
        Alert.alert('Berhasil', 'Check-in lokasi dan selfie berhasil dikirim!');
      }
    } catch (error: unknown) {
      const errorMessage = getErrorMessage(error, 'Gagal mengirim check-in.');
      if (Platform.OS === 'web') {
        window.alert(errorMessage);
      } else {
        Alert.alert('Gagal', errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderWebcamVideo = () => {
    if (Platform.OS !== 'web') return null;
    return React.createElement('video', {
      ref: videoRef,
      autoPlay: true,
      playsInline: true,
      muted: true,
      style: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        transform: 'scaleX(-1)',
        borderRadius: 16,
      },
    });
  };

  const renderRealMap = () => {
    const centerLat = checkins.length > 0 ? checkins[0].latitude : latitude;
    const centerLng = checkins.length > 0 ? checkins[0].longitude : longitude;

    const markersJs = checkins
      .map((checkinItem) => {
        const isNew = checkinItem.is_new ? 'pin-new' : '';
        const escapedName = checkinItem.nama_lokasi.replace(/'/g, "\\'");
        const time = checkinItem.waktu_checkin || '';
        return `
          (function() {
            var customIcon = L.divIcon({
              className: 'pin-custom-wrapper',
              html: '<div class="pin-custom ${isNew}">🏪</div>',
              iconSize: [30, 30],
              iconAnchor: [15, 15],
              popupAnchor: [0, -15]
            });
            var marker = L.marker([${checkinItem.latitude}, ${checkinItem.longitude}], { icon: customIcon }).addTo(map);
            marker.bindPopup('<div class="popup-box"><div class="popup-title">${escapedName}</div><div class="popup-time">🕒 ${time}</div></div>');
            ${checkinItem.is_new ? 'marker.openPopup();' : ''}
          })();
        `;
      })
      .join('\n');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #EAF0F4; }
          .pin-custom-wrapper { background: transparent; border: none; }
          .pin-custom {
            background: #1B5E80;
            color: #ffffff;
            border: 2px solid #ffffff;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            box-shadow: 0 3px 8px rgba(0,0,0,0.35);
            cursor: pointer;
          }
          .pin-new {
            background: #E53935;
            animation: pulse 1.5s infinite;
          }
          @keyframes pulse {
            0% { box-shadow: 0 0 0 0 rgba(229, 57, 53, 0.7); }
            70% { box-shadow: 0 0 0 10px rgba(229, 57, 53, 0); }
            100% { box-shadow: 0 0 0 0 rgba(229, 57, 53, 0); }
          }
          .leaflet-popup-content-wrapper {
            border-radius: 10px;
            box-shadow: 0 3px 10px rgba(0,0,0,0.2);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          }
          .popup-box { font-size: 12px; color: #1A3038; }
          .popup-title { font-weight: 700; color: #0E364A; margin-bottom: 2px; }
          .popup-time { font-size: 11px; color: #627F8E; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          var map = L.map('map', { zoomControl: true, attributionControl: false }).setView([${centerLat}, ${centerLng}], 14);
          L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19
          }).addTo(map);

          ${markersJs}
        </script>
      </body>
      </html>
    `;

    if (Platform.OS === 'web') {
      return React.createElement('iframe', {
        key: `map-${checkins.length}-${centerLat}-${centerLng}`,
        srcDoc: htmlContent,
        title: 'Live Real Map',
        style: {
          width: '100%',
          height: '100%',
          border: 'none',
        },
      });
    }

    return (
      <WebView
        key={`map-native-${checkins.length}-${centerLat}-${centerLng}`}
        originWhitelist={['*']}
        source={{ html: htmlContent }}
        style={{ width: '100%', height: '100%' }}
        javaScriptEnabled
        domStorageEnabled
      />
    );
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
      <HeaderBar title="Live Trip" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Real Interactive Map Area (OpenStreetMap Live) */}
        <View style={styles.mapContainer}>
          {renderRealMap()}
          <View style={styles.liveIndicator}>
            <View style={styles.liveBlinker} />
            <Text style={styles.liveIndicatorText}>GPS LIVE · REAL MAP</Text>
          </View>
        </View>

        {/* Live Trip Status Card */}
        <View style={styles.tripStatusCard}>
          <View style={styles.tripStatusRow}>
            <View style={styles.liveBadge}>
              <Text style={styles.liveBadgeText}>Live Trip</Text>
            </View>
            <Text style={styles.tripNameText}>
              {activeTrip ? activeTrip.nama_trip : 'Belum ada trip aktif'}
            </Text>
          </View>

          {/* Jastiper Action: Check-in Button */}
          {role === USER_ROLES.JASTIPER && (
            <TouchableOpacity
              style={styles.checkinActionBtn}
              onPress={handleOpenCheckinModal}
              activeOpacity={0.8}
            >
              <Ionicons name="location" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.checkinActionBtnText}>Check-in Lokasi Saat Ini</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Riwayat Check-in Timeline */}
        <View style={styles.timelineSection}>
          <Text style={styles.sectionHeading}>Riwayat check-in</Text>

          {checkins.map((checkinItem, checkinIndex) => (
            <View key={checkinItem.id} style={styles.timelineItem}>
              {/* Timeline Connector Line */}
              <View style={styles.timelineLineContainer}>
                <View style={[styles.timelineNode, checkinItem.is_new && styles.timelineNodeNew]} />
                {checkinIndex < checkins.length - 1 && <View style={styles.timelineLine} />}
              </View>

              {/* Checkin Card */}
              <View style={styles.checkinCard}>
                <View style={styles.checkinHeaderRow}>
                  {checkinItem.foto_selfie_url ? (
                    <Image
                      source={{ uri: checkinItem.foto_selfie_url }}
                      style={styles.selfieAvatar}
                    />
                  ) : (
                    <View style={styles.selfieAvatarPlaceholder}>
                      <Ionicons name="camera" size={16} color={JasTipColors.primary} />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.locationTitle}>{checkinItem.nama_lokasi}</Text>
                    <Text style={styles.checkinTime}>{checkinItem.waktu_checkin}</Text>
                  </View>
                  {checkinItem.is_new ? (
                    <View style={styles.newBadge}>
                      <Text style={styles.newBadgeText}>Terbaru</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* MODAL CHECK-IN GPS + SELFIE (Rubrik H) */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeCheckinModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Check-in di lokasi toko</Text>
              <TouchableOpacity onPress={closeCheckinModal} style={styles.modalCloseBtn}>
                <Ionicons name="close" size={20} color={JasTipColors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Selfie Preview Area */}
            <View style={styles.selfieBox}>
              {selfieUri ? (
                <View style={{ width: '100%', height: '100%', position: 'relative' }}>
                  <Image source={{ uri: selfieUri }} style={styles.selfieImage} resizeMode="cover" />
                  <View style={styles.selfieBadge}>
                    <Ionicons name="checkmark-circle" size={14} color="#2B9A66" />
                    <Text style={styles.selfieBadgeText}>Foto Selfie Terambil</Text>
                  </View>
                </View>
              ) : isCameraActive ? (
                <View style={styles.webcamWrapper}>
                  {renderWebcamVideo()}
                  <TouchableOpacity
                    style={styles.snapPhotoButton}
                    onPress={captureWebcamPhoto}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="camera" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.snapPhotoText}>Jepret Foto Selfie</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.selfiePlaceholder}>
                  {isCameraLoading ? (
                    <ActivityIndicator size="large" color={JasTipColors.primary} />
                  ) : (
                    <>
                      <Ionicons name="camera-reverse-outline" size={38} color={JasTipColors.primary} />
                      <Text style={styles.selfiePrompt}>Kamera depan (Selfie verifikasi)</Text>
                      <View style={styles.selfieActionButtonsRow}>
                        <TouchableOpacity
                          style={styles.cameraOptionBtn}
                          onPress={startWebCamera}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="videocam-outline" size={15} color={JasTipColors.primary} style={{ marginRight: 4 }} />
                          <Text style={styles.cameraOptionBtnText}>Nyalakan Kamera</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.cameraOptionBtn}
                          onPress={pickImageFallback}
                          activeOpacity={0.7}
                        >
                          <Ionicons name="image-outline" size={15} color={JasTipColors.primary} style={{ marginRight: 4 }} />
                          <Text style={styles.cameraOptionBtnText}>Pilih File/Galeri</Text>
                        </TouchableOpacity>
                      </View>
                    </>
                  )}
                </View>
              )}
            </View>

            {/* Input Nama Toko */}
            <View style={styles.storeInputContainer}>
              <Text style={styles.storeInputLabel}>Nama Toko / Lokasi Check-in:</Text>
              <TextInput
                style={styles.storeInputField}
                value={locationName}
                onChangeText={setLocationName}
                placeholder="mis. Big C Supercenter Bangkok"
                placeholderTextColor={JasTipColors.textMuted}
              />
              <View style={styles.chipsRow}>
                {LIVE_TRIP_SUGGESTED_LOCATIONS.map((suggestedLocation) => (
                  <TouchableOpacity
                    key={suggestedLocation}
                    style={styles.suggestionChip}
                    onPress={() => setLocationName(suggestedLocation)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.suggestionChipText}>+ {suggestedLocation}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Location & Coordinates Box */}
            <View style={styles.gpsInfoBox}>
              <View style={{ flex: 1 }}>
                <Text style={styles.gpsCoordLabel}>Koordinat Terdeteksi (GPS Riil):</Text>
                <Text style={styles.coordsText}>
                  {latitude.toFixed(4)} N, {longitude.toFixed(4)} E · akurasi {gpsAccuracy}
                </Text>
              </View>
              <View style={styles.gpsPill}>
                {isFetchingGps ? (
                  <ActivityIndicator size="small" color="#5C4505" />
                ) : (
                  <Text style={styles.gpsPillText}>GPS aktif</Text>
                )}
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.retakeBtn}
                onPress={() => {
                  setSelfieUri(null);
                  setSelfieBase64(null);
                  startWebCamera();
                }}
              >
                <Text style={styles.retakeBtnText}>Ulangi foto</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitCheckinBtn}
                onPress={handleSubmitCheckin}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#5C4505" />
                ) : (
                  <Text style={styles.submitCheckinBtnText}>Kirim check-in</Text>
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
  scrollContent: {
    paddingBottom: 24,
  },
  mapContainer: {
    width: '100%',
    height: 260,
    backgroundColor: '#DDE9F0',
    position: 'relative',
    overflow: 'hidden',
  },
  liveIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 6,
    zIndex: 10,
  },
  liveBlinker: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E53E3E',
  },
  liveIndicatorText: {
    fontSize: 10,
    fontWeight: '800',
    color: JasTipColors.text,
  },
  tripStatusCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -16,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2ECF2',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 16,
  },
  tripStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  liveBadge: {
    backgroundColor: JasTipColors.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  liveBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5C4505',
  },
  tripNameText: {
    fontSize: 15,
    fontWeight: '700',
    color: JasTipColors.text,
  },
  checkinActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: JasTipColors.primary,
    height: 42,
    borderRadius: 10,
    marginTop: 12,
  },
  checkinActionBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  timelineSection: {
    paddingHorizontal: 16,
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: JasTipColors.text,
    marginBottom: 12,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  timelineLineContainer: {
    alignItems: 'center',
    width: 24,
    marginRight: 10,
  },
  timelineNode: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#B5CCD8',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  timelineNodeNew: {
    backgroundColor: JasTipColors.primary,
  },
  timelineLine: {
    width: 2,
    height: 60,
    backgroundColor: '#D4E3EB',
  },
  checkinCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2ECF2',
    marginBottom: 10,
  },
  checkinHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selfieAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 10,
  },
  selfieAvatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  locationTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: JasTipColors.text,
  },
  checkinTime: {
    fontSize: 11,
    color: JasTipColors.textSecondary,
    marginTop: 2,
  },
  newBadge: {
    backgroundColor: JasTipColors.accent,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#5C4505',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#D5E1E8',
    borderRadius: 2,
    marginBottom: 14,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: JasTipColors.text,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0F5F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfieBox: {
    width: '100%',
    height: 190,
    borderRadius: 16,
    backgroundColor: '#EDF4F8',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  selfieImage: {
    width: '100%',
    height: '100%',
  },
  webcamWrapper: {
    width: '100%',
    height: '100%',
    position: 'relative',
    backgroundColor: '#000000',
    borderRadius: 16,
    overflow: 'hidden',
  },
  snapPhotoButton: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  snapPhotoText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  selfieBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  selfieBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2B9A66',
  },
  selfieActionButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  cameraOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D0DFE8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  cameraOptionBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: JasTipColors.primary,
  },
  selfiePlaceholder: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  selfiePrompt: {
    fontSize: 12,
    color: JasTipColors.primary,
    fontWeight: '600',
    marginTop: 8,
  },
  storeInputContainer: {
    width: '100%',
    marginBottom: 12,
  },
  storeInputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: JasTipColors.text,
    marginBottom: 6,
  },
  storeInputField: {
    height: 44,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 14,
    fontWeight: '600',
    color: JasTipColors.text,
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  suggestionChip: {
    backgroundColor: '#EEF5F9',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#D8E5ED',
  },
  suggestionChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: JasTipColors.primary,
  },
  gpsCoordLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
    marginBottom: 2,
  },
  gpsInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FBFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2ECF2',
    width: '100%',
    marginBottom: 16,
  },
  locationInput: {
    fontSize: 14,
    fontWeight: '700',
    color: JasTipColors.text,
    padding: 0,
    marginBottom: 2,
  },
  coordsText: {
    fontSize: 11,
    color: JasTipColors.textSecondary,
  },
  gpsPill: {
    backgroundColor: JasTipColors.accent,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  gpsPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5C4505',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  retakeBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  retakeBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  submitCheckinBtn: {
    flex: 2,
    height: 44,
    borderRadius: 12,
    backgroundColor: JasTipColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitCheckinBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5C4505',
  },
});
