import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { JasTipColors } from '@/constants/theme';
import { HeaderBar } from '@/components/common/HeaderBar';
import { BottomNavBar } from '@/components/common/BottomNavBar';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { Href, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { UserRole } from '@/types/jastip';
import { USER_ROLES } from '@/constants/status';
import { getErrorMessage } from '@/utils/error';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, role, logout, switchRole, updateProfile } = useAuth();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [editedName, setEditedName] = useState(user?.nama ?? '');
  const [isSwitchingRole, setIsSwitchingRole] = useState(false);
  const [averageRating, setAverageRating] = useState('5.0');
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    if (!user || user.role !== USER_ROLES.JASTIPER) return;
    let isMounted = true;
    (async () => {
      try {
        const reviews = await api.getReviews(user.id);
        if (!isMounted) return;
        setReviewCount(reviews.length);
        if (reviews.length > 0) {
          const calculatedAverage = (
            reviews.reduce((sum, reviewItem) => sum + reviewItem.rating, 0) / reviews.length
          ).toFixed(1);
          setAverageRating(calculatedAverage);
        }
      } catch {
        // Pertahankan nilai default jika gagal memuat ulasan
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleLogout = () => {
    setLogoutModalVisible(true);
  };

  const confirmLogout = async () => {
    try {
      setLogoutModalVisible(false);
      await logout();
      router.replace('/(auth)/login' as Href);
    } catch (error: unknown) {
      console.warn('Logout error:', getErrorMessage(error, 'Failed to logout'));
      router.replace('/(auth)/login' as Href);
    }
  };

  const handleSwitchRole = async (nextRole: UserRole) => {
    if (nextRole === currentRole || isSwitchingRole) return;
    setIsSwitchingRole(true);
    try {
      await switchRole(nextRole);
      const message = `Peran aktif berhasil diganti menjadi ${nextRole}.`;
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Peran Diperbarui', message);
      }
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Gagal mengganti peran akun.');
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Gagal', message);
      }
    } finally {
      setIsSwitchingRole(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    try {
      await updateProfile(editedName);
      setEditModalVisible(false);
      if (Platform.OS === 'web') {
        window.alert('Data akun berhasil diperbarui.');
      } else {
        Alert.alert('Sukses', 'Data akun berhasil diperbarui.');
      }
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Gagal memperbarui profil.');
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Gagal', message);
      }
    }
  };

  const displayName = user?.nama ?? 'Pengguna';
  const displayEmail = user?.email ?? '-';
  const displayInitial = displayName ? displayName.charAt(0).toUpperCase() : 'U';
  const formattedSaldo = user ? `Rp ${Number(user.saldo).toLocaleString('id-ID')}` : 'Rp 0';
  const currentRole: UserRole = user ? user.role : role;

  return (
    <View style={styles.container}>
      <HeaderBar title="Profil" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* User Card */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarInitial}>{displayInitial}</Text>
          </View>
          <Text style={styles.profileName}>{displayName}</Text>
          <Text style={styles.profileEmail}>{displayEmail}</Text>
        </View>

        {/* Peran Aktif Card (Dapat Diganti Penitip <-> Jastiper sesuai Rubrik A) */}
        <View style={styles.sectionCard}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardHeading}>Peran aktif</Text>
            <View style={styles.patenTag}>
              <Ionicons name="swap-horizontal" size={12} color="#0D4B68" />
              <Text style={styles.patenTagText}>Bisa Ganti Peran</Text>
            </View>
          </View>

          <View style={styles.roleSwitchWrapper}>
            <TouchableOpacity
              style={[
                styles.roleSwitchBtn,
                currentRole === USER_ROLES.PENITIP
                  ? styles.roleSwitchBtnActive
                  : styles.roleSwitchBtnInactive,
              ]}
              onPress={() => handleSwitchRole(USER_ROLES.PENITIP)}
              disabled={isSwitchingRole}
              activeOpacity={0.8}
            >
              <Ionicons
                name="bag-handle-outline"
                size={16}
                color={currentRole === USER_ROLES.PENITIP ? '#FFFFFF' : JasTipColors.textSecondary}
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.roleSwitchText,
                  currentRole === USER_ROLES.PENITIP && styles.roleSwitchTextActive,
                ]}
              >
                {USER_ROLES.PENITIP}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.roleSwitchBtn,
                currentRole === USER_ROLES.JASTIPER
                  ? styles.roleSwitchBtnActive
                  : styles.roleSwitchBtnInactive,
              ]}
              onPress={() => handleSwitchRole(USER_ROLES.JASTIPER)}
              disabled={isSwitchingRole}
              activeOpacity={0.8}
            >
              <Ionicons
                name="airplane-outline"
                size={16}
                color={currentRole === USER_ROLES.JASTIPER ? '#FFFFFF' : JasTipColors.textSecondary}
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.roleSwitchText,
                  currentRole === USER_ROLES.JASTIPER && styles.roleSwitchTextActive,
                ]}
              >
                {USER_ROLES.JASTIPER}
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.roleHelperText}>
            Satu akun dapat berperan sebagai Penitip maupun Jastiper. Ketuk tombol di atas untuk berpindah peran.
          </Text>
        </View>

        {/* Menu Items Card */}
        <View style={styles.menuCard}>
          {/* Ulasan & Rating Jastiper Item */}
          {currentRole === USER_ROLES.JASTIPER && (
            <>
              <TouchableOpacity
                style={styles.menuRow}
                onPress={() => router.push('/(main)/dashboard-jastiper' as Href)}
                activeOpacity={0.7}
              >
                <View style={[styles.menuIconBox, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="star" size={20} color="#D97706" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.menuLabel}>Ulasan & Rating Pembeli</Text>
                  <Text style={{ fontSize: 11, color: '#D97706', fontWeight: '700', marginTop: 2 }}>
                    ⭐ {averageRating} · {reviewCount} ulasan pembeli
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={JasTipColors.textMuted} />
              </TouchableOpacity>
              <View style={styles.menuDivider} />
            </>
          )}

          {/* Saldo Item */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => router.push('/(main)/saldo' as Href)}
          >
            <View style={styles.menuIconBox}>
              <Ionicons name="wallet-outline" size={20} color={JasTipColors.primary} />
            </View>
            <Text style={styles.menuLabel}>Saldo</Text>
            <Text style={styles.menuValue}>{formattedSaldo}</Text>
            <Ionicons name="chevron-forward" size={18} color={JasTipColors.textMuted} />
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {/* Ubah Data Akun Item */}
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => {
              setEditedName(user?.nama ?? '');
              setEditModalVisible(true);
            }}
          >
            <View style={styles.menuIconBox}>
              <Ionicons name="person-circle-outline" size={20} color={JasTipColors.primary} />
            </View>
            <Text style={styles.menuLabel}>Ubah data akun</Text>
            <Ionicons name="chevron-forward" size={18} color={JasTipColors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Tombol Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
          <Ionicons name="log-out-outline" size={18} color="#D9383A" style={{ marginRight: 8 }} />
          <Text style={styles.logoutButtonText}>Keluar</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal Edit Data Akun */}
      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Ubah Data Akun</Text>
            <Text style={styles.fieldLabel}>Nama Lengkap</Text>
            <TextInput
              style={styles.inputField}
              value={editedName}
              onChangeText={setEditedName}
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalSaveBtn}
                onPress={handleSaveProfile}
              >
                <Text style={styles.modalSaveText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Konfirmasi Logout (Kompatibel Web & Mobile) */}
      <Modal visible={logoutModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.logoutModalIconBox}>
              <Ionicons name="log-out-outline" size={32} color="#D9383A" />
            </View>
            <Text style={styles.modalTitleCentered}>Konfirmasi Keluar</Text>
            <Text style={styles.logoutModalDesc}>
              Apakah kamu yakin ingin keluar dari akun JasTipGo?
            </Text>

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setLogoutModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalLogoutConfirmBtn}
                onPress={confirmLogout}
                activeOpacity={0.8}
              >
                <Text style={styles.modalLogoutConfirmText}>Keluar</Text>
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
    padding: 16,
    paddingBottom: 24,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: JasTipColors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarInitial: {
    fontSize: 28,
    fontWeight: '800',
    color: '#5C4505',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '800',
    color: JasTipColors.text,
  },
  profileEmail: {
    fontSize: 13,
    color: JasTipColors.textSecondary,
    marginTop: 2,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2ECF2',
    marginBottom: 16,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  cardHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: JasTipColors.text,
  },
  patenTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E6F3F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
  },
  patenTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0D4B68',
  },
  roleSwitchWrapper: {
    flexDirection: 'row',
    backgroundColor: '#EDF3F7',
    borderRadius: 12,
    padding: 4,
  },
  roleSwitchBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 10,
  },
  roleSwitchBtnActive: {
    backgroundColor: JasTipColors.primary,
  },
  roleSwitchBtnInactive: {
    backgroundColor: 'transparent',
  },
  roleSwitchText: {
    fontSize: 13,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
  },
  roleSwitchTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  roleHelperText: {
    fontSize: 11,
    color: JasTipColors.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
  menuCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E2ECF2',
    marginBottom: 20,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  menuIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EDF4F8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: JasTipColors.text,
  },
  menuValue: {
    fontSize: 14,
    fontWeight: '700',
    color: JasTipColors.primary,
    marginRight: 6,
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#F0F5F8',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#F3B5B6',
    backgroundColor: '#FFF7F7',
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#D9383A',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: JasTipColors.text,
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: JasTipColors.textSecondary,
    marginBottom: 6,
  },
  inputField: {
    height: 44,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 18,
    color: JasTipColors.text,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D8E5ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 13,
    color: JasTipColors.textSecondary,
    fontWeight: '600',
  },
  modalSaveBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: JasTipColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  logoutModalIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF0F0',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalTitleCentered: {
    fontSize: 17,
    fontWeight: '800',
    color: JasTipColors.text,
    textAlign: 'center',
    marginBottom: 6,
  },
  logoutModalDesc: {
    fontSize: 13,
    color: JasTipColors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
  },
  modalLogoutConfirmBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#D9383A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalLogoutConfirmText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
