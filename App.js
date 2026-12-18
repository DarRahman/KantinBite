import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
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
import { COLORS, FONT, RADIUS } from './src/theme/tokens';

const Stack = createNativeStackNavigator();
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const tabTransitionOptions = ({ route }) => {
  const dir = route?.params?.tabDirection;
  if (dir === 'left') {
    return { animation: 'slide_from_left', animationDuration: 180 };
  }
  if (dir === 'right') {
    return { animation: 'slide_from_right', animationDuration: 180 };
  }
  return { animation: 'fade_from_bottom', animationDuration: 170 };
};

const detailSlideUpOptions = {
  animation: 'slide_from_bottom',
  animationDuration: 240,
};

/**
 * BrandedBootSplash — Layar pembuka bermerek putih bersih dengan logo monogram KB
 * memantul lembut (spring pulse) lalu memudar halus masuk ke layar awal.
 */
const BrandedBootSplash = ({ ready, fontsLoaded, onFinished }) => {
  const fadeOut = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.76)).current;
  const ringScale = useRef(new Animated.Value(0.88)).current;
  const ringOpacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.spring(logoScale, {
      toValue: 1,
      tension: 88,
      friction: 7,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(ringScale, {
            toValue: 1.18,
            duration: 620,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(ringOpacity, {
            toValue: 0.08,
            duration: 620,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
        Animated.parallel([
          Animated.timing(ringScale, {
            toValue: 0.92,
            duration: 540,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(ringOpacity, {
            toValue: 0.3,
            duration: 540,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ])
    );
    pulseLoop.start();
    return () => pulseLoop.stop();
  }, [logoScale, ringOpacity, ringScale]);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      Animated.timing(fadeOut, {
        toValue: 0,
        duration: 280,
        useNativeDriver: USE_NATIVE_DRIVER,
      }).start(() => {
        onFinished();
      });
    }, 340);
    return () => clearTimeout(timer);
  }, [ready, fadeOut, onFinished]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.splashOverlay, { opacity: fadeOut }]}
    >
      <StatusBar style="dark" backgroundColor={COLORS.bgPure} />
      <View style={styles.splashCenter}>
        <Animated.View
          style={[
            styles.splashHalo,
            {
              opacity: ringOpacity,
              transform: [{ scale: ringScale }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.splashMonogram,
            { transform: [{ scale: logoScale }] },
          ]}
        >
          <Text
            style={[
              styles.splashMonogramText,
              fontsLoaded && { fontFamily: FONT.extraBold },
            ]}
          >
            KB
          </Text>
        </Animated.View>
        <Text
          style={[
            styles.splashBrandName,
            fontsLoaded && { fontFamily: FONT.bold },
          ]}
        >
          KantinBite
        </Text>
      </View>
    </Animated.View>
  );
};

export default function App() {
  const navigationRef = useNavigationContainerRef();
  const [bootReady, setBootReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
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
        setCurrentRouteName(targetRoute);
        navigationRef.navigate(targetRoute, { tabDirection });
      }
    },
    [navigationRef]
  );

  const appReady = (fontsLoaded || fontError) && bootReady;
  const activeDockTab = TAB_ROUTE_TO_KEY[currentRouteName] || null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor={COLORS.bgCanvas} />
      <View style={styles.appShell}>
        {appReady ? (
          <>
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

            {activeDockTab ? (
              <BottomDockNav
                activeTab={activeDockTab}
                onSelectTab={handleSelectDockTab}
              />
            ) : null}
          </>
        ) : null}

        {!splashDone ? (
          <BrandedBootSplash
            ready={Boolean(appReady)}
            fontsLoaded={Boolean(fontsLoaded)}
            onFinished={() => setSplashDone(true)}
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
  splashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.bgPure,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  splashCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashHalo: {
    position: 'absolute',
    width: 108,
    height: 108,
    borderRadius: 34,
    backgroundColor: COLORS.accentPandanSoft,
    top: -16,
  },
  splashMonogram: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: COLORS.accentPandan,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  splashMonogramText: {
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -1,
    color: COLORS.inkInverse,
  },
  splashBrandName: {
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: -0.3,
    color: COLORS.inkPrimary,
  },
});
