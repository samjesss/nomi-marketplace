import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect, useIsFocused, type CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, InteractionManager, Keyboard, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  runOnJS,
  cancelAnimation,
  useReducedMotion,
} from 'react-native-reanimated';

import { HomeHeroCarousel } from '../components/HomeHeroCarousel';
import { StoreCard } from '../components/StoreCard';
import { ActionSectionHeader, Button, EmptyState, IconButton, NomiMark, ProductCard, Screen, SearchBar, SectionHeader, Text } from '../components/ui';
import { categories, products, sellers } from '../data/catalog';
import { motion, useReducedMotionPreference } from '../motion';
import { useApp } from '../store/AppContext';
import { readSearchSession, writeSearchSession, type SearchSort } from '../store/searchSession';
import { colors, fonts, radii, spacing } from '../theme';
import type { MainTabsParamList, RootStackParamList } from '../types';

export function Skeleton({ width, height, style }: { width?: DimensionValue; height?: DimensionValue; style?: StyleProp<ViewStyle> }) {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    if (reducedMotion) {
      opacity.value = 0.55;
      return () => cancelAnimation(opacity);
    }
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.7, { duration: motion.duration.loadingPulse }),
        withTiming(0.3, { duration: motion.duration.loadingPulse })
      ),
      -1,
      true
    );
    return () => cancelAnimation(opacity);
  }, [opacity, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Reanimated.View style={[{ width, height, backgroundColor: '#E4E8E8', borderRadius: 8 }, animatedStyle, style]} />
  );
}

type HomeProps = CompositeScreenProps<BottomTabScreenProps<MainTabsParamList, 'Inicio'>, NativeStackScreenProps<RootStackParamList>>;
const useNativeDriver = Platform.OS !== 'web';
const filterSheetExpandedY = 0;
const filterSheetClosedY = 720;
const filterSheetCloseThresholdY = 150;
const filterSheetCloseVelocityY = 550;
const priceRangeMin = 0;
const priceRangeMax = 5000;
const priceRangeStep = 50;
const filterSheetAccessibilityActions = [
  { name: 'increment', label: 'Expandir filtros' },
  { name: 'decrement', label: 'Cerrar filtros' },
];
const popularSearches = ['Audífonos inalámbricos', 'Camisa de lino', 'Café nicaragüense', 'Lámpara de mesa'];
const featuredProducts = products.filter((product) => product.featured);

type SearchSuggestion = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  kind: 'category' | 'product' | 'query';
  label: string;
  meta: string;
  value: string;
};

type SearchAnchorLayout = {
  y: number;
};

function PriceRangeSlider({ minPrice, maxPrice, onChange }: { minPrice: number; maxPrice: number; onChange: (min: number, max: number) => void }) {
  const [trackWidth, setTrackWidth] = useState(0);

  const minPriceRef = useRef(minPrice);
  const maxPriceRef = useRef(maxPrice);
  const onChangeRef = useRef(onChange);
  const trackWidthRef = useRef(trackWidth);

  minPriceRef.current = minPrice;
  maxPriceRef.current = maxPrice;
  onChangeRef.current = onChange;
  trackWidthRef.current = trackWidth;

  const minStartRef = useRef(minPrice);
  const maxStartRef = useRef(maxPrice);

  const minResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderGrant: () => {
      minStartRef.current = minPriceRef.current;
    },
    onPanResponderMove: (_, gesture) => {
      const width = trackWidthRef.current;
      if (!width) return;
      const startPos = ((minStartRef.current - priceRangeMin) / (priceRangeMax - priceRangeMin)) * width;
      const currentPos = startPos + gesture.dx;
      const ratio = Math.max(0, Math.min(1, currentPos / width));
      const nextVal = Math.round((priceRangeMin + ratio * (priceRangeMax - priceRangeMin)) / priceRangeStep) * priceRangeStep;
      const currentMax = maxPriceRef.current;
      const validMin = Math.min(nextVal, currentMax - priceRangeStep);
      onChangeRef.current(validMin, currentMax);
    },
    onPanResponderTerminationRequest: () => false,
    onPanResponderTerminate: () => {},
  }), []);

  const maxResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onStartShouldSetPanResponderCapture: () => true,
    onMoveShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponderCapture: () => true,
    onPanResponderGrant: () => {
      maxStartRef.current = maxPriceRef.current;
    },
    onPanResponderMove: (_, gesture) => {
      const width = trackWidthRef.current;
      if (!width) return;
      const startPos = ((maxStartRef.current - priceRangeMin) / (priceRangeMax - priceRangeMin)) * width;
      const currentPos = startPos + gesture.dx;
      const ratio = Math.max(0, Math.min(1, currentPos / width));
      const nextVal = Math.round((priceRangeMin + ratio * (priceRangeMax - priceRangeMin)) / priceRangeStep) * priceRangeStep;
      const currentMin = minPriceRef.current;
      const validMax = Math.max(nextVal, currentMin + priceRangeStep);
      onChangeRef.current(currentMin, validMax);
    },
    onPanResponderTerminationRequest: () => false,
    onPanResponderTerminate: () => {},
  }), []);

  const minPosition = trackWidth ? ((minPrice - priceRangeMin) / (priceRangeMax - priceRangeMin)) * trackWidth : 0;
  const maxPosition = trackWidth ? ((maxPrice - priceRangeMin) / (priceRangeMax - priceRangeMin)) * trackWidth : 0;

  const updateFromTrack = useCallback((position: number) => {
    if (!trackWidth) return;
    const ratio = Math.max(0, Math.min(1, position / trackWidth));
    const next = Math.round((priceRangeMin + ratio * (priceRangeMax - priceRangeMin)) / priceRangeStep) * priceRangeStep;
    if (Math.abs(next - minPrice) <= Math.abs(next - maxPrice)) {
      onChange(Math.min(next, maxPrice - priceRangeStep), maxPrice);
    } else {
      onChange(minPrice, Math.max(next, minPrice + priceRangeStep));
    }
  }, [maxPrice, minPrice, onChange, trackWidth]);

  const adjustMin = useCallback((direction: number) => {
    onChange(Math.max(priceRangeMin, Math.min(minPrice + direction * priceRangeStep, maxPrice - priceRangeStep)), maxPrice);
  }, [maxPrice, minPrice, onChange]);

  const adjustMax = useCallback((direction: number) => {
    onChange(minPrice, Math.min(priceRangeMax, Math.max(maxPrice + direction * priceRangeStep, minPrice + priceRangeStep)));
  }, [maxPrice, minPrice, onChange]);

  return (
    <View style={styles.priceSliderSection}>
      <View style={styles.priceRangeLabels}>
        <Text style={styles.priceRangeValue}>Desde C${minPrice.toLocaleString('es-NI')}</Text>
        <Text style={styles.priceRangeValue}>Hasta C${maxPrice.toLocaleString('es-NI')}</Text>
      </View>
      <View onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)} style={styles.priceSlider}>
        <Pressable accessibilityLabel="Seleccionar precio en el rango" accessibilityRole="adjustable" onPress={(event) => updateFromTrack(event.nativeEvent.locationX)} style={styles.priceSliderHitArea} />
        <View style={styles.priceSliderTrack} />
        <View style={[styles.priceSliderFill, { left: minPosition, right: Math.max(0, trackWidth - maxPosition) }]} />
        <View
          {...minResponder.panHandlers}
          accessibilityActions={[{ name: 'increment', label: 'Aumentar precio mínimo' }, { name: 'decrement', label: 'Disminuir precio mínimo' }]}
          accessibilityLabel="Precio mínimo"
          accessibilityRole="adjustable"
          accessibilityValue={{ min: priceRangeMin, max: priceRangeMax, now: minPrice }}
          onAccessibilityAction={({ nativeEvent }) => adjustMin(nativeEvent.actionName === 'increment' ? 1 : -1)}
          style={[styles.priceThumbTouchTarget, { left: minPosition - 22 }]}
        >
          <View style={styles.priceThumb} />
        </View>
        <View
          {...maxResponder.panHandlers}
          accessibilityActions={[{ name: 'increment', label: 'Aumentar precio máximo' }, { name: 'decrement', label: 'Disminuir precio máximo' }]}
          accessibilityLabel="Precio máximo"
          accessibilityRole="adjustable"
          accessibilityValue={{ min: priceRangeMin, max: priceRangeMax, now: maxPrice }}
          onAccessibilityAction={({ nativeEvent }) => adjustMax(nativeEvent.actionName === 'increment' ? 1 : -1)}
          style={[styles.priceThumbTouchTarget, { left: maxPosition - 22 }]}
        >
          <View style={styles.priceThumb} />
        </View>
      </View>
    </View>
  );
}

const normalizeSearchText = (value: string) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('es-NI')
  .trim();

export function HomeScreen({ navigation }: HomeProps) {
  const reducedMotion = useReducedMotionPreference();
  const { isAuthenticated, selectedAddress, unreadNotificationCount } = useApp();
  const enter = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      enter.setValue(1);
      return;
    }
    Animated.spring(enter, { toValue: 1, ...motion.spring.settle, useNativeDriver }).start();
  }, [enter, reducedMotion]);

  return (
    <Screen tabScreen>
      <Animated.View style={[styles.topBar, { opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) }] }]}>
        <NomiMark />
        <View style={styles.topActions}>
          <IconButton badge={unreadNotificationCount} icon="notifications-outline" label="Ver notificaciones" onPress={() => navigation.navigate('Notifications')} />
          <Pressable accessibilityLabel="Abrir mi cuenta" accessibilityRole="button" onPress={() => navigation.navigate('Cuenta')} style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}><Text style={styles.avatarText}>{isAuthenticated ? 'ML' : 'VO'}</Text></Pressable>
        </View>
      </Animated.View>
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Addresses', { selectMode: true })} style={({ pressed }) => [styles.location, pressed && styles.pressed]}>
        <Ionicons name="location" size={18} color={colors.tealDark} />
        <View style={styles.locationCopy}><Text style={styles.locationLabel}>Entregar en</Text><Text numberOfLines={1} style={styles.locationValue}>{selectedAddress.label} · {selectedAddress.neighborhood}, {selectedAddress.municipality}</Text></View>
        <Ionicons name="chevron-down" size={17} color={colors.muted} />
      </Pressable>
      <SearchBar onPress={() => navigation.navigate('Buscar', { focusSearch: true, focusRequestId: Date.now() })} />
      <Animated.View style={{ opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
        <HomeHeroCarousel
          onExplore={() => navigation.navigate('Buscar')}
          onOpenDeals={() => navigation.navigate('Buscar', { showDeals: true, filterRequestId: Date.now() })}
          onOpenPopular={() => navigation.navigate('Product', { productId: 'p001' })}
        />
      </Animated.View>
      <View style={styles.promiseRow}>
        <View style={styles.promise}><Ionicons name="shield-checkmark-outline" size={17} color={colors.tealDark} /><Text style={styles.promiseText}>Pago protegido</Text></View>
        <View style={styles.promiseDivider} />
        <View style={styles.promise}><Ionicons name="navigate-outline" size={17} color={colors.tealDark} /><Text style={styles.promiseText}>Entrega por pedido</Text></View>
      </View>
      <ActionSectionHeader title="Categorías" action="Ver todas" onAction={() => navigation.navigate('Buscar')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        {categories.slice(0, 8).map((category) => (
          <Pressable accessibilityRole="button" key={category.id} onPress={() => navigation.navigate('Buscar', { categoryId: category.id })} style={({ pressed }) => [styles.categoryItem, pressed && styles.pressed]}>
            <View style={[styles.categoryIcon, { backgroundColor: category.color }]}><Ionicons name={category.icon as keyof typeof Ionicons.glyphMap} size={25} color={colors.ink} /></View>
            <Text numberOfLines={2} style={styles.categoryName}>{category.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <ActionSectionHeader title="Destacados para vos" action="Ver más" onAction={() => navigation.navigate('Buscar')} />
      <FlatList horizontal data={featuredProducts} keyExtractor={(item) => item.id} renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('Product', { productId: item.id })} />} showsHorizontalScrollIndicator={false} />
      <ActionSectionHeader title="Tiendas que te van a gustar" action="Ver todas" onAction={() => navigation.navigate('StoreDirectory')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.storeRow}>
        {sellers.slice(0, 4).map((seller) => <StoreCard key={seller.id} seller={seller} onPress={() => navigation.navigate('SellerStore', { sellerId: seller.id })} />)}
      </ScrollView>
      <SectionHeader title="De negocios de Managua" />
      <View style={styles.productGrid}>{products.slice(5, 11).map((product) => <ProductCard key={product.id} wide product={product} onPress={() => navigation.navigate('Product', { productId: product.id })} />)}</View>
    </Screen>
  );
}

type SearchProps = CompositeScreenProps<BottomTabScreenProps<MainTabsParamList, 'Buscar'>, NativeStackScreenProps<RootStackParamList>>;

export function SearchScreen({ navigation, route }: SearchProps) {
  const reducedMotion = useReducedMotionPreference();
  const isFocused = useIsFocused();
  const initialSearchSession = useRef(readSearchSession()).current;
  const [submittedQuery, setSubmittedQuery] = useState(initialSearchSession.query);
  const [appliedCategory, setAppliedCategory] = useState<string | null>(route.params?.categoryId ?? initialSearchSession.category);
  const [appliedSaleOnly, setAppliedSaleOnly] = useState(initialSearchSession.saleOnly);
  const [appliedMinPrice, setAppliedMinPrice] = useState(initialSearchSession.minPrice);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState(initialSearchSession.maxPrice);
  const [appliedSort, setAppliedSort] = useState<SearchSort>(initialSearchSession.sort);

  const [draftCategory, setDraftCategory] = useState<string | null>(appliedCategory);
  const [draftSaleOnly, setDraftSaleOnly] = useState(appliedSaleOnly);
  const [draftMinPrice, setDraftMinPrice] = useState(appliedMinPrice);
  const [draftMaxPrice, setDraftMaxPrice] = useState(appliedMaxPrice);
  const [draftSort, setDraftSort] = useState<SearchSort>(appliedSort);

  const [draftQuery, setDraftQuery] = useState(initialSearchSession.query);
  const [suggestionQuery, setSuggestionQuery] = useState(initialSearchSession.query);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchAnchorLayout, setSearchAnchorLayout] = useState<SearchAnchorLayout | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const searchAnchorRef = useRef<View>(null);
  const searchInputRef = useRef<TextInput>(null);

  useEffect(() => {
    writeSearchSession({
      query: submittedQuery,
      category: appliedCategory,
      saleOnly: appliedSaleOnly,
      minPrice: appliedMinPrice,
      maxPrice: appliedMaxPrice,
      sort: appliedSort,
    });
  }, [appliedCategory, appliedMaxPrice, appliedMinPrice, appliedSaleOnly, appliedSort, submittedQuery]);

  const [loading, setLoading] = useState(false);
  const filterSheetTranslationY = useSharedValue(filterSheetClosedY);

  const defaultAnchorY = Platform.OS === 'web' ? 70 : 80;
  const searchBlurTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const submittedQueryRef = useRef(submittedQuery);
  const showSearch = useCallback(() => {
    setDraftQuery(submittedQueryRef.current);
    setSuggestionQuery(submittedQueryRef.current);
    setSearchOpen(true);
  }, []);
  const openSearch = useCallback(() => {
    showSearch();
    const anchor = searchAnchorRef.current;
    if (!anchor) return;
    anchor.measureInWindow((_x, y) => {
      if (y && y > 0) {
        setSearchAnchorLayout({ y });
      }
    });
  }, [showSearch]);
  const dismissSearch = useCallback(() => {
    if (searchBlurTimer.current) clearTimeout(searchBlurTimer.current);
    Keyboard.dismiss();
    setDraftQuery(submittedQueryRef.current);
    setSuggestionQuery(submittedQueryRef.current);
    setSearchOpen(false);
  }, []);
  const blurSearch = useCallback(() => {
    if (searchBlurTimer.current) clearTimeout(searchBlurTimer.current);
    searchBlurTimer.current = setTimeout(() => {
      setDraftQuery(submittedQueryRef.current);
      setSuggestionQuery(submittedQueryRef.current);
      setSearchOpen(false);
    }, 120);
  }, []);
  const submitSearch = useCallback((nextQuery?: string) => {
    const normalizedQuery = (nextQuery ?? draftQuery).trim();
    setDraftQuery(normalizedQuery);
    setSuggestionQuery(normalizedQuery);
    setSubmittedQuery(normalizedQuery);
    setSearchOpen(false);
    Keyboard.dismiss();
  }, [draftQuery]);

  const openFilters = useCallback(() => {
    Keyboard.dismiss();
    setDraftCategory(appliedCategory);
    setDraftSaleOnly(appliedSaleOnly);
    setDraftMinPrice(appliedMinPrice);
    setDraftMaxPrice(appliedMaxPrice);
    setDraftSort(appliedSort);

    filterSheetTranslationY.value = filterSheetClosedY;
    setFilterOpen(true);
    filterSheetTranslationY.value = withTiming(filterSheetExpandedY, { duration: motion.duration.standard });
  }, [appliedCategory, appliedMaxPrice, appliedMinPrice, appliedSaleOnly, appliedSort, filterSheetTranslationY]);

  const openFiltersFromSearch = useCallback(() => {
    dismissSearch();
    openFilters();
  }, [dismissSearch, openFilters]);

  const closeFilters = useCallback(() => {
    filterSheetTranslationY.value = withTiming(filterSheetClosedY, { duration: motion.duration.fast }, (finished) => {
      if (finished) {
        runOnJS(setFilterOpen)(false);
      }
    });
  }, [filterSheetTranslationY]);

  const applyFilters = useCallback(() => {
    setAppliedCategory(draftCategory);
    setAppliedSaleOnly(draftSaleOnly);
    setAppliedMinPrice(draftMinPrice);
    setAppliedMaxPrice(draftMaxPrice);
    setAppliedSort(draftSort);
    closeFilters();
  }, [closeFilters, draftCategory, draftMaxPrice, draftMinPrice, draftSaleOnly, draftSort]);

  const gesture = useMemo(() => Gesture.Pan()
    .onChange((event) => {
      const nextY = Math.max(filterSheetExpandedY, Math.min(filterSheetClosedY, event.translationY));
      filterSheetTranslationY.value = nextY;
    })
    .onEnd((event) => {
      const crossedDistanceThreshold = filterSheetTranslationY.value >= filterSheetCloseThresholdY;
      const fastDownwardSwipe = event.velocityY >= filterSheetCloseVelocityY;
      if (crossedDistanceThreshold || fastDownwardSwipe) {
        runOnJS(closeFilters)();
      } else {
        filterSheetTranslationY.value = withTiming(filterSheetExpandedY, { duration: motion.duration.fast });
      }
    }), [closeFilters, filterSheetTranslationY]);

  const filterSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: filterSheetTranslationY.value }],
  }));

  const results = useMemo(() => {
    const normalizedQuery = normalizeSearchText(submittedQuery);
    const filtered = products.filter((product) =>
      (!normalizedQuery || normalizeSearchText(product.title).includes(normalizedQuery)) &&
      (!appliedCategory || product.categoryId === appliedCategory) &&
      (!appliedSaleOnly || Boolean(product.previousPrice)) &&
      product.price >= appliedMinPrice &&
      product.price <= appliedMaxPrice,
    );
    if (appliedSort === 'low') return [...filtered].sort((a, b) => a.price - b.price);
    if (appliedSort === 'high') return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [appliedCategory, appliedMaxPrice, appliedMinPrice, appliedSaleOnly, appliedSort, submittedQuery]);

  const activeFilters = Number(appliedSaleOnly) + Number(appliedMinPrice > priceRangeMin || appliedMaxPrice < priceRangeMax) + Number(appliedSort !== 'featured');
  const suggestions = useMemo<SearchSuggestion[]>(() => {
    const normalizedDraft = normalizeSearchText(suggestionQuery);
    if (!normalizedDraft) {
      return [
        ...popularSearches.slice(0, 2).map((label, index) => ({ id: `popular-${index}`, icon: 'trending-up-outline' as const, kind: 'query' as const, label, meta: 'Búsqueda popular', value: label })),
        ...categories.slice(0, 1).map((item) => ({ id: `category-${item.id}`, icon: item.icon as keyof typeof Ionicons.glyphMap, kind: 'category' as const, label: item.name, meta: 'Categoría', value: item.id })),
      ];
    }

    const categorySuggestions = categories
      .filter((item) => normalizeSearchText(item.name).includes(normalizedDraft))
      .slice(0, 2)
      .map((item) => ({ id: `category-${item.id}`, icon: item.icon as keyof typeof Ionicons.glyphMap, kind: 'category' as const, label: item.name, meta: 'Categoría', value: item.id }));
    const productSuggestions = products
      .filter((product) => normalizeSearchText(product.title).includes(normalizedDraft))
      .slice(0, 5)
      .map((product) => ({ id: `product-${product.id}`, icon: 'cube-outline' as const, kind: 'product' as const, label: product.title, meta: 'Producto', value: product.title }));

    return [...categorySuggestions, ...productSuggestions].slice(0, 3);
  }, [suggestionQuery]);

  const selectSuggestion = useCallback((suggestion: SearchSuggestion) => {
    if (suggestion.kind === 'category') {
      setAppliedCategory(suggestion.value);
      setDraftQuery('');
      setSuggestionQuery('');
      setSubmittedQuery('');
      setSearchOpen(false);
      Keyboard.dismiss();
      return;
    }
    submitSearch(suggestion.value);
  }, [submitSearch]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    const timer = setTimeout(() => setSuggestionQuery(draftQuery), 220);
    return () => clearTimeout(timer);
  }, [draftQuery, searchOpen]);

  useEffect(() => {
    if (!searchOpen || Platform.OS !== 'web') return undefined;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dismissSearch, searchOpen]);

  useFocusEffect(useCallback(() => {
    if (!route.params?.focusSearch) return undefined;
    let cancelled = false;
    let revealed = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;
    const revealSearch = () => {
      if (cancelled || revealed) return;
      revealed = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      openSearch();
      navigation.setParams({ focusSearch: undefined, focusRequestId: undefined });
    };
    const removeTransitionListener = navigation.addListener('transitionEnd', (event) => {
      if (!event.target || event.target === route.key) revealSearch();
    });
    fallbackTimer = setTimeout(revealSearch, reducedMotion ? motion.duration.instant : motion.duration.fast);

    return () => {
      cancelled = true;
      removeTransitionListener();
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, [navigation, openSearch, reducedMotion, route.key, route.params?.focusRequestId, route.params?.focusSearch]));

  useEffect(() => {
    if (isFocused) return undefined;
    dismissSearch();
    return undefined;
  }, [dismissSearch, isFocused]);

  useEffect(() => {
    if (!searchOpen) return undefined;
    let disposed = false;
    let focusFrame: ReturnType<typeof requestAnimationFrame> | undefined;
    const interaction = InteractionManager.runAfterInteractions(() => {
      if (disposed) return;
      focusFrame = requestAnimationFrame(() => {
        if (!disposed) searchInputRef.current?.focus();
      });
    });
    return () => {
      disposed = true;
      interaction.cancel();
      if (focusFrame !== undefined) cancelAnimationFrame(focusFrame);
    };
  }, [searchOpen]);

  useEffect(() => {
    submittedQueryRef.current = submittedQuery;
  }, [submittedQuery]);

  useEffect(() => () => {
    if (searchBlurTimer.current) clearTimeout(searchBlurTimer.current);
  }, []);

  useEffect(() => {
    if (route.params?.categoryId) setAppliedCategory(route.params.categoryId);
  }, [route.params?.categoryId]);

  useEffect(() => {
    if (!route.params?.showDeals) return;
    setAppliedSaleOnly(true);
    navigation.setParams({ filterRequestId: undefined, showDeals: undefined });
  }, [navigation, route.params?.filterRequestId, route.params?.showDeals]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(timer);
  }, [appliedCategory, appliedMaxPrice, appliedMinPrice, appliedSaleOnly, appliedSort, submittedQuery]);

  return (
    <Screen tabScreen>
      <View style={styles.topBar}>
        <NomiMark />
      </View>
      <View ref={searchAnchorRef} style={styles.searchAnchor}>
        <SearchBar
          onPress={openSearch}
          onSubmitEditing={() => submitSearch()}
          value={submittedQuery}
        />
      </View>
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>{results.length} productos</Text>
        <Pressable accessibilityRole="button" onPress={openFilters} style={[styles.filterButton, activeFilters > 0 && styles.filterButtonActive]}>
          <Ionicons name="options-outline" size={18} color={activeFilters ? colors.white : colors.ink} />
          <Text style={[styles.filterText, activeFilters > 0 && styles.filterTextActive]}>Filtros{activeFilters ? ` · ${activeFilters}` : ''}</Text>
        </Pressable>
      </View>
      {loading ? (
        <View style={styles.productGrid}>
          {[1, 2, 3, 4].map((i) => (
            <View key={i} style={styles.skeletonCard}>
              <Skeleton width="100%" style={{ aspectRatio: 1, borderRadius: radii.md }} />
              <Skeleton width="80%" height={16} style={{ marginTop: 8 }} />
              <Skeleton width="40%" height={20} style={{ marginTop: 8 }} />
              <Skeleton width="60%" height={14} style={{ marginTop: 8 }} />
            </View>
          ))}
        </View>
      ) : results.length ? (
        <View style={styles.productGrid}>
          {results.map((product) => (
            <ProductCard key={product.id} wide product={product} onPress={() => navigation.navigate('Product', { productId: product.id })} />
          ))}
        </View>
      ) : (
        <EmptyState
          icon="search-outline"
          title="No encontramos coincidencias"
          body="Probá otra búsqueda o limpiá los filtros activos."
          action={(
            <Button
              label="Limpiar búsqueda"
              secondary
              onPress={() => {
                setSubmittedQuery('');
                setDraftQuery('');
                setSuggestionQuery('');
                setAppliedCategory(null);
                setAppliedSaleOnly(false);
                setAppliedMinPrice(priceRangeMin);
                setAppliedMaxPrice(priceRangeMax);
                setAppliedSort('featured');
              }}
            />
          )}
        />
      )}
      <Modal animationType={reducedMotion ? 'none' : 'fade'} onRequestClose={dismissSearch} presentationStyle="overFullScreen" statusBarTranslucent transparent visible={searchOpen}>
        <View style={styles.searchOverlay}>
          <Pressable accessibilityLabel="Cerrar sugerencias" accessibilityRole="button" onPress={dismissSearch} style={styles.searchScrim} />
          <View style={styles.searchModalFrame}>
            <View style={[styles.searchModalAnchor, { top: searchAnchorLayout?.y ?? defaultAnchorY }]}>
              <View style={styles.searchBarForeground}>
                <SearchBar
                  inputRef={searchInputRef}
                  onBlur={blurSearch}
                  onChangeText={setDraftQuery}
                  onFilterPress={openFiltersFromSearch}
                  onSubmitEditing={() => submitSearch()}
                  value={draftQuery}
                />
              </View>
              <View style={styles.searchDropdown}>
                <ScrollView contentContainerStyle={styles.suggestionList} keyboardShouldPersistTaps="handled" nestedScrollEnabled showsVerticalScrollIndicator={false} style={styles.suggestionScroll}>
                  <Text style={styles.suggestionHeading}>{draftQuery.trim() ? 'Sugerencias' : 'Popular ahora'}</Text>
                  {suggestions.length ? suggestions.map((suggestion) => (
                    <Pressable accessibilityRole="button" key={suggestion.id} onPress={() => selectSuggestion(suggestion)} style={({ pressed }) => [styles.suggestionItem, pressed && styles.suggestionPressed]}>
                      <View style={styles.suggestionIcon}><Ionicons name={suggestion.icon} size={19} color={colors.tealDark} /></View>
                      <View style={styles.suggestionCopy}><Text numberOfLines={1} style={styles.suggestionLabel}>{suggestion.label}</Text><Text style={styles.suggestionMeta}>{suggestion.meta}</Text></View>
                      <Ionicons name={suggestion.kind === 'category' ? 'arrow-forward' : 'return-down-forward'} size={18} color={colors.muted} />
                    </Pressable>
                  )) : <View style={styles.suggestionEmpty}><Ionicons name="sparkles-outline" size={21} color={colors.tealDark} /><Text style={styles.suggestionEmptyText}>Presioná Buscar para ver todas las coincidencias.</Text></View>}
                </ScrollView>
              </View>
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={filterOpen} transparent animationType="none" onRequestClose={closeFilters}>
        <View style={styles.modalRoot}>
          <Pressable accessibilityLabel="Cerrar filtros" accessibilityRole="button" onPress={closeFilters} style={styles.modalBackdrop} />
          <View style={styles.filterSheetFrame}>
            <Reanimated.View style={[styles.filterSheet, filterSheetStyle]}>
              <GestureDetector gesture={gesture}>
                <View
                  accessibilityActions={filterSheetAccessibilityActions}
                  accessibilityHint="Deslizá hacia arriba para expandir o hacia abajo para minimizar y cerrar"
                  accessibilityLabel="Altura del panel de filtros"
                  accessibilityRole="adjustable"
                  accessible
                  onAccessibilityAction={({ nativeEvent }) => {
                    if (nativeEvent.actionName === 'decrement') closeFilters();
                    else filterSheetTranslationY.value = withSpring(filterSheetExpandedY, motion.spring.settle);
                  }}
                  style={styles.sheetDragZone}
                >
                  <View style={styles.sheetHandle} />
                </View>
              </GestureDetector>
              <ScrollView contentContainerStyle={styles.filterContent} showsVerticalScrollIndicator={false}>
              <View style={styles.sheetHeader}><View><Text style={styles.sheetEyebrow}>PERSONALIZÁ TU BÚSQUEDA</Text><Text style={styles.sheetTitle}>Filtros</Text></View><Pressable accessibilityLabel="Cerrar filtros" accessibilityRole="button" onPress={closeFilters} style={styles.sheetClose}><Ionicons name="close" size={22} color={colors.ink} /></Pressable></View>
              <View style={styles.filterSection}><Text style={styles.filterLabel}>Ordenar por</Text><View style={styles.optionWrap}>{([['featured', 'Relevancia'], ['low', 'Menor precio'], ['high', 'Mayor precio']] as const).map(([value, label]) => <Pressable accessibilityRole="radio" accessibilityState={{ checked: draftSort === value }} key={value} onPress={() => setDraftSort(value)} style={[styles.filterOption, draftSort === value && styles.filterOptionActive]}><Text style={[styles.filterOptionText, draftSort === value && styles.filterOptionTextActive]}>{label}</Text></Pressable>)}</View></View>
              <View style={styles.filterSection}><Text style={styles.filterLabel}>Rango de precio</Text><PriceRangeSlider minPrice={draftMinPrice} maxPrice={draftMaxPrice} onChange={(nextMin, nextMax) => { setDraftMinPrice(nextMin); setDraftMaxPrice(nextMax); }} /></View>
              <View style={styles.toggleRow}><View><Text style={styles.filterLabel}>Solo productos en oferta</Text><Text style={styles.toggleHint}>Mostrá descuentos activos</Text></View><Switch accessibilityLabel="Solo productos en oferta" value={draftSaleOnly} onValueChange={setDraftSaleOnly} trackColor={{ false: colors.line, true: '#74C5BC' }} thumbColor={draftSaleOnly ? colors.tealDark : colors.white} /></View>
              <View style={styles.sheetActions}><Button label="Limpiar" secondary onPress={() => { setDraftSaleOnly(false); setDraftMinPrice(priceRangeMin); setDraftMaxPrice(priceRangeMax); setDraftSort('featured'); setDraftCategory(null); }} /><Button label="Aplicar" onPress={applyFilters} /></View>
              </ScrollView>
            </Reanimated.View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 12 },
  location: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  locationCopy: { flex: 1 },
  locationLabel: { color: colors.muted, fontSize: 11 },
  locationValue: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  promiseRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.md, backgroundColor: colors.mint, borderRadius: radii.md, marginTop: spacing.md, paddingHorizontal: spacing.md },
  promise: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  promiseText: { color: colors.ink, fontFamily: fonts.bodySemiBold, fontSize: 10 },
  promiseDivider: { width: 1, height: 24, backgroundColor: '#C9DEDA' },
  categoryRow: { gap: spacing.lg, paddingRight: spacing.lg },
  categoryItem: { width: 72, alignItems: 'center', gap: spacing.sm },
  categoryIcon: { width: 62, height: 62, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  categoryName: { fontFamily: fonts.bodySemiBold, fontSize: 11, lineHeight: 14, color: colors.text, textAlign: 'center' },
  storeRow: { gap: spacing.md, paddingRight: spacing.lg },
  pressed: { opacity: 0.75, transform: [{ scale: 0.985 }] },
  productGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  skeletonCard: { width: '48%', maxWidth: '48%', marginBottom: spacing.xl },
  pageTitle: { fontFamily: fonts.displayHeavy, fontSize: 34, color: colors.ink, marginVertical: spacing.lg, letterSpacing: -0.3 },
  chips: { gap: spacing.sm, paddingVertical: spacing.lg },
  chip: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: radii.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  chipTextActive: { color: colors.white },
  resultsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.lg },
  resultsCount: { color: colors.muted, fontFamily: fonts.bodyMedium },
  filterButton: { flexDirection: 'row', gap: 6, alignItems: 'center', borderWidth: 1, borderColor: colors.line, paddingVertical: 9, paddingHorizontal: 12, borderRadius: radii.pill },
  filterButtonActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterText: { color: colors.ink, fontFamily: fonts.bodyBold },
  filterTextActive: { color: colors.white },
  searchAnchor: { position: 'relative' },
  searchOverlay: { flex: 1 },
  searchModalFrame: { flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 430 : undefined, alignSelf: 'center' },
  searchModalAnchor: { position: 'absolute', left: spacing.lg, right: spacing.lg, zIndex: 2 },
  searchBarForeground: { position: 'relative', zIndex: 2, elevation: 14 },
  searchScrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(8,18,19,0.22)' },
  searchDropdown: { position: 'absolute', top: 36, left: 0, right: 0, maxHeight: 290, zIndex: 1, elevation: 10, backgroundColor: colors.white, borderBottomLeftRadius: radii.lg, borderBottomRightRadius: radii.lg, paddingHorizontal: spacing.md, paddingTop: 30, paddingBottom: spacing.md, shadowColor: colors.ink, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.16, shadowRadius: 22 },
  suggestionScroll: { flexShrink: 1 },
  suggestionList: { paddingTop: spacing.md },
  suggestionHeading: { color: colors.muted, fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 0.7, marginBottom: spacing.sm, textTransform: 'uppercase' },
  suggestionItem: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.line },
  suggestionPressed: { opacity: 0.72 },
  suggestionIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
  suggestionCopy: { flex: 1 },
  suggestionLabel: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 14 },
  suggestionMeta: { color: colors.muted, fontSize: 11, marginTop: 2 },
  suggestionEmpty: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.sm },
  suggestionEmptyText: { flex: 1, color: colors.muted, fontSize: 13, lineHeight: 18 },
  searchSubmit: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.ink, borderRadius: radii.md, paddingHorizontal: spacing.lg, marginTop: spacing.md },
  searchSubmitCopy: { flex: 1 },
  searchSubmitLabel: { color: colors.white, fontFamily: fonts.displayBold, fontSize: 16 },
  searchSubmitIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.teal },
  priceSliderSection: { gap: spacing.sm },
  priceRangeLabels: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  priceRangeValue: { color: colors.muted, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  priceSlider: { height: 32, justifyContent: 'center', marginHorizontal: 12 },
  priceSliderHitArea: { ...StyleSheet.absoluteFillObject, top: -12, bottom: -12 },
  priceSliderTrack: { height: 5, borderRadius: 3, backgroundColor: colors.line },
  priceSliderFill: { position: 'absolute', height: 5, borderRadius: 3, backgroundColor: colors.teal },
  priceThumbTouchTarget: { position: 'absolute', top: -6, width: 44, height: 44, justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  priceThumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white, borderWidth: 3, borderColor: colors.tealDark, shadowColor: colors.ink, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.16, shadowRadius: 4, elevation: 3 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(8,18,19,0.36)' },
  filterSheetFrame: { width: Platform.OS === 'web' ? 430 : '100%', maxWidth: '100%', maxHeight: '88%', alignSelf: 'center' },
  filterSheet: { width: '100%', maxHeight: '100%', backgroundColor: colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: spacing.xl, paddingBottom: 34, overflow: 'hidden' },
  filterContent: { paddingBottom: spacing.sm },
  sheetDragZone: { minHeight: 54, alignItems: 'center', justifyContent: 'center', marginHorizontal: -spacing.xl },
  sheetHandle: { width: 48, height: 5, borderRadius: 3, backgroundColor: '#C8D1D1' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
  sheetEyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  sheetTitle: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 35 },
  sheetClose: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  filterSection: { marginBottom: spacing.xl, gap: spacing.md },
  filterLabel: { color: colors.text, fontFamily: fonts.bodyBold, fontSize: 15 },
  optionWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  filterOption: { paddingVertical: 11, paddingHorizontal: 15, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white },
  filterOptionActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterOptionText: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  filterOptionTextActive: { color: colors.white },
  toggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.lg, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  toggleHint: { color: colors.muted, fontSize: 12, marginTop: 3 },
  sheetActions: { gap: spacing.sm, marginTop: spacing.xl },
});
