import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View } from 'react-native';

import { useApp } from '../store/AppContext';
import { Text } from '../components/ui';
import { colors, fonts } from '../theme';
import type { MainTabsParamList, RootStackParamList } from '../types';
import { ProfileScreen, OrderTrackingScreen, OrdersScreen } from '../screens/AccountScreens';
import { CartScreen, CheckoutScreen, OrderSuccessScreen, ProductScreen } from '../screens/CommerceScreens';
import { HomeScreen, SearchScreen } from '../screens/DiscoveryScreens';
import { AuthScreen, OnboardingScreen } from '../screens/EntryScreens';
import { AddressesScreen } from '../screens/AddressesScreen';
import { BuyerProtectionScreen } from '../screens/BuyerProtectionScreen';
import { DeliveryDetailsScreen } from '../screens/DeliveryDetailsScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { PaymentMethodsScreen } from '../screens/PaymentMethodsScreen';
import { PersonalInfoScreen } from '../screens/PersonalInfoScreen';
import { ReviewsScreen } from '../screens/ReviewsScreen';
import { SellerInfoScreen } from '../screens/SellerInfoScreen';
import { SellerStoreScreen } from '../screens/SellerStoreScreen';
import { StoreDirectoryScreen } from '../screens/StoreDirectoryScreen';
import { SupportScreen } from '../screens/SupportScreen';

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
      tabBarLabelStyle: { fontFamily: fonts.bodySemiBold, fontSize: 10, marginTop: 2 },
      tabBarStyle: { height: 82, paddingTop: 9, paddingBottom: 20, borderTopColor: colors.line, backgroundColor: colors.white },
      tabBarHideOnKeyboard: true,
      animation: 'shift',
      tabBarIcon: ({ color, focused }) => (
        <View>
          <Ionicons name={focused ? tabIcons[route.name].replace('-outline', '') as keyof typeof Ionicons.glyphMap : tabIcons[route.name]} size={24} color={color} />
          {route.name === 'Carrito' && cartCount > 0 ? <View style={{ position: 'absolute', right: -10, top: -6, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><Text style={{ color: colors.white, fontFamily: fonts.bodyBold, fontSize: 10 }}>{cartCount}</Text></View> : null}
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
        <Stack.Screen name="SellerStore" component={SellerStoreScreen} />
        <Stack.Screen name="StoreDirectory" component={StoreDirectoryScreen} />
        <Stack.Screen name="Reviews" component={ReviewsScreen} />
        <Stack.Screen name="Addresses" component={AddressesScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} />
        <Stack.Screen name="Support" component={SupportScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="DeliveryDetails" component={DeliveryDetailsScreen} />
        <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} />
        <Stack.Screen name="BuyerProtection" component={BuyerProtectionScreen} />
        <Stack.Screen name="SellerInfo" component={SellerInfoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
