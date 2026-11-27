import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { EDITORIAL_ASSETS } from './src/assets';
import { AppHeader } from './src/components/AppHeader';
import { BottomDockNav } from './src/components/BottomDockNav';
import { EmptyStateView } from './src/components/UiPrimitives';
import { initStorage } from './src/db/storage';
import { AuthScreen } from './src/screens/AuthScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { COLORS } from './src/theme/tokens';

const Stack = createNativeStackNavigator();

/**
 * Layar transisi sementara untuk rute Fase 3 & 4 agar pengujian AuthScreen & DashboardScreen
 * di Expo Go berjalan mulus tanpa error saat pengguna mengetuk tab/pintasan lain.
 */
const createPhasePreviewScreen = (title, activeTab) => {
  return function PhasePreviewScreen({ navigation }) {
    return (
      <View style={styles.previewRoot}>
        <AppHeader
          title={title}
          subtitle="Sedang disiapkan"
          onBack={() => navigation.navigate('Dashboard')}
        />
        <View style={styles.previewCenter}>
          <EmptyStateView
            imageSource={EDITORIAL_ASSETS.emptyLedger}
            title={`Halaman ${title}`}
            description="Halaman ini akan segera hadir pada tahap berikutnya. Kembali ke Beranda untuk melanjutkan."
            actionLabel="Kembali ke Beranda"
            onAction={() => navigation.navigate('Dashboard')}
          />
        </View>
        {activeTab ? <BottomDockNav activeTab={activeTab} navigation={navigation} /> : null}
      </View>
    );
  };
};

const ConsignmentPlaceholder = createPhasePreviewScreen('Titip Jual Kantin', 'Consignment');
const PosPlaceholder = createPhasePreviewScreen('Kasir Lapak', 'Pos');
const HppPlaceholder = createPhasePreviewScreen('Katalog Resep & HPP', 'Hpp');
const RecipeEditorPlaceholder = createPhasePreviewScreen('Racik & Edit Resep', 'Hpp');
const ReceiptPlaceholder = createPhasePreviewScreen('Nota Digital', null);
const StockPlaceholder = createPhasePreviewScreen('Gudang Stok Bahan', 'Home');
const MarketShoppingPlaceholder = createPhasePreviewScreen('Belanja Subuh', 'Home');
const PartnerDirectoryPlaceholder = createPhasePreviewScreen('Direktori Mitra Kantin', 'Consignment');
const DebtLedgerPlaceholder = createPhasePreviewScreen('Buku Piutang', 'Consignment');
const FinanceReportPlaceholder = createPhasePreviewScreen('Laporan Laba', 'Settings');
const SettingsPlaceholder = createPhasePreviewScreen('Akun & Pengaturan Toko', 'Settings');

export default function App() {
  useEffect(() => {
    initStorage();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Auth"
          screenOptions={{
            headerShown: false,
            animation: 'fade_from_bottom',
            contentStyle: { backgroundColor: COLORS.bgCanvas },
          }}
        >
          <Stack.Screen name="Auth" component={AuthScreen} />
          <Stack.Screen name="Dashboard" component={DashboardScreen} />
          <Stack.Screen name="Consignment" component={ConsignmentPlaceholder} />
          <Stack.Screen name="Pos" component={PosPlaceholder} />
          <Stack.Screen name="Hpp" component={HppPlaceholder} />
          <Stack.Screen name="RecipeEditor" component={RecipeEditorPlaceholder} />
          <Stack.Screen name="Receipt" component={ReceiptPlaceholder} />
          <Stack.Screen name="Stock" component={StockPlaceholder} />
          <Stack.Screen name="MarketShopping" component={MarketShoppingPlaceholder} />
          <Stack.Screen name="PartnerDirectory" component={PartnerDirectoryPlaceholder} />
          <Stack.Screen name="DebtLedger" component={DebtLedgerPlaceholder} />
          <Stack.Screen name="FinanceReport" component={FinanceReportPlaceholder} />
          <Stack.Screen name="Settings" component={SettingsPlaceholder} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  previewRoot: {
    flex: 1,
    backgroundColor: COLORS.bgCanvas,
  },
  previewCenter: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 96,
  },
});
