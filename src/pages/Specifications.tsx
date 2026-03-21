import { useMemo, useState } from "react";
import { Layers, Lightbulb, ScanLine, Shield, Zap } from 'lucide-react';
import { AppShell } from "@/components/layout/AppShell";
import { OptionsPanel } from "@/components/specifications/OptionsPanel";
import { ConfigImage, VIDEO_MAP } from "@/components/specifications/ConfigImage";
import { AiBubble } from "@/components/specifications/AiBubble";
import { AurixConciergeChat, type SpecChatOption } from "@/components/specifications/AurixConciergeChat";
import { SpecHighlights, type SpecHighlight } from "@/components/specifications/SpecHighlights";
import { TextEditsFab } from "@/components/TextEditsFab";
import { useQuoteContext } from "@/contexts/QuoteContext";
import { useChatContext } from "@/contexts/ChatContext";
import { useConfiguration } from "@/contexts/ConfigurationContext";
import { DEMO_MODELS } from '@/data/demoQuotes';
import { LocalizedText } from "@/types/quote";
import { getEquipmentMessage } from "@/data/equipmentMessages";
import { trackEvent } from "@/lib/analytics";

const getLocalizedText = (text: LocalizedText | undefined, locale: string = 'en'): string => {
  if (!text) return '';
  return text[locale] || text['en'] || '';
};

const SKU_VIDEO_MAP: Record<string, string> = {
  'COOLRAY-STANDARD': VIDEO_MAP.overview,
  'COOLRAY-PREMIUM': VIDEO_MAP.color,
  'COOLRAY-FLAGSHIP': VIDEO_MAP.camera360,
  'EX5-PRO': VIDEO_MAP.overview,
  'EX5-MAX': VIDEO_MAP.interior,
  'MONJARO-PREMIUM': VIDEO_MAP.overview,
  'MONJARO-FLAGSHIP': VIDEO_MAP.headlight,
  'EC40-TWIN-MOTOR': VIDEO_MAP.overview,
};

const getVideoForSku = (sku: string): string => {
  return SKU_VIDEO_MAP[sku] ?? VIDEO_MAP.overview;
};

export const Specifications = () => {
  const { quote } = useQuoteContext();
  const { setAiMessage, setIsLoading, startChatSession } = useChatContext();

  const {
    currentConfig,
    isDirty,
    selectedSkus,
    productData,
    optionStates,
    toggleOption,
    selectInGroup,
    resetConfiguration,
  } = useConfiguration();

  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [bubbleOptionName, setBubbleOptionName] = useState("");
  const [bubbleSku, setBubbleSku] = useState<string | null>(null);
  const [bubbleMessage, setBubbleMessage] = useState("");
  const [optionImage, setOptionImage] = useState<string | null>(null);
  const [activeVideoClip, setActiveVideoClip] = useState<string>(VIDEO_MAP.overview);
  const modelMeta = DEMO_MODELS.find((model) => model.quote.productSku === quote?.productSku);

  const findOptionImage = (_optionName: string): string | null => {
    return modelMeta?.detailImage || modelMeta?.heroImage || null;
  };

  const handleOptionSelected = (optionName: string, sku: string) => {
    const msg = getEquipmentMessage(sku, optionName);
    const chatSessionId = startChatSession();

    trackEvent('chat_bubble_opened', {
      itemName: optionName,
      sku,
      prebuiltMessage: msg,
    }, chatSessionId);

    setBubbleVisible(true);
    setBubbleOptionName(optionName);
    setBubbleSku(sku);
    setBubbleMessage(msg);
    setOptionImage(findOptionImage(optionName));
    setActiveVideoClip(getVideoForSku(sku));
    setAiMessage(msg);
    setIsLoading(false);
  };

  const handleToggleOption = (sku: string) => {
    toggleOption(sku);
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
      const group = productData.selectGroups[groupId];
      const defaultLabel = getLocalizedText(group?.defaultLabel) || 'None';
      setOptionImage(null);
      handleOptionSelected(defaultLabel, groupId);
    }
  };

  const availableSpecs = useMemo<SpecChatOption[]>(() => {
    if (!productData) return [];

    const groupOptions = Object.values(productData.selectGroups).flatMap((group) =>
      group.optionIds.map((sku) => {
        const option = productData.options[sku];
        return {
          type: getLocalizedText(group.name) || 'Official Configuration',
          sku,
          name: getLocalizedText(option?.name),
          description: getLocalizedText(option?.description),
          price: option?.price ?? 0,
          selected: selectedSkus.has(sku),
        };
      }),
    );

    const standaloneOptions = Object.entries(productData.options)
      .filter(([sku]) => !Object.values(productData.selectGroups).some((group) => group.optionIds.includes(sku)))
      .map(([sku, option]) => ({
        type: 'Optional Equipment',
        sku,
        name: getLocalizedText(option.name),
        description: getLocalizedText(option.description),
        price: option.price ?? 0,
        selected: selectedSkus.has(sku),
      }));

    return [...groupOptions, ...standaloneOptions];
  }, [productData, selectedSkus]);

  const handleApplySpec = (type: SpecChatOption['type'], sku: string) => {
    if (!productData) return;

    const targetGroup = Object.values(productData.selectGroups).find((group) => group.optionIds.includes(sku));
    if (targetGroup) {
      handleSelectInGroup(targetGroup.id, sku);
      return;
    }

    if (type && productData.options[sku] && !selectedSkus.has(sku)) {
      handleToggleOption(sku);
    }
  };

  const specHighlights = useMemo<SpecHighlight[]>(() => {
    const headlineSpecs = modelMeta?.headlineSpecs ?? [];
    const first = headlineSpecs[0];
    const second = headlineSpecs[1];
    const third = headlineSpecs[2];

    return [
      {
        id: 'primary',
        icon: Zap,
        label: first?.label || 'Powertrain',
        value: first?.value || 'Official spec',
        video: VIDEO_MAP.overview,
      },
      {
        id: 'secondary',
        icon: Shield,
        label: second?.label || 'Safety',
        value: second?.value || 'Published feature',
        video: VIDEO_MAP.camera360,
      },
      {
        id: 'third',
        icon: Layers,
        label: third?.label || 'Configuration',
        value: third?.value || 'Current version',
        video: VIDEO_MAP.interior,
      },
      {
        id: 'source',
        icon: ScanLine,
        label: 'Brand',
        value: modelMeta?.brand || 'Tasco Auto',
        video: VIDEO_MAP.color,
      },
      {
        id: 'body',
        icon: Lightbulb,
        label: 'Body Style',
        value: modelMeta?.bodyStyle || 'Vehicle',
        video: VIDEO_MAP.headlight,
      },
    ];
  }, [modelMeta]);

  if (!productData) {
    return (
      <AppShell sidebar={<div className="p-8 text-gray-500">Loading options...</div>}>
        <ConfigImage currentConfig={currentConfig} quote={quote} videoClip={activeVideoClip} />
      </AppShell>
    );
  }

  return (
    <AppShell
      sidebar={
        <>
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
          <AurixConciergeChat
            vehicleName={getLocalizedText(productData.name)}
            availableSpecs={availableSpecs}
            onApplySpec={handleApplySpec}
          />
        </>
      }
    >
      <div className="lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:flex lg:flex-col lg:pb-8">
        <div className="flex-1 min-h-0">
          <ConfigImage
            currentConfig={currentConfig}
            quote={quote}
            optionImage={optionImage}
            videoClip={activeVideoClip}
          >
            <AiBubble
              isVisible={bubbleVisible}
              optionName={bubbleOptionName}
              sku={bubbleSku}
              message={bubbleMessage}
            />
          </ConfigImage>
        </div>
        <SpecHighlights
          activeVideoClip={activeVideoClip}
          onSpecClick={setActiveVideoClip}
          highlights={specHighlights}
        />
      </div>
      <TextEditsFab />
    </AppShell>
  );
};
