import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';

import { useApp } from '../store/AppContext';
import { Text } from '../components/ui';
import { colors } from '../theme';
import type { MainTabsParamList, RootStackParamList } from '../types';
import { ProfileScreen, OrderTrackingScreen, OrdersScreen } from '../screens/AccountScreens';
import { CartScreen, CheckoutScreen, OrderSuccessScreen, ProductScreen } from '../screens/CommerceScreens';
import { HomeScreen, SearchScreen } from '../screens/DiscoveryScreens';
import { AuthScreen, OnboardingScreen } from '../screens/EntryScreens';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<MainTabsParamList>();

const tabIcons: Record<keyof MainTabsParamList, keyof typeof Ionicons.glyphMap> = {
  Inicio: 'home-outline',
  Buscar: 'search-outline',
  Carrito: 'bag-handle-outline',
  Pedidos: 'receipt-outline',
  Cuenta: 'person-outline',
};

function MainTabs() {
  const { cartCount } = useApp();
  return (
    <Tabs.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: colors.tealDark,
      tabBarInactiveTintColor: '#6F7C7C',
      tabBarLabelStyle: { fontFamily: 'Inter_600SemiBold', fontSize: 10, marginTop: 2 },
      tabBarStyle: { height: 82, paddingTop: 9, paddingBottom: 20, borderTopColor: colors.line, backgroundColor: colors.white },
      animation: 'shift',
      tabBarIcon: ({ color, focused }) => (
        <View>
          <Ionicons name={focused ? tabIcons[route.name].replace('-outline', '') as keyof typeof Ionicons.glyphMap : tabIcons[route.name]} size={24} color={color} />
          {route.name === 'Carrito' && cartCount > 0 ? <View style={{ position: 'absolute', right: -10, top: -6, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><Text style={{ color: colors.white, fontFamily: 'Inter_700Bold', fontSize: 10 }}>{cartCount}</Text></View> : null}
        </View>
      ),
    })}>
      <Tabs.Screen name="Inicio" component={HomeScreen} />
      <Tabs.Screen name="Buscar" component={SearchScreen} />
      <Tabs.Screen name="Carrito" component={CartScreen} />
      <Tabs.Screen name="Pedidos" component={OrdersScreen} />
      <Tabs.Screen name="Cuenta" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export function AppNavigator() {
  const { hasSeenOnboarding } = useApp();
  return (
    <NavigationContainer theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.white, primary: colors.teal } }}>
      <Stack.Navigator initialRouteName={hasSeenOnboarding ? 'Main' : 'Onboarding'} screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Auth" component={AuthScreen} options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="Product" component={ProductScreen} options={{ animation: 'fade_from_bottom' }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} options={{ gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
