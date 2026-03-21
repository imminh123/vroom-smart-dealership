import { ProductData } from '@/types/product';
import { ConfigurationOptions, CONFIGURATION_DEFAULTS } from '@/contexts/ConfigurationContext';
import { LocalizedText } from '@/types/quote';

const getLocalizedText = (text: LocalizedText | undefined, locale: string = 'en'): string => {
  if (!text) return '';
  return text[locale] || text['en'] || '';
};

// Map option names to image config values
const NAME_TO_IMAGE_VALUE: Record<string, string> = {
  graphite: 'graphite',
  glacier: 'white',
  white: 'white',
  solar: 'red',
  red: 'red',
  midnight: 'sapphire',
  sapphire: 'sapphire',
  alpine: 'silver',
  silver: 'silver',
  forest: 'forest',
  jet: 'black',
  black: 'black',
  volt: 'lime',
  lime: 'lime',
  forged: 'forged',
  winter: 'winter',
  touring: 'touring',
  multispoke: 'touring',
  mesh: 'sport',
  blade: 'sport',
  cup: 'forged',
  aero: 'touring',
  charcoal: 'charcoal',
  saddle: 'saddle',
  ivory: 'ivory',
  slate: 'slate',
  cognac: 'cognac',
  cloud: 'cloud',
  onyx: 'onyx',
  ember: 'ember',
  mist: 'mist',
  track: 'performance',
  performance: 'performance',
  pilot: 'touring',
};

// Valid image values per config field — guards against bad upstream defaults
const VALID_VALUES: Record<keyof ConfigurationOptions, Set<string> | null> = {
  paint: new Set(['graphite', 'white', 'red', 'sapphire', 'silver', 'forest', 'black', 'lime']),
  wheels: new Set(['touring', 'sport', 'forged', 'winter']),
  interior: null,
  performance: new Set(['touring', 'performance']),
};

// Patterns matched as substrings (case-insensitive) against select group names.
// Order matters: more specific patterns should come first.
const GROUP_NAME_MATCHERS: Array<{ pattern: string; field: keyof ConfigurationOptions }> = [
  { pattern: 'paint', field: 'paint' },
  { pattern: 'wheel', field: 'wheels' },
  { pattern: 'interior', field: 'interior' },
];

const matchGroupName = (groupName: string): keyof ConfigurationOptions | null => {
  const lower = groupName.toLowerCase();
  const match = GROUP_NAME_MATCHERS.find((m) => lower.includes(m.pattern));
  return match?.field ?? null;
};

const mapNameToImageValue = (name: string): string | null => {
  const lower = name.toLowerCase().trim();
  // Check exact matches first
  if (NAME_TO_IMAGE_VALUE[lower]) return NAME_TO_IMAGE_VALUE[lower];
  // Check partial matches
  for (const [key, value] of Object.entries(NAME_TO_IMAGE_VALUE)) {
    if (lower.includes(key)) return value;
  }
  return null;
};

export const deriveImageConfig = (
  selectedSkus: Set<string>,
  productData: ProductData | null
): ConfigurationOptions => {
  if (!productData) return { ...CONFIGURATION_DEFAULTS };

  const config = { ...CONFIGURATION_DEFAULTS };

  for (const group of Object.values(productData.selectGroups)) {
    const groupName = getLocalizedText(group.name);

    const configField = matchGroupName(groupName);
    if (!configField) continue;

    // Find which option in this group is selected
    const selectedOptionId = group.optionIds.find((id) => selectedSkus.has(id));

    if (selectedOptionId) {
      const option = productData.options[selectedOptionId];
      if (option) {
        const optionName = getLocalizedText(option.name);
        const imageValue = mapNameToImageValue(optionName);
        const allowed = VALID_VALUES[configField];
        if (imageValue && (!allowed || allowed.has(imageValue))) {
          config[configField] = imageValue;
        }
      }
    } else {
      // No option selected — use default
      const defaultLabel = getLocalizedText(group.defaultLabel);
      if (defaultLabel) {
        const imageValue = mapNameToImageValue(defaultLabel);
        const allowed = VALID_VALUES[configField];
        if (imageValue && (!allowed || allowed.has(imageValue))) {
          config[configField] = imageValue;
        }
      }
    }
  }

  // Fallback: standalone options can influence the performance stance.
  const groupOptionIds = new Set(
    Object.values(productData.selectGroups).flatMap((g) => g.optionIds)
  );

  for (const sku of selectedSkus) {
    if (groupOptionIds.has(sku)) continue; // already handled above
    const option = productData.options[sku];
    if (!option) continue;
    const name = getLocalizedText(option.name).toLowerCase().trim();
    const imageValue = mapNameToImageValue(name);
    if (!imageValue) continue;

    if ((name.includes('track') || name.includes('performance') || name.includes('rear steering')) && config.performance === CONFIGURATION_DEFAULTS.performance) {
      config.performance = 'performance';
    }
  }

  return config;
};
