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

import { BottomDockNav, TAB_ROUTE_TO_KEY } from './src/components/BottomDockNav';
import { getBootSession, initStorage } from './src/db/storage';
import { AuthScreen } from './src/screens/AuthScreen';
import { ConsignmentScreen } from './src/screens/ConsignmentScreen';
import { DashboardScreen } from './src/screens/DashboardScreen';
import { DebtLedgerScreen } from './src/screens/DebtLedgerScreen';
import { FinanceReportScreen } from './src/screens/FinanceReportScreen';
import { HppScreen } from './src/screens/HppScreen';
import { MarketShoppingScreen } from './src/screens/MarketShoppingScreen';
import { PartnerDirectoryScreen } from './src/screens/PartnerDirectoryScreen';
import { PosScreen } from './src/screens/PosScreen';
import { ReceiptScreen } from './src/screens/ReceiptScreen';
import { RecipeEditorScreen } from './src/screens/RecipeEditorScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ShopSetupScreen } from './src/screens/ShopSetupScreen';
import { StockScreen } from './src/screens/StockScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { COLORS } from './src/theme/tokens';

const Stack = createNativeStackNavigator();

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
  const [bootReady, setBootReady] = useState(false);
  const [initialRoute, setInitialRoute] = useState('Welcome');
  const [currentRouteName, setCurrentRouteName] = useState('Welcome');

  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        await initStorage();
        const session = await getBootSession();
        if (active) {
          const targetRoute = session?.initialRoute || 'Welcome';
          setInitialRoute(targetRoute);
          setCurrentRouteName(targetRoute);
          setBootReady(true);
        }
      } catch {
        if (active) {
          setInitialRoute('Welcome');
          setCurrentRouteName('Welcome');
          setBootReady(true);
        }
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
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

  if ((!fontsLoaded && !fontError) || !bootReady) {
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
            initialRouteName={initialRoute}
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: COLORS.bgCanvas },
            }}
          >
            {/* Onboarding, Pendaftaran Toko Baru & Keamanan */}
            <Stack.Screen
              name="Welcome"
              component={WelcomeScreen}
              options={{ animation: 'fade' }}
            />
            <Stack.Screen
              name="ShopSetup"
              component={ShopSetupScreen}
              options={{ animation: 'slide_from_right', animationDuration: 240 }}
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
              component={ConsignmentScreen}
              options={tabTransitionOptions}
            />
            <Stack.Screen
              name="Pos"
              component={PosScreen}
              options={tabTransitionOptions}
            />
            <Stack.Screen
              name="Hpp"
              component={HppScreen}
              options={tabTransitionOptions}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={tabTransitionOptions}
            />

            {/* Layar Detail & Operasional Sekunder — Meluncur Halus dari Bawah */}
            <Stack.Screen
              name="RecipeEditor"
              component={RecipeEditorScreen}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="Receipt"
              component={ReceiptScreen}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="Stock"
              component={StockScreen}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="MarketShopping"
              component={MarketShoppingScreen}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="PartnerDirectory"
              component={PartnerDirectoryScreen}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="DebtLedger"
              component={DebtLedgerScreen}
              options={detailSlideUpOptions}
            />
            <Stack.Screen
              name="FinanceReport"
              component={FinanceReportScreen}
              options={detailSlideUpOptions}
            />
          </Stack.Navigator>
        </NavigationContainer>

        {/* Persistent Floating Pill Dock Frosted Glass dengan Spring Sliding Indicator 60fps */}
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
});
