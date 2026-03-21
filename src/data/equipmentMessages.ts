import { CAR_OPTION_MESSAGES_BY_SKU, CAR_STANDARD_MESSAGES_BY_NAME } from './carCatalog';

export const getEquipmentMessage = (sku: string | null, itemName: string): string => {
  if (sku && CAR_OPTION_MESSAGES_BY_SKU[sku]) {
    return CAR_OPTION_MESSAGES_BY_SKU[sku];
  }
  const normalized = itemName.trim().toLowerCase();
  if (CAR_STANDARD_MESSAGES_BY_NAME[normalized]) {
    return CAR_STANDARD_MESSAGES_BY_NAME[normalized];
  }
  if (normalized === 'none' || normalized === 'standard') {
    return 'This is the standard published configuration for this section.';
  }
  return `${itemName} is part of the current Tasco Auto build.`;
};
