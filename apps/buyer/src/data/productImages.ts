import type { ImageSourcePropType } from 'react-native';

// One local image per product family. The second mock edition reuses the same
// asset, keeping the prototype bundle smaller while still covering all items.
const productFamilyImages: ImageSourcePropType[] = [
  require('../../assets/products/linen-shirt.png'),
  require('../../assets/products/wireless-headphones.png'),
  require('../../assets/products/ceramic-cups.png'),
  require('../../assets/products/woven-bag.png'),
  require('../../assets/products/nicaraguan-coffee.png'),
  require('../../assets/products/minimal-table-lamp.png'),
  require('../../assets/products/portable-speaker.png'),
  require('../../assets/products/skincare-kit.png'),
  require('../../assets/products/pet-bed.png'),
  require('../../assets/products/tool-set.png'),
  require('../../assets/products/wooden-blocks.png'),
  require('../../assets/products/yoga-mat.png'),
  require('../../assets/products/magnetic-phone-mount.png'),
  require('../../assets/products/compact-blender.png'),
  require('../../assets/products/artisan-notebooks.png'),
];

export function productImageById(productId: string): ImageSourcePropType | undefined {
  const numericId = Number(productId.replace(/^p/, ''));
  if (!Number.isInteger(numericId) || numericId < 1) return undefined;
  return productFamilyImages[(numericId - 1) % productFamilyImages.length];
}
