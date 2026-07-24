import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PageHeader, Screen, Text } from '../components/ui';
import { productById } from '../data/catalog';
import { reviewsForProduct } from '../data/experience';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Reviews'>;

export function ReviewsScreen({ route, navigation }: Props) {
  const product = productById(route.params.productId);
  const reviews = useMemo(() => reviewsForProduct(route.params.productId), [route.params.productId]);
  const [filter, setFilter] = useState<'all' | 5 | 4>('all');
  const [helpfulIds, setHelpfulIds] = useState<string[]>([]);
  const visibleReviews = reviews.filter((review) => filter === 'all' || review.rating === filter);

  if (!product) return null;

  return (
    <Screen header={<PageHeader title="Opiniones" onBack={() => navigation.goBack()} />}>
      <Text numberOfLines={2} style={styles.productName}>{product.title}</Text>
      <View style={styles.summary}>
        <View style={styles.scoreCopy}><Text style={styles.score}>{product.rating}</Text><View style={styles.stars}>{[1, 2, 3, 4, 5].map((star) => <Ionicons key={star} name="star" size={16} color={colors.warning} />)}</View><Text style={styles.reviewCount}>{product.reviewCount} opiniones</Text></View>
        <View style={styles.bars}>{[5, 4, 3, 2, 1].map((rating) => <View key={rating} style={styles.barRow}><Text style={styles.barLabel}>{rating}</Text><View style={styles.barTrack}><View style={[styles.barFill, { width: `${rating === 5 ? 78 : rating === 4 ? 17 : rating === 3 ? 4 : 1}%` }]} /></View></View>)}</View>
      </View>
      <View accessibilityRole="radiogroup" style={styles.filters}>{([['all', 'Todas'], [5, '5 estrellas'], [4, '4 estrellas']] as const).map(([value, label]) => <Pressable accessibilityRole="radio" accessibilityState={{ checked: filter === value }} key={String(value)} onPress={() => setFilter(value)} style={[styles.filter, filter === value && styles.filterActive]}><Text style={[styles.filterText, filter === value && styles.filterTextActive]}>{label}</Text></Pressable>)}</View>
      <View style={styles.reviewList}>
        {visibleReviews.map((review) => (
          <View key={review.id} style={styles.review}>
            <View style={styles.reviewHeader}><View style={styles.avatar}><Text style={styles.avatarText}>{review.initials}</Text></View><View style={styles.authorCopy}><Text style={styles.author}>{review.author}</Text><View style={styles.verifiedRow}>{review.verified ? <Ionicons name="checkmark-circle" size={14} color={colors.success} /> : null}<Text style={styles.verified}>{review.verified ? 'Compra verificada' : 'Opinión'}</Text></View></View><Text style={styles.date}>{review.date}</Text></View>
            <View style={styles.reviewStars}>{[1, 2, 3, 4, 5].map((star) => <Ionicons key={star} name={star <= review.rating ? 'star' : 'star-outline'} size={14} color={colors.warning} />)}</View>
            <Text style={styles.body}>{review.body}</Text>
            <Pressable accessibilityRole="button" accessibilityState={{ selected: helpfulIds.includes(review.id) }} onPress={() => setHelpfulIds((current) => current.includes(review.id) ? current.filter((id) => id !== review.id) : [...current, review.id])} style={[styles.helpful, helpfulIds.includes(review.id) && styles.helpfulActive]}><Ionicons name={helpfulIds.includes(review.id) ? 'thumbs-up' : 'thumbs-up-outline'} size={15} color={helpfulIds.includes(review.id) ? colors.tealDark : colors.muted} /><Text style={[styles.helpfulText, helpfulIds.includes(review.id) && styles.helpfulTextActive]}>{helpfulIds.includes(review.id) ? 'Te resultó útil' : 'Útil'}</Text></Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  productName: { color: colors.muted, fontSize: 13, lineHeight: 18, marginBottom: spacing.lg },
  summary: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, backgroundColor: colors.surface, borderRadius: radii.lg, padding: spacing.xl },
  scoreCopy: { alignItems: 'center' },
  score: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 45 },
  stars: { flexDirection: 'row', gap: 2 },
  reviewCount: { color: colors.muted, fontSize: 10, marginTop: 5 },
  bars: { flex: 1, gap: 5 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  barLabel: { width: 10, color: colors.muted, fontSize: 10 },
  barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.line, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: colors.warning },
  filters: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.xl },
  filter: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, paddingHorizontal: spacing.md, paddingVertical: 9 },
  filterActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  filterText: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  filterTextActive: { color: colors.white },
  reviewList: { gap: spacing.md },
  review: { borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: spacing.lg },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 12 },
  authorCopy: { flex: 1 },
  author: { color: colors.text, fontFamily: fonts.bodyBold },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  verified: { color: colors.success, fontSize: 10 },
  date: { color: colors.muted, fontSize: 10 },
  reviewStars: { flexDirection: 'row', gap: 2, marginTop: spacing.md },
  body: { color: colors.text, fontSize: 13, lineHeight: 20, marginTop: spacing.sm },
  helpful: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: spacing.md, paddingVertical: 6 },
  helpfulActive: { backgroundColor: colors.mint, borderRadius: radii.pill, paddingHorizontal: spacing.sm },
  helpfulText: { color: colors.muted, fontFamily: fonts.bodySemiBold, fontSize: 11 },
  helpfulTextActive: { color: colors.tealDark },
});
