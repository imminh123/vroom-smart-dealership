import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { ProductData, OptionAvailability } from '@/types/product';
import { LocalizedText } from '@/types/quote';
import { useQuoteContext } from '@/contexts/QuoteContext';
import { calculateQuoteBreakdown, formatCurrency } from '@/lib/quoteCalculations';

interface OptionsPanelProps {
  productData: ProductData;
  selectedSkus: Set<string>;
  optionStates: Map<string, OptionAvailability>;
  isDirty: boolean;
  onToggleOption: (sku: string) => void;
  onSelectInGroup: (groupId: string, sku: string | null) => void;
  onReset: () => void;
  onOptionSelected: (optionName: string, sku: string) => void;
}

const getLocalizedText = (text: LocalizedText | undefined, locale: string = 'en'): string => {
  if (!text) return '';
  return text[locale] || text['en'] || '';
};

const formatPrice = (
  price: number,
  currency?: { symbol: string; position: 'before' | 'after'; thousandSeparator?: string },
): string => {
  if (price === 0) return 'Included';
  return formatCurrency(price, currency);
};

export const OptionsPanel = ({
  productData,
  selectedSkus,
  optionStates,
  isDirty,
  onToggleOption,
  onSelectInGroup,
  onReset,
  onOptionSelected,
}: OptionsPanelProps) => {
  const navigate = useNavigate();
  const { quote } = useQuoteContext();
  const [openSections, setOpenSections] = useState<Set<string>>(() => {
    // Open the first section by default
    const first = productData.categories[0]?.id;
    return first ? new Set([first]) : new Set();
  });

  const breakdown = calculateQuoteBreakdown(quote);
  const currency = quote?.settingsSnapshot?.currency;

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const handleViewQuote = () => {
    navigate(`/quote${window.location.search}`);
  };

  const renderSelectGroup = (groupId: string) => {
    const group = productData.selectGroups[groupId];
    if (!group) return null;

    const groupName = getLocalizedText(group.name);

    // Find which option in this group is currently selected
    const selectedInGroup = group.optionIds.find((id) => selectedSkus.has(id)) ?? null;

    return (
      <div key={groupId} className="border-t border-gray-200 pt-6 pb-6">
        <label className="block text-sm font-normal text-gray-600 mb-4">
          {groupName}
        </label>
        <div className="space-y-3">
          {/* Default / None option */}
          {group.allowNone && (
            <label
              className="flex items-start gap-3 cursor-pointer group"
              onClick={() => {
                onSelectInGroup(groupId, null);
              }}
            >
              <span
                className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  selectedInGroup === null
                    ? 'border-brandSecondary'
                    : 'border-gray-300 group-hover:border-gray-400'
                }`}
              >
                {selectedInGroup === null && (
                  <span className="w-2.5 h-2.5 rounded-full bg-brandSecondary" />
                )}
              </span>
              <span className="text-sm">
                {getLocalizedText(group.defaultLabel) || 'None'}
              </span>
              <span className="text-sm text-gray-400 ml-auto">Standard</span>
            </label>
          )}

          {/* Group options */}
          {group.optionIds.map((optionId) => {
            const option = productData.options[optionId];
            if (!option) return null;

            const state = optionStates.get(optionId);
            const isSelected = selectedSkus.has(optionId);
            const isDisabled = state?.status === 'disabled';
            const optionName = getLocalizedText(option.name);

            return (
              <div key={optionId} className="relative group">
                <label
                  className={`flex items-start gap-3 ${
                    isDisabled
                      ? 'cursor-not-allowed opacity-50'
                      : 'cursor-pointer'
                  }`}
                  onClick={() => {
                    if (isDisabled) return;
                    onSelectInGroup(groupId, isSelected ? null : optionId);
                    onOptionSelected(optionName, optionId);
                  }}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      isSelected
                        ? 'border-brandSecondary'
                        : 'border-gray-300 group-hover:border-gray-400'
                    }`}
                  >
                    {isSelected && (
                      <span className="w-2.5 h-2.5 rounded-full bg-brandSecondary" />
                    )}
                  </span>
                  <span className="text-sm flex-1">{optionName}</span>
                  <span className="text-sm text-gray-500 ml-2 whitespace-nowrap">
                    {formatPrice(option.price, currency)}
                  </span>
                </label>
                {isDisabled && state?.reasons && (
                  <div className="ml-8 mt-1 text-xs text-brandSecondary-500">
                    {state.reasons[0]}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderOption = (optionId: string) => {
    const option = productData.options[optionId];
    if (!option) return null;

    const state = optionStates.get(optionId);
    const isSelected = selectedSkus.has(optionId);
    const isDisabled = state?.status === 'disabled';
    const optionName = getLocalizedText(option.name);

    return (
      <div key={optionId} className="border-t border-gray-200 pt-6 pb-6">
        <div className="relative group">
          <label
            className={`flex items-start gap-3 ${
              isDisabled
                ? 'cursor-not-allowed opacity-50'
                : 'cursor-pointer'
            }`}
            onClick={() => {
              if (isDisabled) return;
              onToggleOption(optionId);
              onOptionSelected(optionName, optionId);
            }}
          >
            <span
              className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                isSelected
                  ? 'border-brandSecondary bg-brandSecondary'
                  : 'border-gray-300 group-hover:border-gray-400'
              }`}
            >
              {isSelected && (
                <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M2 6l3 3 5-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            <span className="text-sm flex-1">{optionName}</span>
            <span className="text-sm text-gray-500 ml-2 whitespace-nowrap">
              {formatPrice(option.price, currency)}
            </span>
          </label>
          {isDisabled && state?.reasons && (
            <div className="ml-8 mt-1 text-xs text-brandSecondary-500">
              {state.reasons[0]}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto px-8 pt-8 pb-8">
        <h2 className="text-lg font-semibold uppercase tracking-wide mb-6">Configure Your Car</h2>

        {/* Accordion sections from product categories */}
        <div className="space-y-0">
          {productData.categories.map((category) => {
            const isOpen = openSections.has(category.id);
            const categoryName = getLocalizedText(category.name);

            return (
              <div key={category.id} className="border-b border-gray-200">
                <button
                  onClick={() => toggleSection(category.id)}
                  className="flex items-center justify-between w-full py-5 text-left text-base cursor-pointer hover:text-brandSecondary"
                >
                  <span className="font-medium">{categoryName}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {/* Expandable content */}
                <div
                  className={`overflow-hidden transition-all duration-200 ${
                    isOpen ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="pb-4">
                    {category.children.map((child) => {
                      if (child.type === 'select_group') {
                        return renderSelectGroup(child.id);
                      }
                      return renderOption(child.id);
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom sticky area */}
      <div className="sticky bottom-0 bg-white border-t border-gray-100 px-8 pt-6 pb-4 space-y-3 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
        {/* Grand Total row */}
        <div className="flex items-center justify-between">
          <span className="font-semibold text-base">Grand Total:</span>
          <div className="flex items-center gap-3">
            {isDirty && (
              <button
                onClick={handleViewQuote}
                className="text-[13px] font-medium bg-brandHighlight-100 text-brandHighlight-800 px-3 py-1.5 hover:opacity-80 transition-opacity"
              >
                Request an update
              </button>
            )}
            {!isDirty && (
              <span className="font-semibold text-base">
                {formatCurrency(breakdown.total)}
              </span>
            )}
          </div>
        </div>

        {/* View full quote button */}
        <button
          onClick={handleViewQuote}
          className="w-full h-12 bg-brandSecondary text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          View full quote &rarr;
        </button>

        {/* Reset changes button (only when dirty) */}
        {isDirty && (
          <button
            onClick={onReset}
            className="w-full h-11 border border-brandSecondary text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Reset changes
          </button>
        )}
      </div>
    </div>
  );
};
