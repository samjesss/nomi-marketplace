import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { Button, NomiMark, ProductCard, Screen, SearchBar, SectionHeader, Text } from '../components/ui';
import { categories, products } from '../data/catalog';
import { colors, fonts, radii, spacing } from '../theme';
import type { MainTabsParamList, RootStackParamList } from '../types';

type HomeProps = CompositeScreenProps<BottomTabScreenProps<MainTabsParamList, 'Inicio'>, NativeStackScreenProps<RootStackParamList>>;

export function HomeScreen({ navigation }: HomeProps) {
  const featured = products.filter((product) => product.featured);
  return (
    <Screen>
      <View style={styles.topBar}>
        <NomiMark />
        <View style={styles.topActions}><Ionicons name="notifications-outline" size={23} color={colors.ink} /><View style={styles.avatar}><Text style={styles.avatarText}>ML</Text></View></View>
      </View>
      <Pressable style={styles.location}>
        <Ionicons name="location" size={18} color={colors.tealDark} />
        <View><Text style={styles.locationLabel}>Entregar en</Text><Text style={styles.locationValue}>Casa · Los Robles, Managua</Text></View>
        <Ionicons name="chevron-down" size={17} color={colors.muted} />
      </Pressable>
      <SearchBar onPress={() => navigation.navigate('Buscar')} />
      <View style={styles.hero}>
        <View style={styles.heroCopy}><Text style={styles.heroEyebrow}>COMPRÁ LOCAL</Text><Text style={styles.heroTitle}>Lo bueno está más cerca</Text><Text style={styles.heroBody}>Productos de Managua con entrega rastreable.</Text><Pressable onPress={() => navigation.navigate('Buscar')} style={styles.heroButton}><Text style={styles.heroButtonText}>Explorar</Text></Pressable></View>
        <View style={styles.heroArt}><View style={styles.heroOrb} /><Ionicons name="bag-handle" size={80} color={colors.white} /></View>
      </View>
      <SectionHeader title="Categorías" action="Ver todas" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
        {categories.slice(0, 8).map((category) => (
          <Pressable key={category.id} onPress={() => navigation.navigate('Buscar')} style={styles.categoryItem}>
            <View style={[styles.categoryIcon, { backgroundColor: category.color }]}><Ionicons name={category.icon as keyof typeof Ionicons.glyphMap} size={25} color={colors.ink} /></View>
            <Text numberOfLines={2} style={styles.categoryName}>{category.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <SectionHeader title="Destacados para vos" action="Ver más" />
      <FlatList horizontal data={featured} keyExtractor={(item) => item.id} renderItem={({ item }) => <ProductCard product={item} onPress={() => navigation.navigate('Product', { productId: item.id })} />} showsHorizontalScrollIndicator={false} />
      <SectionHeader title="De negocios de Managua" />
      <View style={styles.productGrid}>{products.slice(5, 11).map((product) => <ProductCard key={product.id} wide product={product} onPress={() => navigation.navigate('Product', { productId: product.id })} />)}</View>
    </Screen>
  );
}

type SearchProps = CompositeScreenProps<BottomTabScreenProps<MainTabsParamList, 'Buscar'>, NativeStackScreenProps<RootStackParamList>>;

export function SearchScreen({ navigation }: SearchProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [saleOnly, setSaleOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sort, setSort] = useState<'featured' | 'low' | 'high'>('featured');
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
  return (
    <Screen>
      <Text style={styles.pageTitle}>Encontrá lo que buscás</Text>
      <SearchBar value={query} onChangeText={setQuery} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Pressable onPress={() => setCategory(null)} style={[styles.chip, !category && styles.chipActive]}><Text style={[styles.chipText, !category && styles.chipTextActive]}>Todo</Text></Pressable>
        {categories.map((item) => <Pressable key={item.id} onPress={() => setCategory(item.id)} style={[styles.chip, category === item.id && styles.chipActive]}><Text style={[styles.chipText, category === item.id && styles.chipTextActive]}>{item.name}</Text></Pressable>)}
      </ScrollView>
      <View style={styles.resultsHeader}><Text style={styles.resultsCount}>{results.length} productos</Text><Pressable onPress={() => setFilterOpen(true)} style={[styles.filterButton, activeFilters > 0 && styles.filterButtonActive]}><Ionicons name="options-outline" size={18} color={activeFilters ? colors.white : colors.ink} /><Text style={[styles.filterText, activeFilters > 0 && styles.filterTextActive]}>Filtros{activeFilters ? ` · ${activeFilters}` : ''}</Text></Pressable></View>
      <View style={styles.productGrid}>{results.map((product) => <ProductCard key={product.id} wide product={product} onPress={() => navigation.navigate('Product', { productId: product.id })} />)}</View>
      <Modal visible={filterOpen} transparent animationType="slide" onRequestClose={() => setFilterOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.filterSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}><View><Text style={styles.sheetEyebrow}>PERSONALIZÁ TU BÚSQUEDA</Text><Text style={styles.sheetTitle}>Filtros</Text></View><Pressable onPress={() => setFilterOpen(false)} style={styles.sheetClose}><Ionicons name="close" size={22} color={colors.ink} /></Pressable></View>
            <View style={styles.filterSection}><Text style={styles.filterLabel}>Ordenar por</Text><View style={styles.optionWrap}>{([['featured', 'Relevancia'], ['low', 'Menor precio'], ['high', 'Mayor precio']] as const).map(([value, label]) => <Pressable key={value} onPress={() => setSort(value)} style={[styles.filterOption, sort === value && styles.filterOptionActive]}><Text style={[styles.filterOptionText, sort === value && styles.filterOptionTextActive]}>{label}</Text></Pressable>)}</View></View>
            <View style={styles.filterSection}><Text style={styles.filterLabel}>Precio máximo</Text><View style={styles.optionWrap}>{[1000, 2000, 5000].map((value) => <Pressable key={value} onPress={() => setMaxPrice(value)} style={[styles.filterOption, maxPrice === value && styles.filterOptionActive]}><Text style={[styles.filterOptionText, maxPrice === value && styles.filterOptionTextActive]}>C${value.toLocaleString('es-NI')}</Text></Pressable>)}</View></View>
            <View style={styles.toggleRow}><View><Text style={styles.filterLabel}>Solo productos en oferta</Text><Text style={styles.toggleHint}>Mostrá descuentos activos</Text></View><Switch value={saleOnly} onValueChange={setSaleOnly} trackColor={{ false: colors.line, true: '#74C5BC' }} thumbColor={saleOnly ? colors.tealDark : colors.white} /></View>
            <View style={styles.sheetActions}><Button label="Limpiar" secondary onPress={() => { setSaleOnly(false); setMaxPrice(5000); setSort('featured'); setCategory(null); }} /><Button label={`Ver ${results.length} productos`} onPress={() => setFilterOpen(false)} /></View>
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
  locationLabel: { color: colors.muted, fontSize: 11 },
  locationValue: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 13 },
  hero: { minHeight: 210, backgroundColor: colors.ink, borderRadius: radii.lg, marginTop: spacing.xl, overflow: 'hidden', flexDirection: 'row' },
  heroCopy: { flex: 1.25, padding: spacing.xl, zIndex: 2, gap: spacing.sm },
  heroEyebrow: { color: '#8FE0D5', fontFamily: fonts.bodyBold, fontSize: 11, letterSpacing: 1.2 },
  heroTitle: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 31, lineHeight: 32, letterSpacing: -0.2 },
  heroBody: { color: '#D6E6E4', lineHeight: 19, fontSize: 13 },
  heroButton: { alignSelf: 'flex-start', backgroundColor: colors.white, borderRadius: radii.pill, paddingHorizontal: spacing.lg, paddingVertical: 10, marginTop: spacing.sm },
  heroButtonText: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 16 },
  heroArt: { flex: 0.75, alignItems: 'center', justifyContent: 'center' },
  heroOrb: { position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: colors.teal, right: -45, top: 10 },
  categoryRow: { gap: spacing.lg, paddingRight: spacing.lg },
  categoryItem: { width: 72, alignItems: 'center', gap: spacing.sm },
  categoryIcon: { width: 62, height: 62, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  categoryName: { fontFamily: fonts.bodySemiBold, fontSize: 11, lineHeight: 14, color: colors.text, textAlign: 'center' },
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
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(3,36,38,0.48)', justifyContent: 'flex-end' },
  filterSheet: { backgroundColor: colors.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, paddingHorizontal: spacing.xl, paddingBottom: 34, maxHeight: '88%' },
  sheetHandle: { width: 48, height: 5, borderRadius: 3, backgroundColor: colors.line, alignSelf: 'center', marginVertical: spacing.md },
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
