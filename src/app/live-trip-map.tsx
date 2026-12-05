import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Platform,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { WebView } from 'react-native-webview';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { Trip, TripCheckin } from '@/types/jastip';
import { api } from '@/services/api';
import { DEFAULT_MAP_COORDINATES } from '@/constants/appConfig';
import { getErrorMessage } from '@/utils/error';

export default function LiveTripMapScreen() {
  const { tripId, namaTrip, jastiperNama } = useLocalSearchParams<{
    tripId: string;
    namaTrip?: string;
    jastiperNama?: string;
  }>();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [checkins, setCheckins] = useState<TripCheckin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadMapData = useCallback(async () => {
    if (!tripId) return;
    try {
      const numericTripId = Number(tripId);
      const [tripDetail, checkinList] = await Promise.all([
        api.getTripDetail(numericTripId),
        api.getCheckins(numericTripId),
      ]);
      setTrip(tripDetail);
      setCheckins(checkinList);
    } catch (error: unknown) {
      console.warn('Gagal memuat peta check-in:', getErrorMessage(error, 'Map load error'));
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [tripId]);

  useFocusEffect(
    useCallback(() => {
      loadMapData();
    }, [loadMapData])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadMapData();
  };

  const renderInteractiveMap = () => {
    const centerLat = checkins.length > 0 ? checkins[0].latitude : DEFAULT_MAP_COORDINATES.latitude;
    const centerLng = checkins.length > 0 ? checkins[0].longitude : DEFAULT_MAP_COORDINATES.longitude;

    const markersJs = checkins
      .map((checkinItem) => {
        const isNew = checkinItem.is_new ? 'pin-new' : '';
        const escapedLocation = checkinItem.nama_lokasi.replace(/'/g, "\\'");
        const checkinTime = checkinItem.waktu_checkin || '';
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
            marker.bindPopup('<div class="popup-box"><div class="popup-title">${escapedLocation}</div><div class="popup-time">🕒 ${checkinTime}</div></div>');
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
        key: `map-web-${checkins.length}-${centerLat}-${centerLng}`,
        srcDoc: htmlContent,
        title: 'Live Trip Tracking Map',
        style: { width: '100%', height: '100%', border: 'none' },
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
      <View style={styles.container}>
        <HeaderBar title="Tracking Live Trip" showBack />
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={JasTipColors.primary} />
        </View>
      </View>
    );
  }

  const resolvedTripName = trip?.nama_trip || namaTrip || 'Live Trip';
  const resolvedJastiperName = trip?.jastiper_nama || jastiperNama || 'Jastiper';

  return (
    <View style={styles.container}>
      <HeaderBar title="Tracking Live Trip" showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.mapContainer}>
          {renderInteractiveMap()}
          <View style={styles.liveIndicator}>
            <View style={styles.liveBlinker} />
            <Text style={styles.liveIndicatorText}>GPS LIVE · REAL MAP</Text>
          </View>
        </View>

        <View style={styles.tripHeaderCard}>
          <View style={styles.tripBadgeRow}>
            <View style={styles.liveBadge}>
              <Text style={styles.liveBadgeText}>{trip?.status || 'Live'}</Text>
            </View>
            <Text style={styles.tripTitle}>{resolvedTripName}</Text>
          </View>
          <Text style={styles.jastiperInfo}>
            Jastiper: {resolvedJastiperName}
            {trip?.lokasi_tujuan ? ` · ${trip.lokasi_tujuan}` : ''}
          </Text>
        </View>

        <View style={styles.timelineSection}>
          <Text style={styles.sectionHeading}>
            Riwayat Check-in &amp; Selfie ({checkins.length})
          </Text>

          {checkins.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="location-outline" size={40} color={JasTipColors.textMuted} />
              <Text style={styles.emptyTitle}>Belum ada check-in lokasi</Text>
              <Text style={styles.emptySub}>
                Jastiper belum mengirimkan check-in GPS dan foto selfie untuk trip ini.
              </Text>
            </View>
          ) : (
            checkins.map((checkinItem, index) => (
              <View key={checkinItem.id} style={styles.timelineItem}>
                <View style={styles.timelineLineCol}>
                  <View style={[styles.timelineNode, checkinItem.is_new && styles.timelineNodeNew]} />
                  {index < checkins.length - 1 && <View style={styles.timelineLine} />}
                </View>

                <View style={styles.checkinCard}>
                  <View style={styles.checkinRow}>
                    {checkinItem.foto_selfie_url ? (
                      <Image source={{ uri: checkinItem.foto_selfie_url }} style={styles.selfieAvatar} />
                    ) : (
                      <View style={styles.selfiePlaceholder}>
                        <Ionicons name="camera" size={18} color={JasTipColors.primary} />
                      </View>
                    )}

                    <View style={{ flex: 1 }}>
                      <Text style={styles.locationName}>{checkinItem.nama_lokasi}</Text>
                      <Text style={styles.checkinMeta}>
                        Pukul {checkinItem.waktu_checkin} · {checkinItem.latitude.toFixed(4)},{' '}
                        {checkinItem.longitude.toFixed(4)}
                      </Text>
                    </View>

                    {checkinItem.is_new && (
                      <View style={styles.newBadge}>
                        <Text style={styles.newBadgeText}>Terbaru</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: JasTipColors.background },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scrollContent: { paddingBottom: 28 },
  mapContainer: {
    width: '100%',
    height: 270,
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
  },
  liveBlinker: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E53E3E' },
  liveIndicatorText: { fontSize: 10, fontWeight: '800', color: JasTipColors.text },
  tripHeaderCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -18,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2ECF2',
    marginBottom: 16,
  },
  tripBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liveBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  liveBadgeText: { fontSize: 11, fontWeight: '800', color: '#B91C1C' },
  tripTitle: { flex: 1, fontSize: 15, fontWeight: '800', color: JasTipColors.text },
  jastiperInfo: { fontSize: 12, color: JasTipColors.textSecondary, marginTop: 6 },
  timelineSection: { paddingHorizontal: 16 },
  sectionHeading: { fontSize: 14, fontWeight: '800', color: JasTipColors.text, marginBottom: 12 },
  timelineItem: { flexDirection: 'row', alignItems: 'flex-start' },
  timelineLineCol: { alignItems: 'center', width: 22, marginRight: 10 },
  timelineNode: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: JasTipColors.primary,
    marginTop: 14,
  },
  timelineNodeNew: { backgroundColor: '#E53935' },
  timelineLine: { width: 2, flex: 1, minHeight: 40, backgroundColor: '#CBDCE7', marginTop: 4 },
  checkinCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  checkinRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  selfieAvatar: { width: 48, height: 48, borderRadius: 10, backgroundColor: '#EDF4F8' },
  selfiePlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationName: { fontSize: 13, fontWeight: '700', color: JasTipColors.text },
  checkinMeta: { fontSize: 11, color: JasTipColors.textSecondary, marginTop: 3 },
  newBadge: { backgroundColor: '#FEE2E2', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  newBadgeText: { fontSize: 10, fontWeight: '700', color: '#B91C1C' },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2ECF2',
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: JasTipColors.text, marginTop: 10 },
  emptySub: { fontSize: 12, color: JasTipColors.textSecondary, textAlign: 'center', marginTop: 4 },
});
