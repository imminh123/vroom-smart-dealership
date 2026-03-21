import { createContext, useContext, ReactNode, useState, useMemo, useCallback, useEffect } from 'react';
import { useQuoteContext } from '@/contexts/QuoteContext';
import { ProductData, OptionAvailability } from '@/types/product';
import { getProductByProductSku } from '@/data/productDescriptions';
import { computeOptionStates, getAutoDeselections, getCascadeDeselections } from '@/lib/constraints';
import { deriveImageConfig } from '@/lib/skuImageMapping';
import { trackEvent } from '@/lib/analytics';

export interface ConfigurationOptions {
  paint: string;
  wheels: string;
  interior: string;
  performance: string;
}

export const CONFIGURATION_DEFAULTS: ConfigurationOptions = {
  paint: 'graphite',
  wheels: 'touring',
  interior: 'charcoal',
  performance: 'touring',
};

interface ConfigurationContextValue {
  currentConfig: ConfigurationOptions;
  isDirty: boolean;
  changesMade: number;
  initialSkus: Set<string>;
  selectedSkus: Set<string>;
  productData: ProductData | null;
  optionStates: Map<string, OptionAvailability>;
  toggleOption: (sku: string) => void;
  selectInGroup: (groupId: string, sku: string | null) => void;
  resetConfiguration: () => void;
  updateConfiguration: (field: keyof ConfigurationOptions, value: string) => void;
}

const ConfigurationContext = createContext<ConfigurationContextValue | undefined>(undefined);

export const ConfigurationProvider = ({ children }: { children: ReactNode }) => {
  const { quote } = useQuoteContext();

  const productData = useMemo(() => {
    if (!quote?.productSku) return null;
    return getProductByProductSku(quote.productSku);
  }, [quote?.productSku]);

  const [initialSkus, setInitialSkus] = useState<Set<string>>(new Set());
  const [selectedSkus, setSelectedSkus] = useState<Set<string>>(new Set());

  // Initialize from quote's selected options
  useEffect(() => {
    if (!quote?.pricingSnapshot?.product?.selectedOptions) {
      setInitialSkus(new Set());
      setSelectedSkus(new Set());
      return;
    }

    const skus = new Set(
      quote.pricingSnapshot.product.selectedOptions.map((o) => o.sku)
    );
    setInitialSkus(skus);
    setSelectedSkus(skus);
  }, [quote]);

  const currentConfig = useMemo(
    () => deriveImageConfig(selectedSkus, productData),
    [selectedSkus, productData]
  );

  const optionStates = useMemo(() => {
    if (!productData) return new Map<string, OptionAvailability>();
    return computeOptionStates(selectedSkus, productData.options, productData.selectGroups);
  }, [selectedSkus, productData]);

  const isDirty = useMemo(() => {
    if (selectedSkus.size !== initialSkus.size) return true;
    for (const sku of selectedSkus) {
      if (!initialSkus.has(sku)) return true;
    }
    return false;
  }, [selectedSkus, initialSkus]);

  const changesMade = useMemo(() => {
    let count = 0;
    for (const sku of selectedSkus) {
      if (!initialSkus.has(sku)) count++;
    }
    for (const sku of initialSkus) {
      if (!selectedSkus.has(sku)) count++;
    }
    return count;
  }, [selectedSkus, initialSkus]);

  const toggleOption = useCallback(
    (sku: string) => {
      if (!productData) return;

      const wasSelected = selectedSkus.has(sku);
      trackEvent('option_toggle', { sku, action: wasSelected ? 'deselect' : 'select' });

      setSelectedSkus((prev) => {
        const next = new Set(prev);

        if (next.has(sku)) {
          // Deselecting
          next.delete(sku);
          const cascaded = getCascadeDeselections(sku, next, productData.options);
          for (const s of cascaded) next.delete(s);
        } else {
          // Selecting
          const autoDeselect = getAutoDeselections(sku, next, productData.options);
          for (const s of autoDeselect) next.delete(s);
          next.add(sku);
        }

        return next;
      });
    },
    [productData, selectedSkus]
  );

  const selectInGroup = useCallback(
    (groupId: string, sku: string | null) => {
      if (!productData) return;

      const group = productData.selectGroups[groupId];
      if (!group) return;

      trackEvent('option_group_select', { groupId, sku });

      setSelectedSkus((prev) => {
        const next = new Set(prev);

        // Deselect current selection in this group
        for (const optionId of group.optionIds) {
          if (next.has(optionId)) {
            next.delete(optionId);
            // Cascade deselections from removing this option
            const cascaded = getCascadeDeselections(optionId, next, productData.options);
            for (const s of cascaded) next.delete(s);
          }
        }

        // Select new option (if not null / "none")
        if (sku) {
          const autoDeselect = getAutoDeselections(sku, next, productData.options);
          for (const s of autoDeselect) next.delete(s);
          next.add(sku);
        }

        return next;
      });
    },
    [productData]
  );

  const resetConfiguration = useCallback(() => {
    setSelectedSkus(new Set(initialSkus));
  }, [initialSkus]);

  // Backward-compatible wrapper
  const updateConfiguration = useCallback(
    (_field: keyof ConfigurationOptions, _value: string) => {
      // Legacy callers — no-op now since config is derived from selectedSkus
      void _field;
      void _value;
    },
    []
  );

  const value = useMemo(
    () => ({
      currentConfig,
      isDirty,
      changesMade,
      initialSkus,
      selectedSkus,
      productData,
      optionStates,
      toggleOption,
      selectInGroup,
      resetConfiguration,
      updateConfiguration,
    }),
    [
      currentConfig,
      isDirty,
      changesMade,
      initialSkus,
      selectedSkus,
      productData,
      optionStates,
      toggleOption,
      selectInGroup,
      resetConfiguration,
      updateConfiguration,
    ]
  );

  return (
    <ConfigurationContext.Provider value={value}>
      {children}
    </ConfigurationContext.Provider>
  );
};

export const useConfiguration = () => {
  const context = useContext(ConfigurationContext);
  if (context === undefined) {
    throw new Error('useConfiguration must be used within a ConfigurationProvider');
  }
  return context;
};
