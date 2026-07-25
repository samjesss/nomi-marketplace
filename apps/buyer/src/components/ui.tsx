import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { type PropsWithChildren, type ReactNode, type RefObject, useState } from 'react';
import {
  Platform,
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
import Reanimated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { categoryById, sellerById } from '../data/catalog';
import { productImageById } from '../data/productImages';
import { motion } from '../motion';
import { useApp } from '../store/AppContext';
import { colors, fonts, formatMoney, radii, shadow, spacing } from '../theme';
import type { Product } from '../types';

const tabScreenEdges = ['top', 'left', 'right'] as const;

export function Text({ style, ...props }: TextProps) {
  return <NativeText {...props} style={[styles.defaultText, style]} />;
}

export function Screen({
  children,
  footer,
  header,
  scroll = true,
  style,
  tabScreen = false,
}: PropsWithChildren<{
  footer?: ReactNode;
  header?: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  tabScreen?: boolean;
}>) {
  const content = scroll ? (
    <ScrollView
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      contentContainerStyle={[styles.screenContent, tabScreen ? styles.screenContentForTab : undefined, header ? styles.screenContentWithHeader : undefined, footer ? styles.screenContentWithFooter : undefined, style]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      style={styles.flex}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.screenContent, tabScreen ? styles.screenContentForTab : undefined, header ? styles.screenContentWithHeader : undefined, footer ? styles.screenContentWithFooter : undefined, styles.flex, style]}>{children}</View>
  );
  return (
    <SafeAreaView edges={tabScreen ? tabScreenEdges : undefined} style={styles.safe}>
      {header ? <View style={styles.screenHeader}>{header}</View> : null}
      {content}
      {footer ? <View style={styles.screenFooter}>{footer}</View> : null}
    </SafeAreaView>
  );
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
  const source = productImageById(product.id);
  const [imageError, setImageError] = useState(false);

  return (
    <View style={[styles.productVisual, { backgroundColor: category?.color ?? colors.mint }, style]}>
      <View style={styles.visualOrbLarge} />
      <View style={styles.visualOrbSmall} />
      <View style={[styles.visualIcon, compact && styles.visualIconCompact]}>
        <Ionicons name={(category?.icon ?? 'cube-outline') as keyof typeof Ionicons.glyphMap} size={compact ? 23 : 34} color={colors.ink} />
      </View>
      {source && !imageError ? (
        <ExpoImage
          accessibilityLabel={product.title}
          cachePolicy="memory-disk"
          contentFit="cover"
          onError={() => setImageError(true)}
          source={source}
          style={styles.productPhoto}
          transition={150}
        />
      ) : null}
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

export function ActionSectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable accessibilityRole="button" hitSlop={8} onPress={onAction} style={({ pressed }) => pressed && styles.inlinePressed}>
        <Text style={styles.sectionAction}>{action}</Text>
      </Pressable>
    </View>
  );
}

export function PageHeader({
  title,
  onBack,
  action,
  onAction,
}: {
  title: string;
  onBack: () => void;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.pageHeader}>
      <IconButton icon="arrow-back" label="Volver" onPress={onBack} />
      <Text numberOfLines={1} style={styles.pageHeaderTitle}>{title}</Text>
      {action && onAction ? (
        <Pressable accessibilityRole="button" hitSlop={8} onPress={onAction} style={styles.pageHeaderAction}>
          <Text style={styles.pageHeaderActionText}>{action}</Text>
        </Pressable>
      ) : <View style={styles.pageHeaderSpacer} />}
    </View>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  badge,
  light = false,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  badge?: number;
  light?: boolean;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, light && styles.iconButtonLight, pressed && styles.pressed]}
    >
      <Ionicons name={icon} size={21} color={light ? colors.white : colors.ink} />
      {badge ? <View style={styles.iconBadge}><Text style={styles.iconBadgeText}>{Math.min(badge, 9)}</Text></View> : null}
    </Pressable>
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
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    if (disabled) return;
    scale.value = withSpring(motion.scale.buttonPressed, motion.spring.press);
  };
  const handlePressOut = () => {
    if (disabled) return;
    scale.value = withSpring(1, motion.spring.press);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Reanimated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.button,
          secondary && styles.buttonSecondary,
          disabled && styles.buttonDisabled,
        ]}
      >
        {icon ? <Ionicons name={icon} size={19} color={secondary ? colors.ink : colors.white} /> : null}
        <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{label}</Text>
      </Pressable>
    </Reanimated.View>
  );
}

export function Field({
  label,
  placeholder,
  secureTextEntry,
  keyboardType,
  value,
  onChangeText,
  multiline = false,
  autoFocus = false,
  maxLength,
  error,
  hint,
}: {
  label: string;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad';
  value?: string;
  onChangeText?: (value: string) => void;
  multiline?: boolean;
  autoFocus?: boolean;
  maxLength?: number;
  error?: string;
  hint?: string;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityHint={error ?? hint}
        autoCapitalize={keyboardType === 'email-address' ? 'none' : 'sentences'}
        autoFocus={autoFocus}
        keyboardType={keyboardType}
        maxLength={maxLength}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secureTextEntry}
        style={[styles.field, multiline && styles.fieldMultiline, error && styles.fieldError]}
        textAlignVertical={multiline ? 'top' : 'center'}
        value={value}
      />
      {error ? <Text accessibilityLiveRegion="polite" style={styles.fieldErrorText}>{error}</Text> : hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

export function SearchBar({
  value,
  onChangeText,
  onPress,
  onFilterPress,
  onBlur,
  onFocus,
  onSubmitEditing,
  inputRef,
}: {
  value?: string;
  onChangeText?: (value: string) => void;
  onPress?: () => void;
  onFilterPress?: () => void;
  onBlur?: () => void;
  onFocus?: () => void;
  onSubmitEditing?: () => void;
  inputRef?: RefObject<TextInput | null>;
}) {
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search" size={20} color={colors.muted} />
      {onPress ? (
        <Pressable accessibilityRole="button" onPress={onPress} style={styles.searchTrigger}>
          <Text numberOfLines={1} style={value ? styles.searchValue : styles.searchPlaceholder}>{value || '¿Qué estás buscando?'}</Text>
        </Pressable>
      ) : (
        <TextInput
          accessibilityLabel="Buscar productos"
          onBlur={onBlur}
          onChangeText={onChangeText}
          onFocus={onFocus}
          onSubmitEditing={onSubmitEditing}
          placeholder="¿Qué estás buscando?"
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          ref={inputRef}
          style={styles.searchInput}
          value={value}
        />
      )}
      {onFilterPress ? (
        <Pressable
          accessibilityLabel="Abrir filtros"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onFilterPress}
          style={({ pressed }) => [styles.searchFilter, pressed && styles.inlinePressed]}
        >
          <Ionicons name="options-outline" size={21} color={colors.ink} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ProductCard({ product, onPress, wide = false }: { product: Product; onPress: () => void; wide?: boolean }) {
  const { favorites, toggleFavorite } = useApp();
  const seller = sellerById(product.sellerId);
  const favorite = favorites.includes(product.id);
  const scale = useSharedValue(1);

  const handlePressIn = () => {
    scale.value = withSpring(motion.scale.cardPressed, motion.spring.press);
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, motion.spring.press);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Reanimated.View style={[styles.productCard, wide && styles.productCardWide, animatedStyle]}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.productCardMain}
      >
        <View>
          <ProductVisual product={product} style={[styles.productImage, wide && styles.productImageWide]} />
          {product.previousPrice ? <View style={styles.discountPill}><Text style={styles.discountText}>Oferta</Text></View> : null}
        </View>
        <Text numberOfLines={2} style={styles.productTitle}>{product.title}</Text>
        <Text style={styles.productPrice}>{formatMoney(product.price)}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" color={colors.warning} size={14} />
          <Text style={styles.ratingText}>{product.rating} · {seller?.name}</Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
        accessibilityRole="button"
        hitSlop={4}
        onPress={() => toggleFavorite(product.id)}
        style={styles.favoriteButton}
      >
        <Ionicons name={favorite ? 'heart' : 'heart-outline'} color={favorite ? colors.coral : colors.ink} size={18} />
      </Pressable>
    </Reanimated.View>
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
  screenContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  screenContentForTab: { paddingBottom: spacing.sm },
  screenContentWithHeader: { paddingTop: spacing.lg },
  screenContentWithFooter: { paddingBottom: spacing.xl },
  screenHeader: { backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.line, paddingHorizontal: spacing.lg, zIndex: 20 },
  screenFooter: { backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.md, zIndex: 20 },
  logoRow: { flexDirection: 'row', alignItems: 'center' },
  logoText: { fontFamily: fonts.displayHeavy, fontSize: 27, letterSpacing: 1.8 },
  logoTextCompact: { fontSize: 21, letterSpacing: 1.4 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xl, marginBottom: spacing.md },
  sectionTitle: { color: colors.text, fontFamily: fonts.displayBold, fontSize: 22 },
  sectionAction: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 14 },
  pageHeader: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageHeaderTitle: { flex: 1, color: colors.ink, fontFamily: fonts.displayBold, fontSize: 21, textAlign: 'center', marginHorizontal: spacing.sm },
  pageHeaderAction: { minWidth: 46, alignItems: 'flex-end' },
  pageHeaderActionText: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 12 },
  pageHeaderSpacer: { width: 44 },
  iconButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  iconButtonLight: { borderColor: 'rgba(255,255,255,0.24)', backgroundColor: 'rgba(255,255,255,0.12)' },
  iconBadge: { position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: colors.coral, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  iconBadgeText: { color: colors.white, fontFamily: fonts.bodyBold, fontSize: 9 },
  button: { minHeight: 52, borderRadius: radii.md, paddingHorizontal: spacing.xl, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: spacing.sm },
  buttonSecondary: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: colors.white, fontFamily: fonts.displayBold, fontSize: 17, letterSpacing: 0.2 },
  buttonTextSecondary: { color: colors.ink },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  inlinePressed: { opacity: 0.55 },
  cardPressed: { opacity: 0.87, transform: [{ scale: 0.985 }] },
  fieldWrap: { gap: 7 },
  fieldLabel: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 14 },
  field: { height: 54, borderWidth: 1, borderColor: colors.line, borderRadius: radii.md, paddingHorizontal: spacing.lg, color: colors.text, fontFamily: fonts.body, fontSize: 16, backgroundColor: colors.white },
  fieldMultiline: { height: 104, paddingTop: spacing.md },
  fieldError: { borderColor: colors.danger, backgroundColor: '#FFFAFA' },
  fieldErrorText: { color: colors.danger, fontSize: 11, lineHeight: 16 },
  fieldHint: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  searchBar: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white, borderRadius: radii.md, paddingHorizontal: spacing.md, ...shadow },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.text, paddingVertical: 0 },
  searchTrigger: { flex: 1, height: '100%', justifyContent: 'center' },
  searchPlaceholder: { color: colors.muted, fontFamily: fonts.body, fontSize: 16 },
  searchValue: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 16 },
  searchFilter: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: colors.surface },
  productCard: { width: 170, marginRight: spacing.md, position: 'relative' },
  productCardWide: { width: '48%', maxWidth: '48%', marginRight: 0, marginBottom: spacing.xl },
  productCardMain: { gap: 5 },
  productImage: { width: 170, height: 176, borderRadius: radii.md, backgroundColor: colors.surface },
  productImageWide: { width: '100%', aspectRatio: 1, height: undefined },
  productVisual: { overflow: 'hidden', position: 'relative', justifyContent: 'center', alignItems: 'center' },
  productPhoto: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  visualOrbLarge: { position: 'absolute', width: 120, height: 120, borderRadius: 60, right: -28, top: -32, backgroundColor: 'rgba(255,255,255,0.48)' },
  visualOrbSmall: { position: 'absolute', width: 48, height: 48, borderRadius: 24, left: -10, bottom: 18, backgroundColor: 'rgba(7,147,146,0.18)' },
  visualIcon: { width: 68, height: 68, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.78)', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-4deg' }] },
  visualIconCompact: { width: 38, height: 38, borderRadius: 13 },
  visualCategoryBadge: { position: 'absolute', left: 9, top: 9, maxWidth: '58%', paddingHorizontal: 9, paddingVertical: 5, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.82)' },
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
