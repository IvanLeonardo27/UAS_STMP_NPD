import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Alert,
  Platform,
} from 'react-native';
import { JasTipColors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { getErrorMessage } from '@/utils/error';

interface ImagePickerSheetProps {
  visible: boolean;
  onClose: () => void;
  onImageSelected: (base64: string, uri: string) => void;
}

export function ImagePickerSheet({ visible, onClose, onImageSelected }: ImagePickerSheetProps) {
  const [webCameraActive, setWebCameraActive] = useState(false);
  const webVideoRef = useRef<HTMLVideoElement | null>(null);
  const webStreamRef = useRef<MediaStream | null>(null);

  const stopWebStream = () => {
    if (webStreamRef.current) {
      webStreamRef.current.getTracks().forEach((track) => track.stop());
      webStreamRef.current = null;
    }
  };

  const stopWebCamera = () => {
    stopWebStream();
    setWebCameraActive(false);
  };

  const handleClose = () => {
    stopWebCamera();
    onClose();
  };

  useEffect(() => {
    if (!visible) {
      stopWebStream();
    }
    return () => {
      stopWebStream();
    };
  }, [visible]);

  const startWebCamera = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      window.alert('Browser ini tidak mendukung akses kamera langsung. Silakan pilih foto dari Galeri.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      webStreamRef.current = stream;
      setWebCameraActive(true);
      setTimeout(() => {
        if (webVideoRef.current) {
          webVideoRef.current.srcObject = stream;
          webVideoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch {
      window.alert('Izin kamera ditolak atau kamera tidak tersedia di perangkat ini.');
    }
  };

  const captureWebPhoto = () => {
    const video = webVideoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      window.alert('Kamera belum siap, tunggu sebentar.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
      const base64 = dataUrl.split(',')[1] || '';
      stopWebCamera();
      onImageSelected(base64, dataUrl);
      onClose();
    }
  };

  const pickFromCamera = async () => {
    if (Platform.OS === 'web') {
      await startWebCamera();
      return;
    }
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin kamera untuk mengambil foto.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 4],
        quality: 0.6,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        onImageSelected(asset.base64 || '', asset.uri);
        onClose();
      }
    } catch (error: unknown) {
      console.warn('Camera error:', getErrorMessage(error, 'Camera failure'));
      Alert.alert('Error', 'Gagal membuka kamera.');
    }
  };

  const pickFromGallery = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin galeri untuk memilih foto.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 4],
        quality: 0.6,
        base64: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        onImageSelected(asset.base64 || '', asset.uri);
        onClose();
      }
    } catch (error: unknown) {
      console.warn('Gallery error:', getErrorMessage(error, 'Gallery failure'));
      Alert.alert('Error', 'Gagal membuka galeri.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sheetContainer}>
              <View style={styles.handleBar} />
              <Text style={styles.sheetTitle}>
                {webCameraActive ? 'Ambil foto dengan kamera' : 'Ambil foto dari'}
              </Text>

              {webCameraActive && Platform.OS === 'web' ? (
                <View style={styles.webCamWrapper}>
                  <video
                    ref={webVideoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{
                      width: '100%',
                      maxHeight: 260,
                      borderRadius: 12,
                      backgroundColor: '#000',
                      objectFit: 'cover',
                      marginBottom: 14,
                    }}
                  />
                  <TouchableOpacity style={styles.primaryOptionButton} onPress={captureWebPhoto}>
                    <Ionicons name="camera" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.primaryOptionText}>Ambil Foto</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.cancelButton} onPress={stopWebCamera}>
                    <Text style={styles.cancelText}>Kembali</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <TouchableOpacity style={styles.primaryOptionButton} onPress={pickFromCamera}>
                    <Ionicons name="camera-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                    <Text style={styles.primaryOptionText}>Kamera</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.accentOptionButton} onPress={pickFromGallery}>
                    <Ionicons name="images-outline" size={20} color="#5C4505" style={{ marginRight: 8 }} />
                    <Text style={styles.accentOptionText}>Galeri</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
                    <Text style={styles.cancelText}>Batal</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
    alignItems: 'center',
  },
  handleBar: {
    width: 44,
    height: 5,
    backgroundColor: '#D0DCE3',
    borderRadius: 3,
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: JasTipColors.text,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  primaryOptionButton: {
    width: '100%',
    backgroundColor: JasTipColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  primaryOptionText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  accentOptionButton: {
    width: '100%',
    backgroundColor: JasTipColors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  accentOptionText: {
    color: '#5C4505',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 10,
    marginTop: 4,
  },
  cancelText: {
    color: JasTipColors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  webCamWrapper: {
    width: '100%',
    alignItems: 'center',
  },
});
