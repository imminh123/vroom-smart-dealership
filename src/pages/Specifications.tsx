import { useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { OptionsPanel } from "@/components/specifications/OptionsPanel";
import { ConfigImage } from "@/components/specifications/ConfigImage";
import { AiBubble } from "@/components/specifications/AiBubble";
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
  const modelMeta = DEMO_MODELS.find((model) => model.quote.productSku === quote?.productSku);

  const findOptionImage = (optionName: string): string | null => {
    const lower = optionName.toLowerCase();
    if (lower.includes('version') || lower.includes('configuration')) {
      return modelMeta?.detailImage || modelMeta?.heroImage || null;
    }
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

    // Show option image if available
    setOptionImage(findOptionImage(optionName));

    // Show prebuilt description instantly — no LLM call needed
    setAiMessage(msg);
    setIsLoading(false);
  };

  const handleToggleOption = (sku: string) => {
    toggleOption(sku);
    // Image/info display is handled by OptionsPanel via onOptionSelected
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
      setOptionImage(null);
      handleOptionSelected(defaultLabel, groupId);
    }
  };

  if (!productData) {
    return (
      <AppShell sidebar={<div className="p-8 text-gray-500">Loading options...</div>}>
        <ConfigImage currentConfig={currentConfig} quote={quote} />
      </AppShell>
    );
  }

  return (
    <AppShell
      sidebar={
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
      }
    >
      {/* Main Content: Config Image with AI Bubble overlay */}
      <ConfigImage
        currentConfig={currentConfig}
        quote={quote}
        optionImage={optionImage}
      >
        <AiBubble
          isVisible={bubbleVisible}
          optionName={bubbleOptionName}
          sku={bubbleSku}
          message={bubbleMessage}
        />
      </ConfigImage>
      <TextEditsFab />
    </AppShell>
  );
};
