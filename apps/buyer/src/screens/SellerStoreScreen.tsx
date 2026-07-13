import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { PageHeader, ProductCard, Screen, Text } from '../components/ui';
import { products, sellerById } from '../data/catalog';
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

  return (
    <Screen style={styles.screen}>
      <View style={styles.headerWrap}>
        <PageHeader title="Tienda" onBack={() => navigation.goBack()} />
      </View>
      <LinearGradient colors={[colors.inkDeep, colors.tealDark]} style={styles.hero}>
        <View style={styles.heroOrb} />
        <View style={styles.storeMark}><Ionicons name="storefront" size={32} color={colors.tealDark} /></View>
        <View style={styles.heroNameRow}>
          <Text style={styles.name}>{seller.name}</Text>
          {seller.verified ? <Ionicons name="checkmark-circle" size={21} color="#8FE0D5" /> : null}
        </View>
        <Text style={styles.location}>{seller.location}</Text>
        <View style={styles.heroActions}>
          <Pressable onPress={() => setFollowing((value) => !value)} style={[styles.followButton, following && styles.followingButton]}><Ionicons name={following ? 'checkmark' : 'add'} size={18} color={following ? colors.white : colors.ink} /><Text style={[styles.followText, following && styles.followingText]}>{following ? 'Siguiendo' : 'Seguir tienda'}</Text></Pressable>
          <Pressable accessibilityLabel="Compartir tienda" onPress={() => Share.share({ message: `Conocé ${seller.name} en NOMI` })} style={styles.shareButton}><Ionicons name="share-outline" size={20} color={colors.white} /></Pressable>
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
        <View style={styles.catalogHeader}><View><Text style={styles.catalogEyebrow}>CATÁLOGO</Text><Text style={styles.catalogTitle}>{sellerProducts.length} productos</Text></View><Pressable onPress={() => setOnlyDeals((value) => !value)} style={[styles.dealChip, onlyDeals && styles.dealChipActive]}><Ionicons name="pricetag-outline" size={15} color={onlyDeals ? colors.white : colors.ink} /><Text style={[styles.dealChipText, onlyDeals && styles.dealChipTextActive]}>Ofertas</Text></Pressable></View>
        <View style={styles.grid}>{sellerProducts.map((product) => <ProductCard key={product.id} wide product={product} onPress={() => navigation.navigate('Product', { productId: product.id })} />)}</View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 0 },
  headerWrap: { paddingHorizontal: spacing.lg },
  hero: { minHeight: 255, padding: spacing.xl, overflow: 'hidden' },
  heroOrb: { position: 'absolute', width: 210, height: 210, borderRadius: 105, backgroundColor: colors.teal, opacity: 0.48, right: -58, top: -54 },
  storeMark: { width: 64, height: 64, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  heroNameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  name: { flexShrink: 1, color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 31 },
  location: { color: '#D2E6E3', marginTop: 4 },
  heroActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  followButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radii.pill, backgroundColor: colors.white, paddingHorizontal: spacing.lg },
  followingButton: { backgroundColor: colors.teal },
  followText: { color: colors.ink, fontFamily: fonts.bodyBold },
  followingText: { color: colors.white },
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
  catalogEyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  catalogTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 24, marginTop: 3 },
  dealChip: { flexDirection: 'row', gap: 5, alignItems: 'center', borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: 9 },
  dealChipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  dealChipText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 12 },
  dealChipTextActive: { color: colors.white },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
});
