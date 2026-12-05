import React, { useState } from 'react';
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
import { Href, useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/context/AuthContext';
import {
  APP_CATEGORIES,
  DEFAULT_FALLBACK_ITEM_STOCK,
  DEFAULT_ITEM_STOCK,
  PLACEHOLDER_IMAGE_URLS,
} from '@/constants/appConfig';
import { getErrorMessage } from '@/utils/error';

const ALL_CATEGORIES = [...APP_CATEGORIES];

const parseInitialCategories = (rawCategories?: string): string[] => {
  if (!rawCategories) return [APP_CATEGORIES[0]];
  try {
    const parsed: unknown = JSON.parse(rawCategories);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((value) => String(value));
    }
  } catch {
    // Abaikan jika parameter bukan JSON valid
  }
  return [APP_CATEGORIES[0]];
};

export default function ItemFormScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams<{
    tripId?: string;
    namaTrip?: string;
    itemId?: string;
    namaBarang?: string;
    harga?: string;
    stok?: string;
    deskripsi?: string;
    fotoUrl?: string;
    categories?: string;
    from?: string;
  }>();

  const [itemName, setItemName] = useState(params.namaBarang || '');
  const [priceText, setPriceText] = useState(params.harga || '');
  const [stockText, setStockText] = useState(params.stok || String(DEFAULT_ITEM_STOCK));
  const [description, setDescription] = useState(params.deskripsi || '');
  const [photoUrl, setPhotoUrl] = useState(params.fotoUrl || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    parseInitialCategories(params.categories)
  );
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingImageBase64, setPendingImageBase64] = useState<string | null>(null);

  const toggleCategory = (categoryName: string) => {
    setSelectedCategories((prevCategories) =>
      prevCategories.includes(categoryName)
        ? prevCategories.filter((existing) => existing !== categoryName)
        : [...prevCategories, categoryName]
    );
  };

  const handleImageSelected = (base64Data: string, localUri: string) => {
    setPhotoUrl(localUri);
    setPendingImageBase64(base64Data || null);
  };

  const handleSave = async () => {
    if (!itemName.trim()) {
      Alert.alert('Perhatian', 'Nama barang wajib diisi.');
      return;
    }
    const parsedPrice = Number(priceText.replace(/[^0-9]/g, ''));
    const parsedStock = Number(stockText.replace(/[^0-9]/g, ''));

    if (!parsedPrice || parsedPrice <= 0) {
      Alert.alert('Perhatian', 'Harga barang tidak valid.');
      return;
    }

    setIsSaving(true);
    try {
      const existingItemId = params.itemId ? Number(params.itemId) : undefined;
      const categoriesToSave = selectedCategories.length > 0 ? selectedCategories : [APP_CATEGORIES[0]];
      const safeInitialPhoto =
        photoUrl && !photoUrl.startsWith('blob:') && !photoUrl.startsWith('file:')
          ? photoUrl
          : PLACEHOLDER_IMAGE_URLS.item;

      if (pendingImageBase64 && existingItemId) {
        const uploadedUrl = await api.uploadBase64Image(String(existingItemId), pendingImageBase64);
        await api.saveItem({
          id: existingItemId,
          trip_id: params.tripId ? Number(params.tripId) : undefined,
          nama_trip: params.namaTrip,
          nama_barang: itemName.trim(),
          harga: parsedPrice,
          stok: parsedStock || DEFAULT_FALLBACK_ITEM_STOCK,
          deskripsi: description.trim(),
          foto_url: uploadedUrl,
          category_list: categoriesToSave,
          jastiper_id: user?.id,
          jastiper_nama: user?.nama,
        });
      } else {
        const savedItem = await api.saveItem({
          id: existingItemId,
          trip_id: params.tripId ? Number(params.tripId) : undefined,
          nama_trip: params.namaTrip,
          nama_barang: itemName.trim(),
          harga: parsedPrice,
          stok: parsedStock || DEFAULT_FALLBACK_ITEM_STOCK,
          deskripsi: description.trim(),
          foto_url: safeInitialPhoto,
          category_list: categoriesToSave,
          jastiper_id: user?.id,
          jastiper_nama: user?.nama,
        });

        if (pendingImageBase64) {
          const uploadedUrl = await api.uploadBase64Image(String(savedItem.id), pendingImageBase64);
          await api.saveItem({
            ...savedItem,
            id: savedItem.id,
            foto_url: uploadedUrl,
            category_list: categoriesToSave,
          });
        }
      }

      if (Platform.OS === 'web') {
        window.alert('Barang berhasil disimpan dan ditambahkan ke trip.');
        if (params.from === 'edit-trip' || params.from === 'open-trip' || params.from === 'jastiper-trip') {
          router.back();
        } else {
          router.replace('/(main)' as Href);
        }
      } else {
        Alert.alert('Berhasil', 'Barang berhasil disimpan dan ditambahkan ke trip.', [
          {
            text: 'OK',
            onPress: () => {
              if (params.from === 'edit-trip' || params.from === 'open-trip' || params.from === 'jastiper-trip') {
                router.back();
              } else {
                router.replace('/(main)' as Href);
              }
            },
          },
        ]);
      }
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Gagal menyimpan barang.');
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Gagal', message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!params.itemId) return;
    const itemIdToDelete = Number(params.itemId);

    const executeDelete = async () => {
      try {
        await api.deleteItem(itemIdToDelete);
        if (Platform.OS === 'web') {
          window.alert('Barang berhasil dihapus.');
        }
        if (params.from === 'edit-trip' || params.from === 'open-trip' || params.from === 'jastiper-trip') {
          router.back();
        } else {
          router.replace('/(main)' as Href);
        }
      } catch (error: unknown) {
        const message = getErrorMessage(error, 'Gagal menghapus barang.');
        if (Platform.OS === 'web') window.alert(message);
        else Alert.alert('Gagal', message);
      }
    };

    if (Platform.OS === 'web') {
      const isConfirmed = window.confirm('Apakah kamu yakin ingin menghapus barang ini dari katalog?');
      if (isConfirmed) {
        await executeDelete();
      }
      return;
    }

    Alert.alert('Hapus Barang', 'Apakah kamu yakin ingin menghapus barang ini dari katalog?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: executeDelete },
    ]);
  };

  return (
    <View style={styles.container}>
      <HeaderBar title={params.itemId ? 'Edit Barang' : 'Tambah Barang'} showBack />

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Upload Foto Box (Dashed Area) */}
        <TouchableOpacity
          style={styles.dashedUploadBox}
          onPress={() => setIsPickerVisible(true)}
          activeOpacity={0.8}
        >
          {photoUrl ? (
            <Image source={{ uri: photoUrl }} style={styles.previewImage} resizeMode="cover" />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Ionicons name="camera-outline" size={32} color={JasTipColors.primary} style={{ marginBottom: 6 }} />
              <Text style={styles.uploadPromptText}>Pilih foto barang</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Form Inputs */}
        <View style={styles.formContainer}>
          <Text style={styles.fieldLabel}>Nama barang</Text>
          <TextInput
            style={styles.inputField}
            placeholder="mis. Tokyo Banana"
            placeholderTextColor={JasTipColors.textMuted}
            value={itemName}
            onChangeText={setItemName}
          />

          <View style={styles.rowTwoCols}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Harga (Rp)</Text>
              <TextInput
                style={styles.inputField}
                placeholder="85000"
                placeholderTextColor={JasTipColors.textMuted}
                value={priceText}
                onChangeText={setPriceText}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>Stok</Text>
              <TextInput
                style={styles.inputField}
                placeholder="12"
                placeholderTextColor={JasTipColors.textMuted}
                value={stockText}
                onChangeText={setStockText}
                keyboardType="numeric"
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Deskripsi</Text>
          <TextInput
            style={[styles.inputField, styles.textArea]}
            placeholder="Kue pisang lembut isi custard khas Tokyo..."
            placeholderTextColor={JasTipColors.textMuted}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />

          {/* Kategori Multi-Select */}
          <Text style={styles.fieldLabel}>Kategori (Dapat memilih lebih dari 1)</Text>
          <View style={styles.chipsWrap}>
            {ALL_CATEGORIES.map((categoryName) => {
              const isSelected = selectedCategories.includes(categoryName);
              return (
                <TouchableOpacity
                  key={categoryName}
                  style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
                  onPress={() => toggleCategory(categoryName)}
                >
                  <Text
                    style={[styles.categoryChipText, isSelected && styles.categoryChipTextActive]}
                  >
                    {categoryName}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Tombol Simpan */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={isSaving}
            activeOpacity={0.8}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Simpan barang</Text>
            )}
          </TouchableOpacity>

          {/* Tombol Hapus Barang (Jika Sedang Edit) */}
          {params.itemId && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDeleteItem}
              activeOpacity={0.8}
            >
              <Ionicons name="trash-outline" size={16} color="#D9383A" style={{ marginRight: 6 }} />
              <Text style={styles.deleteButtonText}>Hapus barang</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Modal Bottom Sheet Kamera vs Galeri */}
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
  dashedUploadBox: {
    width: '100%',
    height: 160,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#B0C9D7',
    borderStyle: 'dashed',
    backgroundColor: '#EDF5FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    alignItems: 'center',
  },
  uploadPromptText: {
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
    height: 80,
    textAlignVertical: 'top',
    paddingTop: 10,
  },
  rowTwoCols: {
    flexDirection: 'row',
    gap: 12,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  categoryChip: {
    backgroundColor: '#EDF4F8',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#D6E4ED',
  },
  categoryChipActive: {
    backgroundColor: JasTipColors.accent,
    borderColor: JasTipColors.accentDark,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  categoryChipTextActive: {
    color: '#5C4505',
    fontWeight: '700',
  },
  saveButton: {
    backgroundColor: JasTipColors.primary,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#F5B5B6',
    backgroundColor: '#FFF5F5',
    marginTop: 10,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D9383A',
  },
});
