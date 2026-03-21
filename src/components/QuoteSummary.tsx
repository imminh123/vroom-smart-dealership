import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Quote, LocalizedText } from "@/types/quote";
import { calculateQuoteBreakdown, formatCurrency } from "@/lib/quoteCalculations";

interface QuoteSummaryProps {
  quote: Quote | null;
  onConfirm?: () => void;
  onViewQuote?: () => void;
  className?: string;
  showActions?: boolean;
  pendingChanges?: boolean;
}

const getLocalizedText = (text: LocalizedText | undefined, locale: string = "en"): string => {
  if (!text) return "";
  return text[locale] || text["en"] || "";
};

const getVehicleTitle = (quote: Quote | null): { brand: string; model: string } => {
  if (!quote?.pricingSnapshot?.product?.name) return { brand: "AURIX", model: "Build" };
  const productName = getLocalizedText(quote.pricingSnapshot.product.name);
  const [brand, ...rest] = productName.split(" ");
  return {
    brand: brand.toUpperCase(),
    model: rest.join(" ") || "Build",
  };
};

export const QuoteSummary = ({
  quote,
  onConfirm,
  onViewQuote,
  className,
  showActions = true,
  pendingChanges = false,
}: QuoteSummaryProps) => {
  const breakdown = calculateQuoteBreakdown(quote);
  const currency = quote?.settingsSnapshot?.currency;
  const { brand, model } = getVehicleTitle(quote);

  return (
    <div className={cn("space-y-6", className)}>
      <div>
        <span className="text-xs font-medium uppercase tracking-wide text-brandSecondary/55">Your Build</span>
        <h3 className="mt-1 text-xl text-brandSecondary">
          {brand} <span className="font-bold">{model}</span>
        </h3>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="font-semibold">Vehicle subtotal</span>
          <span className="font-semibold">{formatCurrency(breakdown.subtotal, currency)}</span>
        </div>

        {breakdown.dutyTax > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Import duty ({breakdown.dutyTaxPercent}%)</span>
            <span className="text-gray-600">{formatCurrency(breakdown.dutyTax, currency)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Destination & transport</span>
          <span className="text-gray-600">
            {breakdown.shipmentTransport === 0 ? "Included" : formatCurrency(breakdown.shipmentTransport, currency)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Pre-delivery preparation</span>
          <span className="text-gray-600">
            {breakdown.preDeliveryCost === 0 ? "Included" : formatCurrency(breakdown.preDeliveryCost, currency)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Estimated taxes ({breakdown.vatPercent}%)</span>
          <span className="text-gray-600">{formatCurrency(breakdown.vat, currency)}</span>
        </div>
        {breakdown.stateTax > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">State tax ({breakdown.stateTaxPercent}%)</span>
            <span className="text-gray-600">{formatCurrency(breakdown.stateTax, currency)}</span>
          </div>
        )}

        {breakdown.discount > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Discount:</span>
            <span>-{formatCurrency(breakdown.discount, currency)}</span>
          </div>
        )}

        {breakdown.tradeIn !== 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Trade-in:</span>
            <span>{formatCurrency(breakdown.tradeIn, currency)}</span>
          </div>
        )}

        <div className="flex justify-between text-sm">
          <span className="font-semibold">Estimated drive-away total</span>
          <span className="font-semibold">{formatCurrency(breakdown.total, currency)}</span>
        </div>
      </div>

      <div className={cn(
        "flex justify-between items-center rounded-md px-4 py-4",
        pendingChanges ? "bg-brandHighlight-100" : ""
      )} style={pendingChanges ? undefined : { backgroundColor: '#FDF8F3' }}>
        <span className="text-lg font-semibold">Current estimate</span>
        {pendingChanges ? (
          <span className="text-sm font-medium text-brandHighlight-800">To be updated</span>
        ) : (
          <span className="text-lg font-bold">{formatCurrency(breakdown.total, currency)}</span>
        )}
      </div>
      {pendingChanges && (
        <p className="text-sm text-gray-400 text-center mt-2">
          Request a refreshed offer to see the updated estimate
        </p>
      )}

      {(() => {
        const paymentTerms = (quote?.settingsSnapshot?.paymentAndDeliveryTerms || quote?.paymentAndDeliveryTerms)?.trim();
        const offerValidity = quote?.settingsSnapshot?.offerValidity?.trim();
        const additionalInfo = quote?.settingsSnapshot?.additionalInformation?.trim();
        const pricingInfo = quote?.settingsSnapshot?.pricingInformation?.trim();
        const hasAny = paymentTerms || offerValidity || additionalInfo || pricingInfo;
        if (!hasAny) return null;
        return (
          <div className="space-y-2 text-xs text-gray-500">
            {paymentTerms && (
              <div>
                <span className="font-semibold">Payment & delivery terms: </span>
                <span>{paymentTerms}</span>
              </div>
            )}
            {offerValidity && (
              <div>
                <span className="font-semibold">Offer validity: </span>
                <span>{offerValidity}</span>
              </div>
            )}
            {additionalInfo && (
              <div>
                <span className="font-semibold">Additional information: </span>
                <span>{additionalInfo}</span>
              </div>
            )}
            {pricingInfo && (
              <div>
                <span className="font-semibold">Pricing information: </span>
                <span>{pricingInfo}</span>
              </div>
            )}
          </div>
        );
      })()}

      {/* Action Buttons */}
      {showActions && (
        <div className="space-y-3">
          <Button
            onClick={onViewQuote}
            variant="outline"
            className="w-full h-12 border-gray-300 text-sm font-normal"
          >
            View Full Offer
          </Button>
          <Button
            onClick={onConfirm}
            className="w-full h-12 bg-brandSecondary hover:bg-brandSecondary/90 text-white text-sm font-medium"
          >
            Reserve This Build
          </Button>
        </div>
      )}
    </div>
  );
};
