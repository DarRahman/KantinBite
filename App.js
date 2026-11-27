import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { EDITORIAL_ASSETS } from './src/assets';
import { AppHeader } from './src/components/AppHeader';
import { BottomDockNav, TAB_ROUTE_TO_KEY } from './src/components/BottomDockNav';
import { EmptyStateView } from './src/components/UiPrimitives';
import { initStorage } from './src/db/storage';
import { AuthScreen } from './src/screens/AuthScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { COLORS } from './src/theme/tokens';

const Stack = createNativeStackNavigator();

/**
 * Layar transisi bersih untuk rute Fase 3 & 4 agar pengujian 3 layar awal
 * (WelcomeScreen, AuthScreen, DashboardScreen) & animasi perpindahan 5 tab berjalan mulus.
 */
const createPhasePreviewScreen = (title, isMainTab = false) => {
  return function PhasePreviewScreen({ navigation }) {
    return (
      <View style={styles.previewRoot}>
        <AppHeader
          title={title}
          subtitle="Tahap berikutnya"
          onBack={() =>
            navigation.navigate(
              'Dashboard',
              isMainTab ? { tabDirection: 'left' } : undefined
            )
          }
        />
        <View style={styles.previewCenter}>
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.emptyLedger}
            title={`Halaman ${title}`}
            description="Halaman ini segera hadir setelah tampilan 3 layar awal disetujui."
            actionLabel="Kembali ke Beranda"
            onAction={() =>
              navigation.navigate(
                'Dashboard',
                isMainTab ? { tabDirection: 'left' } : undefined
              )
            }
          />
        </View>
      </View>
    );
  };
};

const ConsignmentPlaceholder = createPhasePreviewScreen('Titip Jual Kantin', true);
const PosPlaceholder = createPhasePreviewScreen('Kasir Lapak', true);
const HppPlaceholder = createPhasePreviewScreen('Katalog Resep & HPP', true);
const SettingsPlaceholder = createPhasePreviewScreen('Akun & Pengaturan Toko', true);

const RecipeEditorPlaceholder = createPhasePreviewScreen('Racik & Edit Resep', false);
const ReceiptPlaceholder = createPhasePreviewScreen('Nota Digital', false);
const StockPlaceholder = createPhasePreviewScreen('Gudang Stok Bahan', false);
const MarketShoppingPlaceholder = createPhasePreviewScreen('Belanja Subuh', false);
const PartnerDirectoryPlaceholder = createPhasePreviewScreen('Direktori Mitra Kantin', false);
const DebtLedgerPlaceholder = createPhasePreviewScreen('Buku Piutang', false);
const FinanceReportPlaceholder = createPhasePreviewScreen('Laporan Laba', false);

const tabTransitionOptions = ({ route }) => {
  const dir = route?.params?.tabDirection;
  if (dir === 'left') {
    return { animation: 'slide_from_left', animationDuration: 240 };
  }
  if (dir === 'right') {
    return { animation: 'slide_from_right', animationDuration: 240 };
  }
  return { animation: 'fade_from_bottom', animationDuration: 220 };
};

const detailSlideUpOptions = {
  animation: 'slide_from_bottom',
  animationDuration: 260,
};

export default function App() {
  const navigationRef = useNavigationContainerRef();
  const [currentRouteName, setCurrentRouteName] = useState('Welcome');

  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    initStorage();
  }, []);

  const syncRoute = useCallback(() => {
    const route = navigationRef.getCurrentRoute();
    if (route && route.name) {
      setCurrentRouteName(route.name);
    }
  }, [navigationRef]);

  const handleSelectDockTab = useCallback(
    (targetRoute, tabDirection) => {
      if (navigationRef.isReady()) {
        navigationRef.navigate(targetRoute, { tabDirection });
      }
    },
    [navigationRef]
  );

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.loadingRoot}>
        <StatusBar style="dark" backgroundColor={COLORS.bgPure} />
        <ActivityIndicator size="large" color={COLORS.charcoal} />
      </View>
    );
  }

  const activeDockTab = TAB_ROUTE_TO_KEY[currentRouteName] || null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />
      <View style={styles.appShell}>
        <NavigationContainer
          ref={navigationRef}
          onReady={syncRoute}
          onStateChange={syncRoute}
        >
          <Stack.Navigator
            initialRouteName="Welcome"
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: COLORS.bgCanvas },
            }}
          >
            {/* Onboarding & Keamanan */}
            <Stack.Screen
              name="Welcome"
              component={WelcomeScreen}
              options={{ animation: 'fade' }}
            />
            <Stack.Screen
              name="Auth"
              component={AuthScreen}
              options={{ animation: 'slide_from_right', animationDuration: 240 }}
            />

            {/* 5 Tab Utama dengan Transisi Geser Kiri/Kanan Kontekstual */}
            <Stack.Screen
              name="Dashboard"
              component={DashboardScreen}
              options={tabTransitionOptions}
            />
            <Stack.Screen
              name="Consignment"
              component={ConsignmentPlaceholder}
              options={tabTransitionOptions}
            />
            <Stack.Screen
              name="Pos"
              component={PosPlaceholder}
              options={tabTransitionOptions}
            />
            <Stack.Screen
              name="Hpp"
              component={HppPlaceholder}
              options={tabTransitionOptions}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsPlaceholder}
              options={tabTransitionOptions}
            />

            {/* Layar Detail & Operasional Sekunder — Meluncur Halus dari Bawah */}
            <Stack.Screen
              name="RecipeEditor"
              component={RecipeEditorPlaceholder}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="Receipt"
              component={ReceiptPlaceholder}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="Stock"
              component={StockPlaceholder}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="MarketShopping"
              component={MarketShoppingPlaceholder}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="PartnerDirectory"
              component={PartnerDirectoryPlaceholder}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="DebtLedger"
              component={DebtLedgerPlaceholder}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="FinanceReport"
              component={FinanceReportPlaceholder}
              options={detailSlideUpOptions}
            />
          </Stack.Navigator>
        </NavigationContainer>

        {/* Persistent Floating Pill Dock dengan Spring Sliding Indicator 60fps */}
        {activeDockTab ? (
          <BottomDockNav
            activeTab={activeDockTab}
            onSelectTab={handleSelectDockTab}
          />
        ) : null}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  appShell: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  loadingRoot: {
    flex: 1,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewRoot: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  previewCenter: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 112,
  },
});
