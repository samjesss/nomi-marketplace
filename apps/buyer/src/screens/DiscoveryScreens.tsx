import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect, type CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, InteractionManager, Keyboard, Modal, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { StoreCard } from '../components/StoreCard';
import { ActionSectionHeader, Button, EmptyState, IconButton, NomiMark, ProductCard, Screen, SearchBar, SectionHeader, Text } from '../components/ui';
import { categories, products, sellers } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { colors, fonts, radii, spacing } from '../theme';
import type { MainTabsParamList, RootStackParamList } from '../types';

type HomeProps = CompositeScreenProps<BottomTabScreenProps<MainTabsParamList, 'Inicio'>, NativeStackScreenProps<RootStackParamList>>;
const useNativeDriver = Platform.OS !== 'web';
const filterSheetExpandedY = 0;
const filterSheetRestingY = 108;
const filterSheetClosedY = 720;

export function HomeScreen({ navigation }: HomeProps) {
  const { isAuthenticated, selectedAddress, unreadNotificationCount } = useApp();
  const featured = products.filter((product) => product.featured);
  const enter = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(enter, { toValue: 1, friction: 9, tension: 55, useNativeDriver }).start();
    const floating = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: -8, duration: 1600, useNativeDriver }),
      Animated.timing(float, { toValue: 0, duration: 1600, useNativeDriver }),
    ]));
    floating.start();
    return () => floating.stop();
  }, [enter, float]);

  return (
    <Screen>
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
      <Animated.View style={[styles.hero, { opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }]}>
        <View style={styles.heroCopy}><Text style={styles.heroEyebrow}>COMPRÁ LOCAL</Text><Text style={styles.heroTitle}>Lo bueno está más cerca</Text><Text style={styles.heroBody}>Productos de Managua con entrega rastreable.</Text><Pressable accessibilityRole="button" onPress={() => navigation.navigate('Buscar')} style={styles.heroButton}><Text style={styles.heroButtonText}>Explorar</Text></Pressable></View>
        <Animated.View style={[styles.heroArt, { transform: [{ translateY: float }] }]}><View style={styles.heroOrb} /><View style={styles.heroBag}><Ionicons name="bag-handle" size={58} color={colors.white} /></View></Animated.View>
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
      <FlatList horizontal data={featured} keyExtractor={(item) => item.id} renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('Product', { productId: item.id })} />} showsHorizontalScrollIndicator={false} />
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
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(route.params?.categoryId ?? null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [saleOnly, setSaleOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured');
  const searchInputRef = useRef<TextInput>(null);
  const filterSheetY = useRef(new Animated.Value(filterSheetClosedY)).current;
  const filterSheetSnapY = useRef(filterSheetClosedY);
  const dragOriginY = useRef(filterSheetClosedY);
  const snapFilterSheet = useCallback((toValue: number) => {
    filterSheetSnapY.current = toValue;
    Animated.spring(filterSheetY, {
      bounciness: 4,
      speed: 19,
      toValue,
      useNativeDriver: false,
    }).start();
  }, [filterSheetY]);
  const openFilters = useCallback(() => {
    Keyboard.dismiss();
    filterSheetY.setValue(filterSheetClosedY);
    filterSheetSnapY.current = filterSheetClosedY;
    setFilterOpen(true);
  }, [filterSheetY]);
  const closeFilters = useCallback(() => {
    filterSheetSnapY.current = filterSheetClosedY;
    Animated.timing(filterSheetY, {
      duration: 210,
      toValue: filterSheetClosedY,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) setFilterOpen(false);
    });
  }, [filterSheetY]);
  const toggleFilterSheetPosition = useCallback(() => {
    snapFilterSheet(filterSheetSnapY.current <= filterSheetRestingY / 2 ? filterSheetRestingY : filterSheetExpandedY);
  }, [snapFilterSheet]);
  const filterSheetPanResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderGrant: () => {
      dragOriginY.current = filterSheetSnapY.current;
      filterSheetY.stopAnimation((value) => {
        dragOriginY.current = value;
        filterSheetSnapY.current = value;
      });
    },
    onPanResponderMove: (_, gesture) => {
      const nextPosition = Math.max(filterSheetExpandedY, Math.min(filterSheetClosedY, dragOriginY.current + gesture.dy));
      filterSheetY.setValue(nextPosition);
    },
    onPanResponderRelease: (_, gesture) => {
      const currentPosition = Math.max(filterSheetExpandedY, dragOriginY.current + gesture.dy);
      const projectedPosition = currentPosition + gesture.vy * 72;
      if (projectedPosition > 245) {
        closeFilters();
        return;
      }
      snapFilterSheet(projectedPosition > filterSheetRestingY / 2 ? filterSheetRestingY : filterSheetExpandedY);
    },
    onPanResponderTerminate: (_, gesture) => {
      const currentPosition = Math.max(filterSheetExpandedY, dragOriginY.current + gesture.dy);
      snapFilterSheet(currentPosition > filterSheetRestingY / 2 ? filterSheetRestingY : filterSheetExpandedY);
    },
  }), [closeFilters, filterSheetY, snapFilterSheet]);
  const results = useMemo(() => {
    const filtered = products.filter((product) =>
      (!query || product.title.toLowerCase().includes(query.toLowerCase())) &&
      (!category || product.categoryId === category) &&
      (!saleOnly || Boolean(product.previousPrice)) &&
      product.price <= maxPrice,
    );
    if (sort === 'low') return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === 'high') return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [category, maxPrice, query, saleOnly, sort]);
  const activeFilters = Number(saleOnly) + Number(maxPrice < 5000) + Number(sort !== 'featured');

  useFocusEffect(useCallback(() => {
    if (!route.params?.focusSearch) return undefined;
    let focusTimer: ReturnType<typeof setTimeout> | undefined;
    const interaction = InteractionManager.runAfterInteractions(() => {
      focusTimer = setTimeout(() => {
        searchInputRef.current?.focus();
        navigation.setParams({ focusSearch: undefined, focusRequestId: undefined });
      }, Platform.OS === 'web' ? 320 : 80);
    });
    return () => {
      interaction.cancel();
      if (focusTimer) clearTimeout(focusTimer);
    };
  }, [navigation, route.params?.focusRequestId, route.params?.focusSearch]));

  useEffect(() => {
    if (route.params?.categoryId) setCategory(route.params.categoryId);
  }, [route.params?.categoryId]);

  useEffect(() => {
    if (!filterOpen) return;
    snapFilterSheet(filterSheetExpandedY);
    return () => filterSheetY.stopAnimation();
  }, [filterOpen, filterSheetY, snapFilterSheet]);

  return (
    <Screen>
      <Text style={styles.pageTitle}>Encontrá lo que buscás</Text>
      <SearchBar inputRef={searchInputRef} value={query} onChangeText={setQuery} onFilterPress={openFilters} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Pressable accessibilityRole="button" accessibilityState={{ selected: !category }} onPress={() => setCategory(null)} style={[styles.chip, !category && styles.chipActive]}><Text style={[styles.chipText, !category && styles.chipTextActive]}>Todo</Text></Pressable>
        {categories.map((item) => <Pressable accessibilityRole="button" accessibilityState={{ selected: category === item.id }} key={item.id} onPress={() => setCategory(item.id)} style={[styles.chip, category === item.id && styles.chipActive]}><Text style={[styles.chipText, category === item.id && styles.chipTextActive]}>{item.name}</Text></Pressable>)}
      </ScrollView>
      <View style={styles.resultsHeader}><Text style={styles.resultsCount}>{results.length} productos</Text><Pressable accessibilityRole="button" onPress={openFilters} style={[styles.filterButton, activeFilters > 0 && styles.filterButtonActive]}><Ionicons name="options-outline" size={18} color={activeFilters ? colors.white : colors.ink} /><Text style={[styles.filterText, activeFilters > 0 && styles.filterTextActive]}>Filtros{activeFilters ? ` · ${activeFilters}` : ''}</Text></Pressable></View>
      {results.length ? <View style={styles.productGrid}>{results.map((product) => <ProductCard key={product.id} wide product={product} onPress={() => navigation.navigate('Product', { productId: product.id })} />)}</View> : <EmptyState icon="search-outline" title="No encontramos coincidencias" body="Probá otra búsqueda o limpiá los filtros activos." action={<Button label="Limpiar búsqueda" secondary onPress={() => { setQuery(''); setCategory(null); setSaleOnly(false); setMaxPrice(5000); setSort('featured'); }} />} />}
      <Modal visible={filterOpen} transparent animationType="fade" onRequestClose={closeFilters}>
        <View style={styles.modalRoot}>
          <Pressable accessibilityLabel="Cerrar filtros" accessibilityRole="button" onPress={closeFilters} style={styles.modalBackdrop} />
          <View style={styles.filterSheetFrame}>
            <Animated.View style={[styles.filterSheet, { transform: [{ translateY: filterSheetY }] }]}>
              <Pressable accessibilityHint="Deslizá hacia arriba para expandir o hacia abajo para minimizar y cerrar" accessibilityLabel="Ajustar altura de filtros" accessibilityRole="button" onPress={toggleFilterSheetPosition} style={styles.sheetDragZone} {...filterSheetPanResponder.panHandlers}>
                <View style={styles.sheetHandle} />
              </Pressable>
              <ScrollView contentContainerStyle={styles.filterContent} showsVerticalScrollIndicator={false}>
              <View style={styles.sheetHeader}><View><Text style={styles.sheetEyebrow}>PERSONALIZÁ TU BÚSQUEDA</Text><Text style={styles.sheetTitle}>Filtros</Text></View><Pressable accessibilityLabel="Cerrar filtros" accessibilityRole="button" onPress={closeFilters} style={styles.sheetClose}><Ionicons name="close" size={22} color={colors.ink} /></Pressable></View>
              <View style={styles.filterSection}><Text style={styles.filterLabel}>Ordenar por</Text><View style={styles.optionWrap}>{([['featured', 'Relevancia'], ['low', 'Menor precio'], ['high', 'Mayor precio']] as const).map(([value, label]) => <Pressable accessibilityRole="radio" accessibilityState={{ checked: sort === value }} key={value} onPress={() => setSort(value)} style={[styles.filterOption, sort === value && styles.filterOptionActive]}><Text style={[styles.filterOptionText, sort === value && styles.filterOptionTextActive]}>{label}</Text></Pressable>)}</View></View>
              <View style={styles.filterSection}><Text style={styles.filterLabel}>Precio máximo</Text><View style={styles.optionWrap}>{[1000, 2000, 5000].map((value) => <Pressable accessibilityRole="radio" accessibilityState={{ checked: maxPrice === value }} key={value} onPress={() => setMaxPrice(value)} style={[styles.filterOption, maxPrice === value && styles.filterOptionActive]}><Text style={[styles.filterOptionText, maxPrice === value && styles.filterOptionTextActive]}>C${value.toLocaleString('es-NI')}</Text></Pressable>)}</View></View>
              <View style={styles.toggleRow}><View><Text style={styles.filterLabel}>Solo productos en oferta</Text><Text style={styles.toggleHint}>Mostrá descuentos activos</Text></View><Switch accessibilityLabel="Solo productos en oferta" value={saleOnly} onValueChange={setSaleOnly} trackColor={{ false: colors.line, true: '#74C5BC' }} thumbColor={saleOnly ? colors.tealDark : colors.white} /></View>
              <View style={styles.sheetActions}><Button label="Limpiar" secondary onPress={() => { setSaleOnly(false); setMaxPrice(5000); setSort('featured'); setCategory(null); }} /><Button label={`Ver ${results.length} productos`} onPress={closeFilters} /></View>
              </ScrollView>
            </Animated.View>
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
  hero: { minHeight: 255, backgroundColor: colors.ink, borderRadius: radii.lg, marginTop: spacing.xl, overflow: 'hidden' },
  heroCopy: { width: '70%', padding: spacing.xl, zIndex: 2, gap: spacing.sm },
  heroEyebrow: { color: '#8FE0D5', fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1.2 },
  heroTitle: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 31, lineHeight: 32, letterSpacing: -0.2 },
  heroBody: { color: '#D6E6E4', lineHeight: 19, fontSize: 13 },
  heroButton: { alignSelf: 'flex-start', backgroundColor: colors.white, borderRadius: radii.pill, paddingHorizontal: spacing.lg, paddingVertical: 10, marginTop: spacing.sm },
  heroButtonText: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 16 },
  heroArt: { position: 'absolute', width: 142, right: -8, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  heroOrb: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.teal, right: -48, top: 18 },
  heroBag: { width: 92, height: 92, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)', transform: [{ rotate: '-5deg' }] },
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
  pageTitle: { fontFamily: fonts.displayHeavy, fontSize: 34, color: colors.ink, marginVertical: spacing.lg, letterSpacing: -0.3 },
  chips: { gap: spacing.sm, paddingVertical: spacing.lg },
  chip: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: radii.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  chipTextActive: { color: colors.white },
  resultsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  resultsCount: { color: colors.muted, fontFamily: fonts.bodyMedium },
  filterButton: { flexDirection: 'row', gap: 6, alignItems: 'center', borderWidth: 1, borderColor: colors.line, paddingVertical: 9, paddingHorizontal: 12, borderRadius: radii.pill },
  filterButtonActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterText: { color: colors.ink, fontFamily: fonts.bodyBold },
  filterTextActive: { color: colors.white },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(8,18,19,0.36)' },
  filterSheetFrame: { width: Platform.OS === 'web' ? 430 : '100%', maxWidth: '100%', maxHeight: '88%', alignSelf: 'center' },
  filterSheet: { width: '100%', maxHeight: '100%', backgroundColor: colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: spacing.xl, paddingBottom: 34, overflow: 'hidden' },
  filterContent: { paddingBottom: spacing.sm },
  sheetDragZone: { minHeight: 46, alignItems: 'center', justifyContent: 'center' },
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
