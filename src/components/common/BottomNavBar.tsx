import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { JasTipColors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Href, useRouter, usePathname } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { USER_ROLES } from '@/constants/status';

export function BottomNavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { role } = useAuth();

  const isCatalogActive =
    (pathname === '/(main)' || pathname === '/(main)/' || pathname === '/') &&
    !pathname.includes('live') &&
    !pathname.includes('saldo') &&
    !pathname.includes('profile') &&
    !pathname.includes('orders') &&
    !pathname.includes('dashboard');

  return (
    <View style={styles.navContainer}>
      {/* Tab 1: Katalog */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => router.replace('/(main)' as Href)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={isCatalogActive ? 'grid' : 'grid-outline'}
          size={22}
          color={isCatalogActive ? JasTipColors.primary : JasTipColors.textMuted}
        />
      </TouchableOpacity>

      {/* Tab 2: Live Trip */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => router.replace('/(main)/live-trip' as Href)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={pathname.includes('live-trip') ? 'navigate' : 'navigate-outline'}
          size={23}
          color={pathname.includes('live-trip') ? JasTipColors.primary : JasTipColors.textMuted}
        />
      </TouchableOpacity>

      {/* Tab 3: Tengah (Dashboard Jastiper vs Pesanan Saya) */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => {
          if (role === USER_ROLES.JASTIPER) {
            router.replace('/(main)/dashboard-jastiper' as Href);
          } else {
            router.replace('/(main)/orders' as Href);
          }
        }}
        activeOpacity={0.7}
      >
        <Ionicons
          name={
            role === USER_ROLES.JASTIPER
              ? pathname.includes('dashboard')
                ? 'briefcase'
                : 'briefcase-outline'
              : pathname.includes('orders')
              ? 'receipt'
              : 'receipt-outline'
          }
          size={23}
          color={
            (role === USER_ROLES.JASTIPER && pathname.includes('dashboard')) ||
            (role === USER_ROLES.PENITIP && pathname.includes('orders'))
              ? JasTipColors.primary
              : JasTipColors.textMuted
          }
        />
      </TouchableOpacity>

      {/* Tab 4: Saldo */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => router.replace('/(main)/saldo' as Href)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={pathname.includes('saldo') ? 'wallet' : 'wallet-outline'}
          size={23}
          color={pathname.includes('saldo') ? JasTipColors.primary : JasTipColors.textMuted}
        />
      </TouchableOpacity>

      {/* Tab 5: Profil */}
      <TouchableOpacity
        style={styles.tabButton}
        onPress={() => router.replace('/(main)/profile' as Href)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={pathname.includes('profile') ? 'person' : 'person-outline'}
          size={23}
          color={pathname.includes('profile') ? JasTipColors.primary : JasTipColors.textMuted}
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  navContainer: {
    flexDirection: 'row',
    height: 58,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2ECF2',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
});
