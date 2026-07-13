import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, View } from 'react-native';

import { Button, EmptyState, PageHeader, ProductCard, Screen } from '../components/ui';
import { products } from '../data/catalog';
import { useApp } from '../store/AppContext';
import { spacing } from '../theme';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Favorites'>;

export function FavoritesScreen({ navigation }: Props) {
  const { favorites } = useApp();
  const favoriteProducts = products.filter((product) => favorites.includes(product.id));

  return (
    <Screen header={<PageHeader title="Favoritos" onBack={() => navigation.goBack()} />}>
      {!favoriteProducts.length ? (
        <EmptyState
          action={<Button label="Descubrir productos" onPress={() => navigation.navigate('Main', { screen: 'Buscar' })} />}
          body="Tocá el corazón de un producto para guardarlo y volver después."
          icon="heart-outline"
          title="Todavía no guardaste nada"
        />
      ) : (
        <View style={styles.grid}>
          {favoriteProducts.map((product) => <ProductCard key={product.id} wide product={product} onPress={() => navigation.navigate('Product', { productId: product.id })} />)}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingTop: spacing.sm },
});
