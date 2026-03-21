import { ProductOption, SelectGroup, OptionAvailability } from '@/types/product';
import { LocalizedText } from '@/types/quote';

const getLocalizedText = (text: LocalizedText | undefined, locale: string = 'en'): string => {
  if (!text) return '';
  return text[locale] || text['en'] || '';
};

// Build a lookup: optionSku -> set of sibling SKUs in the same select group
const buildGroupSiblings = (
  selectGroups: Record<string, SelectGroup>
): Map<string, Set<string>> => {
  const siblings = new Map<string, Set<string>>();
  for (const group of Object.values(selectGroups)) {
    const memberSet = new Set(group.optionIds);
    for (const id of group.optionIds) {
      siblings.set(id, memberSet);
    }
  }
  return siblings;
};

export const computeOptionStates = (
  selectedSkus: Set<string>,
  allOptions: Record<string, ProductOption>,
  selectGroups: Record<string, SelectGroup> = {}
): Map<string, OptionAvailability> => {
  const result = new Map<string, OptionAvailability>();
  const groupSiblings = buildGroupSiblings(selectGroups);

  for (const [sku, option] of Object.entries(allOptions)) {
    if (selectedSkus.has(sku)) {
      result.set(sku, { status: 'selected' });
      continue;
    }

    const reasons: string[] = [];
    const { constraints } = option;
    const mySiblings = groupSiblings.get(sku);

    // Check incompatibleWith: if any selected option is in the incompatible list
    // BUT skip conflicts with siblings in the same select group — the radio
    // behavior in selectInGroup handles mutual exclusivity for those.
    if (constraints.incompatibleWith.length > 0) {
      const conflicting = constraints.incompatibleWith.filter(
        (s) => selectedSkus.has(s) && !(mySiblings && mySiblings.has(s))
      );
      if (conflicting.length > 0) {
        const names = conflicting
          .map((s) => getLocalizedText(allOptions[s]?.name))
          .filter(Boolean);
        reasons.push(`Incompatible with: ${names.join(', ')}`);
      }
    }

    // Check requiresAll: all must be selected
    if (constraints.requiresAll.length > 0) {
      const missing = constraints.requiresAll.filter((s) => !selectedSkus.has(s));
      if (missing.length > 0) {
        const names = missing
          .map((s) => getLocalizedText(allOptions[s]?.name))
          .filter(Boolean);
        reasons.push(`Requires: ${names.join(', ')}`);
      }
    }

    // Check requiresOne: at least one must be selected
    if (constraints.requiresOne.length > 0) {
      const hasOne = constraints.requiresOne.some((s) => selectedSkus.has(s));
      if (!hasOne) {
        const names = constraints.requiresOne
          .map((s) => getLocalizedText(allOptions[s]?.name))
          .filter(Boolean);
        reasons.push(`Requires one of: ${names.join(', ')}`);
      }
    }

    if (reasons.length > 0) {
      result.set(sku, { status: 'disabled', reasons });
    } else {
      result.set(sku, { status: 'available' });
    }
  }

  return result;
};

export const getAutoDeselections = (
  newSku: string,
  selectedSkus: Set<string>,
  allOptions: Record<string, ProductOption>
): string[] => {
  const option = allOptions[newSku];
  if (!option) return [];

  return option.constraints.incompatibleWith.filter((s) => selectedSkus.has(s));
};

export const getCascadeDeselections = (
  removedSku: string,
  selectedSkus: Set<string>,
  allOptions: Record<string, ProductOption>
): string[] => {
  const remaining = new Set(selectedSkus);
  remaining.delete(removedSku);

  const toDeselect: string[] = [];

  for (const sku of remaining) {
    const option = allOptions[sku];
    if (!option) continue;

    const { constraints } = option;

    // Check if requiresAll is now broken
    if (constraints.requiresAll.length > 0) {
      const allMet = constraints.requiresAll.every((s) => remaining.has(s));
      if (!allMet) {
        toDeselect.push(sku);
      }
    }

    // Check if requiresOne is now broken
    if (constraints.requiresOne.length > 0) {
      const hasOne = constraints.requiresOne.some((s) => remaining.has(s));
      if (!hasOne) {
        toDeselect.push(sku);
      }
    }
  }

  return [...new Set(toDeselect)];
};
