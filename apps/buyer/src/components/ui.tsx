import { Ionicons } from '@expo/vector-icons';
import type { PropsWithChildren, ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text as NativeText,
  TextInput,
  View,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categoryById, sellerById } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { colors, fonts, formatMoney, radii, shadow, spacing } from '../theme';
import type { Product } from '../types';

export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[styles.defaultText, style]} />;
}

export function Screen({
  children,
  scroll = true,
  style,
}: PropsWithChildren<{ scroll?: boolean; style?: StyleProp<ViewStyle> }>) {
  const content = scroll ? (
    <ScrollView contentContainerStyle={[styles.screenContent, style]} showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.screenContent, styles.flex, style]}>{children}</View>
  );
  return <SafeAreaView style={styles.safe}>{content}</SafeAreaView>;
}

export function NomiMark({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  const color = light ? colors.white : colors.ink;
  return (
    <View style={styles.logoRow} accessibilityLabel="NOMI">
      <Text style={[styles.logoText, compact && styles.logoTextCompact, { color }]}>NOMI</Text>
    </View>
  );
}

export function ProductVisual({ product, style, compact = false }: { product: Product; style?: StyleProp<ViewStyle>; compact?: boolean }) {
  const category = categoryById(product.categoryId);
  return (
    <View style={[styles.productVisual, { backgroundColor: category?.color ?? colors.mint }, style]}>
      <View style={styles.visualOrbLarge} />
      <View style={styles.visualOrbSmall} />
      <View style={[styles.visualIcon, compact && styles.visualIconCompact]}>
        <Ionicons name={(category?.icon ?? 'cube-outline') as keyof typeof Ionicons.glyphMap} size={compact ? 23 : 34} color={colors.ink} />
      </View>
      {!compact ? <View style={styles.visualCategoryBadge}><Text numberOfLines={1} style={styles.visualCategory}>{category?.name ?? 'NOMI'}</Text></View> : null}
      {!compact ? <Text style={styles.visualCode}>#{product.id.toUpperCase()}</Text> : null}
    </View>
  );
}

export function SectionHeader({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

export function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
  icon,
}: {
  label: string;
  onPress?: () => void;
  secondary?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        disabled && styles.buttonDisabled,
        pressed && styles.pressed,
      ]}
    >
      {icon ? <Ionicons name={icon} size={19} color={secondary ? colors.ink : colors.white} /> : null}
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{label}</Text>
    </Pressable>
  );
}

export function Field({
  label,
  placeholder,
  secureTextEntry,
  keyboardType,
}: {
  label: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secureTextEntry}
        style={styles.field}
      />
    </View>
  );
}

export function SearchBar({ value, onChangeText, onPress }: { value?: string; onChangeText?: (value: string) => void; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.searchBar}>
      <Ionicons name="search" size={20} color={colors.muted} />
      <TextInput
        editable={!onPress}
        onChangeText={onChangeText}
        placeholder="¿Qué estás buscando?"
        placeholderTextColor={colors.muted}
        style={styles.searchInput}
        value={value}
      />
      <Ionicons name="options-outline" size={21} color={colors.ink} />
    </Pressable>
  );
}

export function ProductCard({ product, onPress, wide = false }: { product: Product; onPress: () => void; wide?: boolean }) {
  const { favorites, toggleFavorite } = useApp();
  const seller = sellerById(product.sellerId);
  const favorite = favorites.includes(product.id);
  return (
    <Pressable onPress={onPress} style={[styles.productCard, wide && styles.productCardWide]}>
      <View>
        <ProductVisual product={product} style={[styles.productImage, wide && styles.productImageWide]} />
        <Pressable
          accessibilityLabel={favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          onPress={() => toggleFavorite(product.id)}
          style={styles.favoriteButton}
        >
          <Ionicons name={favorite ? 'heart' : 'heart-outline'} color={favorite ? colors.coral : colors.ink} size={18} />
        </Pressable>
        {product.previousPrice ? <View style={styles.discountPill}><Text style={styles.discountText}>Oferta</Text></View> : null}
      </View>
      <Text numberOfLines={2} style={styles.productTitle}>{product.title}</Text>
      <Text style={styles.productPrice}>{formatMoney(product.price)}</Text>
      <View style={styles.ratingRow}>
        <Ionicons name="star" color={colors.warning} size={14} />
        <Text style={styles.ratingText}>{product.rating} · {seller?.name}</Text>
      </View>
    </Pressable>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; action?: ReactNode }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}><Ionicons name={icon} size={34} color={colors.teal} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  defaultText: { fontFamily: fonts.body },
  safe: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  screenContent: { paddingHorizontal: spacing.lg, paddingBottom: 120 },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logoText: { fontFamily: fonts.displayHeavy, fontSize: 27, letterSpacing: 1.8 },
  logoTextCompact: { fontSize: 21, letterSpacing: 1.4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.md },
  sectionTitle: { color: colors.text, fontFamily: fonts.displayBold, fontSize: 22 },
  sectionAction: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 14 },
  button: { minHeight: 52, borderRadius: radii.md, paddingHorizontal: spacing.xl, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm },
  buttonSecondary: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: colors.white, fontFamily: fonts.displayBold, fontSize: 17, letterSpacing: 0.2 },
  buttonTextSecondary: { color: colors.ink },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  fieldWrap: { gap: 7 },
  fieldLabel: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 14 },
  field: { height: 54, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, paddingHorizontal: spacing.lg, color: colors.text, fontFamily: fonts.body, fontSize: 16, backgroundColor: colors.white },
  searchBar: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: radii.md, paddingHorizontal: spacing.md, ...shadow },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.text },
  productCard: { width: 170, gap: 5, marginRight: spacing.md },
  productCardWide: { width: '48%', marginRight: 0, marginBottom: spacing.xl },
  productImage: { width: 170, height: 176, borderRadius: radii.md, backgroundColor: colors.surface },
  productImageWide: { width: '100%', aspectRatio: 1, height: undefined },
  productVisual: { overflow: 'hidden', position: 'relative', justifyContent: 'center', alignItems: 'center' },
  visualOrbLarge: { position: 'absolute', width: 120, height: 120, borderRadius: 60, right: -28, top: -32, backgroundColor: 'rgba(255,255,255,0.48)' },
  visualOrbSmall: { position: 'absolute', width: 48, height: 48, borderRadius: 24, left: -10, bottom: 18, backgroundColor: 'rgba(7,147,146,0.18)' },
  visualIcon: { width: 68, height: 68, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.78)', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-4deg' }] },
  visualIconCompact: { width: 38, height: 38, borderRadius: 13 },
  visualCategoryBadge: { position: 'absolute', left: 9, top: 9, maxWidth: '70%', paddingHorizontal: 9, paddingVertical: 5, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.82)' },
  visualCategory: { fontFamily: fonts.bodyBold, color: colors.ink, fontSize: 9 },
  visualCode: { position: 'absolute', right: 10, bottom: 9, fontFamily: fonts.bodySemiBold, color: colors.ink, opacity: 0.48, fontSize: 9 },
  productTitle: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 14, lineHeight: 19 },
  productPrice: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 19 },
  favoriteButton: { position: 'absolute', top: 8, right: 8, width: 34, height: 34, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  discountPill: { position: 'absolute', bottom: 8, left: 8, backgroundColor: colors.coral, paddingVertical: 4, paddingHorizontal: 8, borderRadius: radii.pill },
  discountText: { color: colors.white, fontFamily: fonts.bodyBold, fontSize: 11 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: colors.muted, fontSize: 11, flex: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl, gap: spacing.md, minHeight: 420 },
  emptyIcon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
  emptyTitle: { fontFamily: fonts.displayHeavy, fontSize: 25, color: colors.ink, textAlign: 'center' },
  emptyBody: { fontSize: 15, lineHeight: 22, color: colors.muted, textAlign: 'center', marginBottom: spacing.sm },
});
