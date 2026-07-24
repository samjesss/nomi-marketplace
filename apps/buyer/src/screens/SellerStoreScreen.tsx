import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { PageHeader, ProductCard, Screen, Text } from '../components/ui';
import { categoryById, products, sellerById } from '../data/catalog';
import { colors, fonts, radii, shadow, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SellerStore'>;

export function SellerStoreScreen({ route, navigation }: Props) {
  const seller = sellerById(route.params.sellerId);
  const [following, setFollowing] = useState(false);
  const [onlyDeals, setOnlyDeals] = useState(false);
  const sellerProducts = useMemo(
    () => products.filter((product) => product.sellerId === route.params.sellerId && (!onlyDeals || product.previousPrice)),
    [onlyDeals, route.params.sellerId],
  );

  if (!seller) return null;
  const storeCategories = seller.storefront.categoryIds.map(categoryById).filter((category) => Boolean(category));

  return (
    <Screen header={<PageHeader title="Tienda" onBack={() => navigation.goBack()} />} style={styles.screen}>
      <LinearGradient colors={[seller.storefront.primaryColor, seller.storefront.secondaryColor]} style={styles.hero}>
        <View style={[styles.heroOrb, { backgroundColor: seller.storefront.accentColor }]} />
        <View style={[styles.storeMark, { backgroundColor: seller.storefront.accentColor }]}><Ionicons name={seller.storefront.icon as keyof typeof Ionicons.glyphMap} size={32} color={seller.storefront.primaryColor} /></View>
        <View style={styles.heroNameRow}>
          <Text style={styles.name}>{seller.name}</Text>
          {seller.verified ? <Ionicons name="checkmark-circle" size={21} color="#8FE0D5" /> : null}
        </View>
        <Text style={styles.tagline}>{seller.storefront.tagline}</Text>
        <Text style={styles.location}>{seller.location}</Text>
        <View style={styles.categoryPills}>
          {storeCategories.map((category) => category ? <View key={category.id} style={styles.categoryPill}><Text style={styles.categoryPillText}>{category.name}</Text></View> : null)}
        </View>
        <View style={styles.heroActions}>
          <Pressable accessibilityRole="button" onPress={() => setFollowing((value) => !value)} style={[styles.followButton, following && { backgroundColor: seller.storefront.accentColor }]}><Ionicons name={following ? 'checkmark' : 'add'} size={18} color={seller.storefront.primaryColor} /><Text style={[styles.followText, { color: seller.storefront.primaryColor }]}>{following ? 'Siguiendo' : 'Seguir tienda'}</Text></Pressable>
          <Pressable accessibilityLabel="Compartir tienda" accessibilityRole="button" onPress={() => Share.share({ message: `Conocé ${seller.name} en NOMI` })} style={styles.shareButton}><Ionicons name="share-outline" size={20} color={colors.white} /></Pressable>
        </View>
      </LinearGradient>
      <View style={styles.content}>
        <View style={styles.stats}>
          <View style={styles.stat}><Text style={styles.statValue}>{seller.rating}</Text><Text style={styles.statLabel}>calificación</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.stat}><Text style={styles.statValue}>{seller.salesCount}+</Text><Text style={styles.statLabel}>ventas</Text></View>
          <View style={styles.statDivider} />
          <View style={styles.stat}><Text style={styles.statValue}>{seller.memberSince}</Text><Text style={styles.statLabel}>desde</Text></View>
        </View>
        <Text style={styles.description}>{seller.description}</Text>
        <View style={styles.response}><Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.tealDark} /><Text style={styles.responseText}>{seller.responseTime}</Text></View>
        <View style={styles.catalogHeader}><View style={styles.catalogCopy}><Text style={styles.catalogEyebrow}>COLECCIÓN DESTACADA</Text><Text numberOfLines={2} style={styles.catalogTitle}>{seller.storefront.collectionTitle}</Text><Text style={styles.catalogCount}>{sellerProducts.length} productos</Text></View><Pressable accessibilityRole="button" accessibilityState={{ selected: onlyDeals }} onPress={() => setOnlyDeals((value) => !value)} style={[styles.dealChip, onlyDeals && styles.dealChipActive]}><Ionicons name="pricetag-outline" size={15} color={onlyDeals ? colors.white : colors.ink} /><Text style={[styles.dealChipText, onlyDeals && styles.dealChipTextActive]}>Ofertas</Text></Pressable></View>
        <View style={styles.grid}>{sellerProducts.map((product) => <ProductCard key={product.id} wide product={product} onPress={() => navigation.navigate('Product', { productId: product.id })} />)}</View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 0 },
  hero: { minHeight: 330, padding: spacing.xl, overflow: 'hidden' },
  heroOrb: { position: 'absolute', width: 210, height: 210, borderRadius: 105, backgroundColor: colors.teal, opacity: 0.48, right: -58, top: -54 },
  storeMark: { width: 64, height: 64, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  heroNameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  name: { flexShrink: 1, color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 31 },
  tagline: { color: colors.white, fontFamily: fonts.bodySemiBold, fontSize: 14, marginTop: 5 },
  location: { color: '#E2EEEC', fontSize: 12, marginTop: 5, opacity: 0.9 },
  categoryPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.md },
  categoryPill: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)', borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 10, paddingVertical: 5 },
  categoryPillText: { color: colors.white, fontFamily: fonts.bodySemiBold, fontSize: 9 },
  heroActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  followButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.white, paddingHorizontal: spacing.lg },
  followText: { color: colors.ink, fontFamily: fonts.bodyBold },
  shareButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)', alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: spacing.lg },
  stats: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', borderRadius: radii.lg, backgroundColor: colors.white, paddingVertical: spacing.lg, marginTop: -28, ...shadow },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 20 },
  statLabel: { color: colors.muted, fontSize: 10, marginTop: 2 },
  statDivider: { width: 1, height: 28, backgroundColor: colors.line },
  description: { color: colors.text, fontSize: 14, lineHeight: 21, marginTop: spacing.xl },
  response: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  responseText: { color: colors.tealDark, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  catalogHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginVertical: spacing.xl },
  catalogCopy: { flex: 1, paddingRight: spacing.md },
  catalogEyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  catalogTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 26, marginTop: 3 },
  catalogCount: { color: colors.muted, fontSize: 11, marginTop: 4 },
  dealChip: { flexDirection: 'row', gap: 5, alignItems: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: 9 },
  dealChipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  dealChipText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 12 },
  dealChipTextActive: { color: colors.white },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
});
