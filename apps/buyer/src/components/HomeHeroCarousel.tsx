import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { FlatList, Platform, Pressable, StyleSheet, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { colors, fonts, radii, spacing } from '../theme';
import { motion, useReducedMotionPreference } from '../motion';
import { Text } from './ui';

type HeroSlide = {
  id: 'local' | 'popular' | 'deals';
  eyebrow: string;
  title: string;
  body: string;
  action: string;
  background: string;
  accent: string;
  eyebrowColor: string;
  bodyColor: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const heroSlides: HeroSlide[] = [
  {
    id: 'local',
    eyebrow: 'COMPRÁ LOCAL',
    title: 'Lo bueno está más cerca',
    body: 'Productos de Managua con entrega rastreable.',
    action: 'Explorar',
    background: colors.ink,
    accent: colors.teal,
    eyebrowColor: '#8FE0D5',
    bodyColor: '#D6E6E4',
    icon: 'bag-handle',
  },
  {
    id: 'popular',
    eyebrow: 'FAVORITO DE LA SEMANA',
    title: 'Lino fresco para días de sol',
    body: 'Una de las piezas mejor valoradas por la comunidad.',
    action: 'Ver favorito',
    background: '#713A45',
    accent: '#E99AA8',
    eyebrowColor: '#FFD4DC',
    bodyColor: '#F9E8EB',
    icon: 'shirt',
  },
  {
    id: 'deals',
    eyebrow: 'OFERTAS ACTIVAS',
    title: 'Hallazgos que valen la pena',
    body: 'Precios especiales de negocios locales, por tiempo limitado.',
    action: 'Ver ofertas',
    background: '#17564E',
    accent: '#E8A637',
    eyebrowColor: '#BDE9DC',
    bodyColor: '#E2F1ED',
    icon: 'pricetag',
  },
];

type HomeHeroCarouselProps = {
  onExplore: () => void;
  onOpenPopular: () => void;
  onOpenDeals: () => void;
};

type LoopSlide = {
  key: string;
  logicalIndex: number;
  slide: HeroSlide;
};

const loopSlides: LoopSlide[] = [
  { key: 'loop-tail', logicalIndex: heroSlides.length - 1, slide: heroSlides[heroSlides.length - 1]! },
  ...heroSlides.map((slide, logicalIndex) => ({ key: slide.id, logicalIndex, slide })),
  { key: 'loop-head', logicalIndex: 0, slide: heroSlides[0]! },
];

export function HomeHeroCarousel({ onExplore, onOpenDeals, onOpenPopular }: HomeHeroCarouselProps) {
  const reducedMotion = useReducedMotionPreference();
  const listRef = useRef<FlatList<LoopSlide>>(null);
  const activeIndexRef = useRef(0);
  const physicalIndexRef = useRef(1);
  const autoPlayResumeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const loopResetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [heroWidth, setHeroWidth] = useState(0);

  useEffect(() => {
    if (reducedMotion || !autoPlay || !heroWidth) return undefined;
    const timer = setInterval(() => {
      const nextPhysicalIndex = physicalIndexRef.current + 1;
      const nextLogicalIndex = nextPhysicalIndex === loopSlides.length - 1 ? 0 : nextPhysicalIndex - 1;
      physicalIndexRef.current = nextPhysicalIndex;
      activeIndexRef.current = nextLogicalIndex;
      setActiveIndex(nextLogicalIndex);
      listRef.current?.scrollToOffset({ animated: !reducedMotion, offset: nextPhysicalIndex * heroWidth });
      if (nextPhysicalIndex === loopSlides.length - 1) {
        if (loopResetTimer.current) clearTimeout(loopResetTimer.current);
        loopResetTimer.current = setTimeout(() => {
          if (physicalIndexRef.current !== loopSlides.length - 1) return;
          physicalIndexRef.current = 1;
          listRef.current?.scrollToOffset({ animated: false, offset: heroWidth });
        }, motion.duration.carouselLoopReset);
      }
    }, motion.duration.carouselInterval);
    return () => clearInterval(timer);
  }, [autoPlay, heroWidth, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      setAutoPlay(false);
      if (autoPlayResumeTimer.current) clearTimeout(autoPlayResumeTimer.current);
    } else {
      setAutoPlay(true);
    }
  }, [reducedMotion]);

  useEffect(() => () => {
    if (autoPlayResumeTimer.current) clearTimeout(autoPlayResumeTimer.current);
    if (loopResetTimer.current) clearTimeout(loopResetTimer.current);
  }, []);

  useEffect(() => {
    if (!heroWidth) return;
    listRef.current?.scrollToOffset({ animated: false, offset: physicalIndexRef.current * heroWidth });
  }, [heroWidth]);

  const pauseAutoPlayTemporarily = () => {
    setAutoPlay(false);
    if (autoPlayResumeTimer.current) clearTimeout(autoPlayResumeTimer.current);
    if (!reducedMotion) {
      autoPlayResumeTimer.current = setTimeout(() => setAutoPlay(true), motion.duration.carouselResumeDelay);
    }
  };

  const selectSlide = (index: number) => {
    if (!heroWidth) return;
    pauseAutoPlayTemporarily();
    activeIndexRef.current = index;
    physicalIndexRef.current = index + 1;
    setActiveIndex(index);
    listRef.current?.scrollToOffset({ animated: !reducedMotion, offset: (index + 1) * heroWidth });
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== heroWidth) setHeroWidth(nextWidth);
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!heroWidth) return;
    const physicalIndex = Math.max(0, Math.min(loopSlides.length - 1, Math.round(event.nativeEvent.contentOffset.x / heroWidth)));
    const loopedFromTail = physicalIndex === 0;
    const loopedFromHead = physicalIndex === loopSlides.length - 1;
    const logicalIndex = loopedFromTail ? heroSlides.length - 1 : loopedFromHead ? 0 : physicalIndex - 1;
    const normalizedPhysicalIndex = loopedFromTail ? heroSlides.length : loopedFromHead ? 1 : physicalIndex;

    activeIndexRef.current = logicalIndex;
    physicalIndexRef.current = normalizedPhysicalIndex;
    setActiveIndex(logicalIndex);

    if (normalizedPhysicalIndex !== physicalIndex) {
      requestAnimationFrame(() => {
        listRef.current?.scrollToOffset({ animated: false, offset: normalizedPhysicalIndex * heroWidth });
      });
    }
  };

  const runAction = (slideId: HeroSlide['id']) => {
    if (slideId === 'popular') onOpenPopular();
    else if (slideId === 'deals') onOpenDeals();
    else onExplore();
  };

  return (
    <View onLayout={handleLayout} style={styles.frame}>
      {heroWidth ? (
        <FlatList
          data={loopSlides}
          decelerationRate="fast"
          getItemLayout={(_, index) => ({ index, length: heroWidth, offset: heroWidth * index })}
          horizontal
          initialScrollIndex={1}
          keyExtractor={(item) => item.key}
          onMomentumScrollEnd={handleScrollEnd}
          onScrollBeginDrag={pauseAutoPlayTemporarily}
          pagingEnabled
          ref={listRef}
          renderItem={({ item }) => (
            <View
              accessibilityElementsHidden={activeIndex !== item.logicalIndex}
              importantForAccessibility={activeIndex === item.logicalIndex ? 'yes' : 'no-hide-descendants'}
              style={[styles.slide, { backgroundColor: item.slide.background, width: heroWidth }]}
            >
              <View style={styles.copy}>
                <Text style={[styles.eyebrow, { color: item.slide.eyebrowColor }]}>{item.slide.eyebrow}</Text>
                <Text style={styles.title}>{item.slide.title}</Text>
                <Text style={[styles.body, { color: item.slide.bodyColor }]}>{item.slide.body}</Text>
                <Pressable accessibilityRole="button" onPress={() => runAction(item.slide.id)} style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}>
                  <Text style={styles.actionText}>{item.slide.action}</Text>
                  <Ionicons name="arrow-forward" size={16} color={colors.ink} />
                </Pressable>
              </View>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.art}>
                <View style={[styles.orb, { backgroundColor: item.slide.accent }]} />
                <View style={styles.iconTile}><Ionicons name={item.slide.icon} size={54} color={colors.white} /></View>
                {item.slide.id === 'popular' ? <View style={styles.priceTag}><Text style={styles.priceText}>C$620</Text></View> : null}
                {item.slide.id === 'deals' ? <View style={styles.dealBadge}><Text style={styles.dealBadgeText}>%</Text></View> : null}
              </View>
            </View>
          )}
          showsHorizontalScrollIndicator={false}
          snapToAlignment="start"
          snapToInterval={Platform.OS === 'web' ? heroWidth : undefined}
          style={styles.list}
        />
      ) : null}
      <View accessibilityLabel={`Promoción ${activeIndex + 1} de ${heroSlides.length}`} style={styles.pagination}>
        {heroSlides.map((slide, index) => (
          <Pressable
            accessibilityLabel={`Mostrar promoción ${index + 1}: ${slide.title}`}
            accessibilityRole="button"
            accessibilityState={{ selected: activeIndex === index }}
            hitSlop={8}
            key={slide.id}
            onPress={() => selectSlide(index)}
            style={[styles.dot, activeIndex === index && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { minHeight: 270, borderRadius: radii.lg, marginTop: spacing.xl, overflow: 'hidden', backgroundColor: colors.ink },
  list: { flexGrow: 0 },
  slide: { minHeight: 270, overflow: 'hidden' },
  copy: { width: '72%', minHeight: 270, padding: spacing.xl, paddingBottom: 46, zIndex: 2, gap: spacing.sm },
  eyebrow: { fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  title: { color: colors.white, fontFamily: fonts.displayHeavy, fontSize: 30, lineHeight: 31, letterSpacing: -0.2 },
  body: { maxWidth: 220, lineHeight: 18, fontSize: 12 },
  action: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.white, borderRadius: radii.pill, paddingHorizontal: spacing.lg, paddingVertical: 10, marginTop: spacing.sm },
  actionPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  actionText: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 15 },
  art: { position: 'absolute', width: 144, right: -8, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  orb: { position: 'absolute', width: 194, height: 194, borderRadius: 97, right: -52, top: 20 },
  iconTile: { width: 91, height: 91, borderRadius: 31, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)', transform: [{ rotate: '-5deg' }] },
  priceTag: { position: 'absolute', right: 15, bottom: 52, backgroundColor: colors.white, borderRadius: radii.pill, paddingHorizontal: 11, paddingVertical: 6, transform: [{ rotate: '4deg' }] },
  priceText: { color: colors.ink, fontFamily: fonts.bodyBold, fontSize: 12 },
  dealBadge: { position: 'absolute', right: 17, top: 48, width: 38, height: 38, borderRadius: 19, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '8deg' }] },
  dealBadgeText: { color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 20 },
  pagination: { position: 'absolute', left: spacing.xl, bottom: 17, flexDirection: 'row', alignItems: 'center', gap: 7, zIndex: 3 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.42)' },
  dotActive: { width: 22, backgroundColor: colors.white },
});
