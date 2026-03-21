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
import { useLocation } from "react-router-dom";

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

const purchasePlanningSections = [
  {
    title: "Taxes & State Fees",
    items: [
      {
        name: "Registration Fee",
        value: "10% - 12% of car value",
        note: "Battery Electric Vehicles (BEVs) currently enjoy a 100% waiver.",
      },
      {
        name: "License Plate Fee",
        value: "14,000,000 VND or 140,000 VND",
        note: "14 million VND applies to Hanoi and Ho Chi Minh City.",
      },
      {
        name: "Inspection Fee",
        value: "~ 340,000 VND",
        note: "The first cycle is usually 36 months.",
      },
      {
        name: "Road Maintenance Fee",
        value: "1,560,000 VND/year",
        note: "Can be paid in lumps of 18, 24, or 30 months.",
      },
      {
        name: "Compulsory TPL Insurance",
        value: "437,000 - 794,000 VND",
        note: "Mandatory for legal road circulation.",
      },
    ],
  },
  {
    title: "Showroom Gifts",
    items: [
      {
        name: "Useful Accessories",
        value: "Window film, floor mats, dashcam",
        note: "Prioritize genuine parts or accessories with warranties.",
      },
      {
        name: "Service Packages",
        value: "Physical damage insurance, maintenance",
        note: "Physical damage insurance is usually the most valuable gift.",
      },
      {
        name: "Souvenirs",
        value: "Umbrella, steering wheel cover, leather wallet, fuel",
        note: "Small items, but convenient upon delivery.",
      },
    ],
  },
  {
    title: "Additional Costs",
    items: [
      {
        name: "Registration Service",
        value: "2,000,000 - 5,000,000 VND",
        note: "Applies if showroom staff handle the paperwork for you.",
      },
      {
        name: "License Plate Frame/Press",
        value: "300,000 - 800,000 VND",
        note: "Varies by stainless steel or waterproof mica frame choice.",
      },
    ],
  },
] as const;

export const Quote = () => {
  const { quote } = useQuoteContext();
  const location = useLocation();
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

  const handleConfirmSubmit = async (payload: {
    comment: string;
    wantsTestDrive: boolean;
    preferredTestDriveTime?: string;
    emailOverride?: string;
  }) => {
    if (!quote) return;

    setConfirmLoading(true);
    setConfirmError(null);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      setConfirmSent(true);
      trackEvent('quote_confirmed', {
        quoteId: quote.id,
        emailOverride: payload.emailOverride || undefined,
        commentLength: payload.comment.length,
        wantsTestDrive: payload.wantsTestDrive,
        preferredTestDriveTime: payload.preferredTestDriveTime || undefined,
      });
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
  const conciergeOfferPreview = (location.state as {
    conciergeOfferPreview?: {
      summary?: string;
      estimatedTotal?: string;
      selectedOptions?: Array<{ type: string; name: string; sku: string }>;
    };
  } | null)?.conciergeOfferPreview;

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
              Move Forward
            </Button>
          )}
        </div>
      </div>

      {conciergeOfferPreview && (
        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-800">
            Concierge Offer Preview
          </p>
          {conciergeOfferPreview.summary && (
            <p className="mt-2 text-sm leading-6 text-slate-700">{conciergeOfferPreview.summary}</p>
          )}
          {conciergeOfferPreview.selectedOptions?.length ? (
            <div className="mt-3 space-y-1 text-sm text-slate-700">
              {conciergeOfferPreview.selectedOptions.map((option) => (
                <p key={option.sku}>
                  <span className="font-medium">{option.type}:</span> {option.name}
                </p>
              ))}
            </div>
          ) : null}
          {conciergeOfferPreview.estimatedTotal && (
            <p className="mt-3 text-sm font-semibold text-slate-900">
              Mocked estimated total: {conciergeOfferPreview.estimatedTotal}
            </p>
          )}
        </div>
      )}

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
              purchasePlanningSections={purchasePlanningSections.map((section) => ({
                ...section,
                items: [...section.items],
              }))}
            />
            <EquipmentChatBubble
              key={equipmentBubble.chatSessionId ?? `${equipmentBubble.itemSku ?? 'item'}:${equipmentBubble.itemName}`}
              isOpen={equipmentBubble.isOpen}
              itemName={equipmentBubble.itemName}
              anchorTop={equipmentBubble.anchorTop}
              onClose={equipmentBubble.closeBubble}
              sku={equipmentBubble.itemSku}
              chatSessionId={equipmentBubble.chatSessionId}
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
