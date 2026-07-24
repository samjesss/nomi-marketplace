import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { useReducedMotionPreference } from '../motion';
import { useApp } from '../store/AppContext';
import { Text } from '../components/ui';
import { colors, fonts } from '../theme';
import type { MainTabsParamList, RootStackParamList } from '../types';
import { ProfileScreen, OrderTrackingScreen, OrdersScreen } from '../screens/AccountScreens';
import { CartScreen, CartStackScreen, CheckoutScreen, OrderSuccessScreen, ProductScreen } from '../screens/CommerceScreens';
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
const navigationTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.white, primary: colors.teal } };

const tabIcons: Record<keyof MainTabsParamList, keyof typeof Ionicons.glyphMap> = {
  Inicio: 'home-outline',
  Buscar: 'search-outline',
  Carrito: 'bag-handle-outline',
  Pedidos: 'receipt-outline',
  Cuenta: 'person-outline',
};

function MainTabs() {
  const reducedMotion = useReducedMotionPreference();
  const { cartCount } = useApp();
  return (
    <Tabs.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: colors.tealDark,
      tabBarInactiveTintColor: '#6F7C7C',
      tabBarLabelStyle: styles.tabBarLabel,
      tabBarStyle: styles.tabBar,
      tabBarHideOnKeyboard: true,
      animation: reducedMotion ? 'none' : 'shift',
      tabBarIcon: ({ color, focused }) => (
        <View>
          <Ionicons name={focused ? tabIcons[route.name].replace('-outline', '') as keyof typeof Ionicons.glyphMap : tabIcons[route.name]} size={24} color={color} />
          {route.name === 'Carrito' && cartCount > 0 ? <View style={styles.tabBadge}><Text style={styles.tabBadgeText}>{cartCount}</Text></View> : null}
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
  const reducedMotion = useReducedMotionPreference();
  const { hasSeenOnboarding } = useApp();
  const defaultAnimation = reducedMotion ? 'none' : 'slide_from_right';
  const modalAnimation = reducedMotion ? 'none' : 'slide_from_bottom';
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator initialRouteName={hasSeenOnboarding ? 'Main' : 'Onboarding'} screenOptions={{ headerShown: false, animation: defaultAnimation }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Auth" component={AuthScreen} options={{ presentation: 'modal', animation: modalAnimation }} />
        <Stack.Screen name="Product" component={ProductScreen} options={{ animation: reducedMotion ? 'none' : 'fade_from_bottom' }} />
        <Stack.Screen name="Cart" component={CartStackScreen} options={{ animation: modalAnimation }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ animation: modalAnimation }} />
        <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} options={{ gestureEnabled: false, animation: reducedMotion ? 'none' : 'fade' }} />
        <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
        <Stack.Screen name="SellerStore" component={SellerStoreScreen} />
        <Stack.Screen name="StoreDirectory" component={StoreDirectoryScreen} />
        <Stack.Screen name="Reviews" component={ReviewsScreen} />
        <Stack.Screen name="Addresses" component={AddressesScreen} options={{ animation: modalAnimation }} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} />
        <Stack.Screen name="Support" component={SupportScreen} options={{ animation: modalAnimation }} />
        <Stack.Screen name="DeliveryDetails" component={DeliveryDetailsScreen} />
        <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} options={{ animation: modalAnimation }} />
        <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} />
        <Stack.Screen name="BuyerProtection" component={BuyerProtectionScreen} />
        <Stack.Screen name="SellerInfo" component={SellerInfoScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: { height: 82, paddingTop: 9, paddingBottom: 20, borderTopColor: colors.line, backgroundColor: colors.white },
  tabBarLabel: { fontFamily: fonts.bodySemiBold, fontSize: 10, marginTop: 2 },
  tabBadge: { position: 'absolute', right: -10, top: -6, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  tabBadgeText: { color: colors.white, fontFamily: fonts.bodyBold, fontSize: 10 },
});
