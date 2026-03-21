import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { QuoteSummary } from "@/components/QuoteSummary";
import { EquipmentTable } from "@/components/EquipmentTable";
import { EquipmentChatBubble } from "@/components/EquipmentChatBubble";
import { QuoteUpdateModal, buildChangeSummary } from "@/components/QuoteUpdateModal";
import { QuoteConfirmModal } from "@/components/QuoteConfirmModal";
import { useQuoteContext } from "@/contexts/QuoteContext";
import { useConfiguration } from "@/contexts/ConfigurationContext";
import { useChatContext } from "@/contexts/ChatContext";
import { useEquipmentBubble } from "@/hooks/useEquipmentBubble";
import { computeOptionDiff } from "@/lib/optionDiff";
import { TextEditsFab } from "@/components/TextEditsFab";
import { Button } from "@/components/ui/button";
import { Quote as QuoteType, LocalizedText } from "@/types/quote";
import { trackEvent } from "@/lib/analytics";

const getLocalizedText = (text: LocalizedText | undefined, locale: string = "en"): string => {
  if (!text) return "";
  return text[locale] || text["en"] || "";
};

const getVehicleTitle = (quote: QuoteType | null): { brand: string; model: string } => {
  if (!quote?.pricingSnapshot?.product?.name) return { brand: "AURIX", model: "Offer" };
  const name = getLocalizedText(quote.pricingSnapshot.product.name);
  const [brand, ...rest] = name.split(" ");
  return {
    brand: brand.toUpperCase(),
    model: rest.join(" ") || "Offer",
  };
};

export const Quote = () => {
  const { quote } = useQuoteContext();
  const { sendMessage } = useChatContext();
  const equipmentBubble = useEquipmentBubble();
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateSent, setUpdateSent] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const {
    isDirty,
    changesMade,
    initialSkus,
    selectedSkus,
    productData,
    resetConfiguration,
  } = useConfiguration();

  // Compute option diff when configuration has changed
  const { diffMap, addedOptions } = useMemo(() => {
    if (!isDirty || !productData) {
      return { diffMap: undefined, addedOptions: undefined };
    }
    return computeOptionDiff(initialSkus, selectedSkus, productData);
  }, [isDirty, initialSkus, selectedSkus, productData]);

  useEffect(() => {
    const message = "I'm now viewing the quote details";
    console.log('[Quote] Sending page view message:', message);
    sendMessage(message, false);
  }, []);

  const handleConfirm = () => {
    setConfirmSent(false);
    setConfirmError(null);
    setConfirmModalOpen(true);
  };

  const handleConfirmSubmit = async (comment: string, emailOverride?: string) => {
    if (!quote) return;

    setConfirmLoading(true);
    setConfirmError(null);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      setConfirmSent(true);
      trackEvent('quote_confirmed', { quoteId: quote.id, emailOverride: emailOverride || undefined, commentLength: comment.length });
    } catch (err) {
      console.error('Quote confirm failed:', err);
      setConfirmError(err instanceof Error ? err.message : 'Failed to send reservation request. Please try again.');
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleUpdateQuote = () => {
    setUpdateSent(false);
    setUpdateError(null);
    setUpdateModalOpen(true);
  };

  const handleUpdateSubmit = async (comment: string, emailOverride?: string) => {
    if (!quote || !diffMap || !productData) return;

    const changes = buildChangeSummary(
      diffMap,
      quote.pricingSnapshot?.product?.selectedOptions ?? [],
      productData,
    );

    setUpdateLoading(true);
    setUpdateError(null);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      setUpdateSent(true);
      trackEvent('quote_update_requested', {
        quoteId: quote.id,
        changesCount: changes.length,
        emailOverride: emailOverride || undefined,
        commentLength: comment.length,
      });
    } catch (err) {
      console.error('Quote update failed:', err);
      setUpdateError(err instanceof Error ? err.message : 'Failed to submit build changes. Please try again.');
    } finally {
      setUpdateLoading(false);
    }
  };

  const { brand, model } = getVehicleTitle(quote);

  return (
    <AppShell>
      {/* Title bar */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl">
          {brand} <span className="font-bold">{model}</span> - OFFER
        </h1>
        <div className="flex items-center gap-4">
          {!isDirty && (
            <Button
              onClick={handleConfirm}
              className="h-10 bg-brandSecondary hover:bg-brandSecondary/90 text-white text-sm font-medium"
            >
              Reserve This Build
            </Button>
          )}
        </div>
      </div>

      {/* Two-column layout: Equipment + Dealer/Pricing */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:gap-8">
        {/* Equipment list (left, wide) */}
        <div className="lg:col-span-8">
          {/* Update Pending banner */}
          {isDirty && (
            <div className="mb-4 flex items-center justify-between bg-brandHighlight-100 border border-brandHighlight-300 px-5 py-3">
              <span className="text-sm text-brandHighlight-800">
                <span className="font-medium">Changes made ({changesMade})</span> to the original build are highlighted below
              </span>
              <div className="flex items-center gap-3">
                <Button
                  size="sm"
                  onClick={handleUpdateQuote}
                  className="h-9 bg-brandSecondary hover:bg-brandSecondary/90 text-white text-sm font-medium"
                >
                  Refresh Offer
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={resetConfiguration}
                  className="h-9 border-gray-300 bg-white hover:bg-gray-50 text-sm font-medium"
                >
                  Reset changes
                </Button>
              </div>
            </div>
          )}

          <div className="relative border border-gray-200 bg-white p-6 shadow-sm">
            <EquipmentTable
              quote={quote}
              optionDiff={diffMap}
              addedOptions={addedOptions}
              onRowChatClick={equipmentBubble.openBubble}
            />
            <EquipmentChatBubble
              isOpen={equipmentBubble.isOpen}
              itemName={equipmentBubble.itemName}
              message={equipmentBubble.message}
              isLoading={equipmentBubble.isLoading}
              anchorTop={equipmentBubble.anchorTop}
              onSend={equipmentBubble.sendFollowUp}
              onClose={equipmentBubble.closeBubble}
              sku={equipmentBubble.itemSku}
            />
          </div>
        </div>

        {/* Studio info + Price summary (right, narrow, sticky) */}
        <div className="lg:col-span-4 mt-6 lg:mt-0">
          <div className="lg:sticky lg:top-20">
            <div className="border border-gray-200 bg-white p-6 shadow-sm">
              {(quote?.settingsSnapshot?.logoUrl || quote?.settingsSnapshot?.companyName) && (
                <div className="mb-6 pb-6 border-b border-gray-200">
                  {quote.settingsSnapshot.logoUrl && (
                    <img
                      src={quote.settingsSnapshot.logoUrl}
                      alt={quote.settingsSnapshot.companyName || "Dealer"}
                      className="h-24 max-w-[210px] object-contain mb-4"
                    />
                  )}
                  {quote.settingsSnapshot.companyName && (
                    <p className="text-sm font-semibold mb-1">
                      {quote.settingsSnapshot.companyName}
                    </p>
                  )}
                  {quote.settingsSnapshot.contactDetails && (
                    <p className="text-sm text-gray-600">
                      {quote.settingsSnapshot.contactDetails.split("|").join(" | ")}
                    </p>
                  )}
                </div>
              )}

              {/* Price summary */}
              <QuoteSummary quote={quote} showActions={false} pendingChanges={isDirty} />
            </div>
          </div>
        </div>
      </div>
      {diffMap && productData && (
        <QuoteUpdateModal
          isOpen={updateModalOpen}
          diffMap={diffMap}
          originalOptions={quote?.pricingSnapshot?.product?.selectedOptions ?? []}
          productData={productData}
          loading={updateLoading}
          sent={updateSent}
          error={updateError}
          onSubmit={handleUpdateSubmit}
          onClose={() => {
            setUpdateModalOpen(false);
            if (updateSent) resetConfiguration();
          }}
        />
      )}
      <QuoteConfirmModal
        isOpen={confirmModalOpen}
        productName={getLocalizedText(quote?.pricingSnapshot?.product?.name)}
        loading={confirmLoading}
        sent={confirmSent}
        error={confirmError}
        onSubmit={handleConfirmSubmit}
        onClose={() => setConfirmModalOpen(false)}
      />
      <TextEditsFab />
    </AppShell>
  );
};
