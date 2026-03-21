import { ProductData } from '@/types/product';
import { SelectedOption, LocalizedText } from '@/types/quote';

export type OptionDiffStatus = 'new' | 'changed' | 'removed';

export interface OptionDiffInfo {
  status: OptionDiffStatus;
  /** For 'changed': the name of the option this replaced */
  replacedName?: string;
  /** For 'changed': the SKU of the new option (for chat bubble lookups) */
  replacedBySku?: string;
}

const getText = (text: LocalizedText | undefined): string =>
  text?.en || '';

/**
 * Computes a diff between the original quote SKUs and the current selection.
 *
 * Returns:
 * - diffMap: SKU → diff info for any option that was added, changed, or removed.
 *   Unchanged options are NOT in this map.
 * - addedOptions: SelectedOption[] for options the user added that aren't in the
 *   original quote, ready to be rendered as extra rows.
 */
export function computeOptionDiff(
  initialSkus: Set<string>,
  selectedSkus: Set<string>,
  productData: ProductData,
): {
  diffMap: Map<string, OptionDiffInfo>;
  addedOptions: SelectedOption[];
} {
  const diffMap = new Map<string, OptionDiffInfo>();
  const suppressedSkus = new Set<string>();

  // 1. Detect select-group swaps (CHANGED)
  for (const group of Object.values(productData.selectGroups)) {
    const oldSku = group.optionIds.find((id) => initialSkus.has(id)) ?? null;
    const newSku = group.optionIds.find((id) => selectedSkus.has(id)) ?? null;

    if (oldSku && newSku && oldSku !== newSku) {
      // Group swap — mark OLD sku as "changed", point to the new option
      const newOption = productData.options[newSku];
      diffMap.set(oldSku, {
        status: 'changed',
        replacedName: getText(newOption?.name),
        replacedBySku: newSku,
      });
      // Suppress the new SKU from appearing separately as "new"
      suppressedSkus.add(newSku);
    }
  }

  // 2. Standalone removals (in initial but not in selected, not already handled)
  for (const sku of initialSkus) {
    if (selectedSkus.has(sku)) continue; // unchanged
    if (diffMap.has(sku)) continue; // already a group swap
    diffMap.set(sku, { status: 'removed' });
  }

  // 3. Standalone additions (in selected but not in initial, not suppressed)
  for (const sku of selectedSkus) {
    if (initialSkus.has(sku)) continue; // unchanged
    if (suppressedSkus.has(sku)) continue; // part of a group change
    diffMap.set(sku, { status: 'new' });
  }

  // 4. Build addedOptions for NEW items not in the original quote
  const addedOptions: SelectedOption[] = [];
  for (const [sku, info] of diffMap) {
    if (info.status !== 'new') continue;
    const option = productData.options[sku];
    if (!option) continue;

    // Find category name by walking productData.categories
    let categoryName = 'Option';
    outer: for (const cat of productData.categories) {
      for (const child of cat.children) {
        if (child.type === 'option' && child.id === sku) {
          categoryName = getText(cat.name);
          break outer;
        }
        if (child.type === 'select_group') {
          const group = productData.selectGroups[child.id];
          if (group?.optionIds.includes(sku)) {
            categoryName = getText(cat.name);
            break outer;
          }
        }
      }
    }

    addedOptions.push({
      sku,
      name: option.name,
      priceEur: option.price,
      categoryName: { en: categoryName },
    });
  }

  return { diffMap, addedOptions };
}
