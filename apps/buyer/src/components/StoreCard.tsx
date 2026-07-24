import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from './ui';
import { colors, fonts, radii, spacing } from '../theme';
import type { Seller } from '../types';

type StoreCardProps = {
  seller: Seller;
  onPress: () => void;
  wide?: boolean;
};

export function StoreCard({ seller, onPress, wide = false }: StoreCardProps) {
  const { storefront } = seller;

  return (
    <Pressable
      accessibilityHint="Abre el escaparate de esta tienda"
      accessibilityLabel={`Abrir tienda ${seller.name}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, wide && styles.cardWide, pressed && styles.cardPressed]}
    >
      <View style={[styles.brandStrip, { backgroundColor: storefront.primaryColor }]} />
      <View style={[styles.storeIcon, { backgroundColor: storefront.accentColor }]}>
        <Ionicons name={storefront.icon as keyof typeof Ionicons.glyphMap} size={23} color={storefront.primaryColor} />
      </View>
      <View style={styles.storeCopy}>
        <View style={styles.storeNameRow}>
          <Text numberOfLines={1} style={styles.storeName}>{seller.name}</Text>
          {seller.verified ? <Ionicons name="checkmark-circle" size={15} color={colors.teal} /> : null}
        </View>
        <Text numberOfLines={1} style={styles.tagline}>{storefront.tagline}</Text>
        <Text style={styles.storeMeta}>{seller.rating} ★ · {seller.salesCount}+ ventas</Text>
      </View>
      <View style={styles.arrow}>
        <Ionicons name="chevron-forward" size={17} color={colors.ink} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 300,
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.lg,
    padding: spacing.md,
    paddingLeft: spacing.lg,
    backgroundColor: colors.white,
  },
  cardWide: { width: '100%', minHeight: 116 },
  cardPressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  brandStrip: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 5 },
  storeIcon: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  storeCopy: { flex: 1, minWidth: 0 },
  storeNameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  storeName: { flexShrink: 1, color: colors.text, fontFamily: fonts.bodyBold, fontSize: 14 },
  tagline: { color: colors.text, fontSize: 11, marginTop: 4 },
  storeMeta: { color: colors.muted, fontSize: 10, marginTop: 5 },
  arrow: { width: 31, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
});
