import { useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { OptionsPanel } from "@/components/specifications/OptionsPanel";
import { ConfigImage, VIDEO_MAP } from "@/components/specifications/ConfigImage";
import { VroomConciergeChat, type SpecChatOption } from "@/components/specifications/VroomConciergeChat";
import { SpecHighlights, type SpecHighlight } from "@/components/specifications/SpecHighlights";
import { TextEditsFab } from "@/components/TextEditsFab";
import { useQuoteContext } from "@/contexts/QuoteContext";
import { useConfiguration } from "@/contexts/ConfigurationContext";
import { LocalizedText } from "@/types/quote";

const getLocalizedText = (text: LocalizedText | undefined, locale: string = 'en'): string => {
  if (!text) return '';
  return text[locale] || text['en'] || '';
};

const SKU_VIDEO_MAP: Record<string, string> = {
  'ECL-PAINT-GRAPHITE': VIDEO_MAP.overview,
  'ECL-PAINT-WHITE': VIDEO_MAP.overview,
  'ECL-PAINT-RED': VIDEO_MAP.color,
  'ECL-INT-TWOTONE': VIDEO_MAP.interior,
  'ECL-360CAM': VIDEO_MAP.camera360,
};

const getVideoForSku = (sku: string): string => {
  return SKU_VIDEO_MAP[sku] ?? VIDEO_MAP.overview;
};

export const Specifications = () => {
  const { quote, activeModelName } = useQuoteContext();

  const {
    isDirty,
    initialSkus,
    selectedSkus,
    productData,
    optionStates,
    toggleOption,
    selectInGroup,
    resetConfiguration,
  } = useConfiguration();

  const [activeVideoClip, setActiveVideoClip] = useState<string>(VIDEO_MAP.overview);
  const [activeHighlight, setActiveHighlight] = useState<Pick<SpecHighlight, 'id' | 'label' | 'value'> | null>(null);

  const handleOptionSelected = (optionName: string, sku: string) => {
    void optionName;
    setActiveVideoClip(getVideoForSku(sku));
  };

  const handleToggleOption = (sku: string) => {
    toggleOption(sku);

    if (productData?.options[sku]) {
      const optionName = getLocalizedText(productData.options[sku].name);
      handleOptionSelected(optionName, sku);
    }
  };

  const handleSelectInGroup = (groupId: string, sku: string | null) => {
    selectInGroup(groupId, sku);

    if (sku && productData) {
      const option = productData.options[sku];
      if (option) {
        const optionName = getLocalizedText(option.name);
        handleOptionSelected(optionName, sku);
      }
    } else if (productData) {
      // Selected the default/none option — notify with the default label
      const group = productData.selectGroups[groupId];
      const defaultLabel = getLocalizedText(group?.defaultLabel) || 'None';
      handleOptionSelected(defaultLabel, groupId);
    }
  };

  const availableSpecs = useMemo<SpecChatOption[]>(() => {
    if (!productData) return [];

    const paintOptions = (productData.selectGroups.paint?.optionIds || []).map((sku) => {
      const option = productData.options[sku];
      return {
        type: 'Exterior Paint' as const,
        sku,
        name: getLocalizedText(option?.name),
        description: getLocalizedText(option?.description),
        price: option?.price ?? 0,
        selected: selectedSkus.has(sku),
      };
    });

    const interiorOptions = (productData.selectGroups.interior?.optionIds || []).map((sku) => {
      const option = productData.options[sku];
      return {
        type: 'Interior Theme' as const,
        sku,
        name: getLocalizedText(option?.name),
        description: getLocalizedText(option?.description),
        price: option?.price ?? 0,
        selected: selectedSkus.has(sku),
      };
    });

    const assistanceOptions = productData.categories
      .filter((category) => getLocalizedText(category.name) === 'Driver Assistance')
      .flatMap((category) =>
        category.children
          .filter((child) => child.type === 'option')
          .map((child) => {
            const option = productData.options[child.id];
            return {
              type: 'Driver Assistance' as const,
              sku: child.id,
              name: getLocalizedText(option?.name),
              description: getLocalizedText(option?.description),
              price: option?.price ?? 0,
              selected: selectedSkus.has(child.id),
            };
          }),
      );

    return [...paintOptions, ...interiorOptions, ...assistanceOptions];
  }, [productData, selectedSkus]);

  const offerPreview = useMemo(() => {
    const selectedOptions = availableSpecs
      .filter((option) => option.selected)
      .map((option) => ({
        type: option.type,
        name: option.name,
        sku: option.sku,
      }));

    const initialOptionTotal = Array.from(initialSkus).reduce((sum, sku) => {
      return sum + (productData?.options[sku]?.price ?? 0);
    }, 0);

    const selectedOptionTotal = Array.from(selectedSkus).reduce((sum, sku) => {
      return sum + (productData?.options[sku]?.price ?? 0);
    }, 0);

    const estimatedTotal = (quote?.totalPrice ?? 0) + (selectedOptionTotal - initialOptionTotal);
    const currency = quote?.settingsSnapshot?.currency?.symbol ?? '$';
    const estimatedTotalFormatted = `${currency}${estimatedTotal.toLocaleString('en-US')}`;

    return {
      estimatedTotal,
      estimatedTotalFormatted,
      selectedOptions,
    };
  }, [availableSpecs, initialSkus, productData, quote?.settingsSnapshot?.currency?.symbol, quote?.totalPrice, selectedSkus]);

  const handleApplySpec = (type: SpecChatOption['type'], sku: string) => {
    if (!productData) return;

    if (type === 'Exterior Paint' && productData.selectGroups.paint?.optionIds.includes(sku)) {
      handleSelectInGroup('paint', sku);
      return;
    }

    if (type === 'Interior Theme' && productData.selectGroups.interior?.optionIds.includes(sku)) {
      handleSelectInGroup('interior', sku);
      return;
    }

    if (type === 'Driver Assistance' && productData.options[sku] && !selectedSkus.has(sku)) {
      handleToggleOption(sku);
    }
  };

  if (!productData) {
    return (
      <AppShell sidebar={<div className="p-8 text-gray-500">Loading options...</div>}>
        <ConfigImage quote={quote} />
      </AppShell>
    );
  }

  return (
    <AppShell
      sidebar={
        <>
          <VroomConciergeChat
            vehicleName={activeModelName || getLocalizedText(productData.name)}
            availableSpecs={availableSpecs}
            onApplySpec={handleApplySpec}
            offerPreview={offerPreview}
            highlightPrompt={activeHighlight}
          />
          <div className="bg-white mb-4 md:mb-6 lg:mb-8 overflow-hidden flex flex-col flex-1 min-h-0">
            <OptionsPanel
              productData={productData}
              selectedSkus={selectedSkus}
              optionStates={optionStates}
              isDirty={isDirty}
              onToggleOption={handleToggleOption}
              onSelectInGroup={handleSelectInGroup}
              onReset={resetConfiguration}
              onOptionSelected={handleOptionSelected}
            />
          </div>
         
        </>
      }
    >
      {/* Main Content: fills viewport height, SpecHighlights pinned at bottom */}
      <div className="lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:flex lg:flex-col lg:pb-8">
        <div className="flex-1 min-h-0">
          <ConfigImage
            quote={quote}
            videoClip={activeVideoClip}
          />
        </div>
        <SpecHighlights
          activeVideoClip={activeVideoClip}
          onSpecClick={(spec) => {
            setActiveVideoClip(spec.video);
            setActiveHighlight({
              id: spec.id,
              label: spec.label,
              value: spec.value,
            });
          }}
        />
      </div>
      <TextEditsFab />
    </AppShell>
  );
};
