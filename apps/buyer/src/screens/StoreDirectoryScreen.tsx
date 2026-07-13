import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { StoreCard } from '../components/StoreCard';
import { PageHeader, Screen, Text } from '../components/ui';
import { sellers } from '../data/catalog';
import { colors, fonts, radii, spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'StoreDirectory'>;
type StoreGroupId = 'home' | 'technology' | 'style' | 'daily' | 'local';

const storeGroups: {
  id: StoreGroupId;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  categoryIds: string[];
}[] = [
  { id: 'home', title: 'Hogar y espacios', description: 'Decoración, herramientas y soluciones para la casa.', icon: 'home-outline', categoryIds: ['home', 'appliances', 'hardware', 'kids'] },
  { id: 'technology', title: 'Tecnología', description: 'Equipos y accesorios con soporte local.', icon: 'hardware-chip-outline', categoryIds: ['tech', 'phones', 'vehicles'] },
  { id: 'style', title: 'Moda y belleza', description: 'Estilo, cuidado personal y tendencias frescas.', icon: 'sparkles-outline', categoryIds: ['fashion', 'beauty'] },
  { id: 'daily', title: 'Para cada día', description: 'Productos cotidianos, deporte y mascotas.', icon: 'basket-outline', categoryIds: ['grocery', 'pets', 'sports'] },
  { id: 'local', title: 'Hecho en Nicaragua', description: 'Artesanía y propuestas creadas por manos locales.', icon: 'color-palette-outline', categoryIds: ['crafts', 'wholesale'] },
];

export function StoreDirectoryScreen({ navigation }: Props) {
  const [selectedGroup, setSelectedGroup] = useState<'all' | StoreGroupId>('all');
  const visibleGroups = useMemo(
    () => selectedGroup === 'all' ? storeGroups : storeGroups.filter((group) => group.id === selectedGroup),
    [selectedGroup],
  );

  return (
    <Screen header={<PageHeader title="Tiendas" onBack={() => navigation.goBack()} />}>
      <View style={styles.intro}>
        <Text style={styles.eyebrow}>NEGOCIOS EN NOMI</Text>
        <Text style={styles.title}>Encontrá una tienda para cada cosa</Text>
        <Text style={styles.body}>Explorá empresas de Managua por categoría y entrá directamente a su escaparate.</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: selectedGroup === 'all' }}
          onPress={() => setSelectedGroup('all')}
          style={[styles.chip, selectedGroup === 'all' && styles.chipActive]}
        >
          <Text style={[styles.chipText, selectedGroup === 'all' && styles.chipTextActive]}>Todas</Text>
        </Pressable>
        {storeGroups.map((group) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: selectedGroup === group.id }}
            key={group.id}
            onPress={() => setSelectedGroup(group.id)}
            style={[styles.chip, selectedGroup === group.id && styles.chipActive]}
          >
            <Ionicons name={group.icon} size={16} color={selectedGroup === group.id ? colors.white : colors.ink} />
            <Text style={[styles.chipText, selectedGroup === group.id && styles.chipTextActive]}>{group.title}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.groups}>
        {visibleGroups.map((group) => {
          const groupSellers = sellers.filter((seller) => seller.storefront.categoryIds.some((id) => group.categoryIds.includes(id)));
          if (!groupSellers.length) return null;
          return (
            <View key={group.id} style={styles.group}>
              <View style={styles.groupHeading}>
                <View style={[styles.groupIcon, { backgroundColor: groupSellers[0]!.storefront.accentColor }]}>
                  <Ionicons name={group.icon} size={21} color={groupSellers[0]!.storefront.primaryColor} />
                </View>
                <View style={styles.groupCopy}>
                  <Text style={styles.groupTitle}>{group.title}</Text>
                  <Text style={styles.groupDescription}>{group.description}</Text>
                </View>
              </View>
              <View style={styles.storeList}>
                {groupSellers.map((seller) => (
                  <StoreCard key={seller.id} seller={seller} wide onPress={() => navigation.navigate('SellerStore', { sellerId: seller.id })} />
                ))}
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: spacing.lg, gap: spacing.sm },
  eyebrow: { color: colors.tealDark, fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 1.2 },
  title: { maxWidth: 350, color: colors.ink, fontFamily: fonts.displayHeavy, fontSize: 34, lineHeight: 36, letterSpacing: -0.3 },
  body: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  chips: { gap: spacing.sm, paddingVertical: spacing.xl, paddingRight: spacing.lg },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.line, borderRadius: radii.pill, paddingHorizontal: 14, paddingVertical: 10, backgroundColor: colors.white },
  chipActive: { borderColor: colors.ink, backgroundColor: colors.ink },
  chipText: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 12 },
  chipTextActive: { color: colors.white },
  groups: { gap: spacing.xxl },
  group: { gap: spacing.lg },
  groupHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  groupIcon: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  groupCopy: { flex: 1 },
  groupTitle: { color: colors.ink, fontFamily: fonts.displayBold, fontSize: 22 },
  groupDescription: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 2 },
  storeList: { gap: spacing.md },
});
