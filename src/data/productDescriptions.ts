import { ProductData } from '@/types/product';
import { CAR_PRODUCTS_BY_SKU } from '@/data/carCatalog';
import { LEGACY_CAR_PRODUCTS_BY_SKU } from '@/data/legacyMockCatalog';

const productByBaseSku = new Map<string, ProductData>(
  [
    ...Object.entries(CAR_PRODUCTS_BY_SKU),
    ...Object.entries(LEGACY_CAR_PRODUCTS_BY_SKU),
  ],
);

export const getProductByBaseSku = (sku: string): ProductData | null => {
  return productByBaseSku.get(sku) ?? null;
};

export const getProductByProductSku = (productSku: string): ProductData | null => {
  return getProductByBaseSku(productSku);
};
