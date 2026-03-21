import { Quote } from "@/types/quote";

export interface QuoteBreakdown {
  basePrice: number;
  selectedOptions: number;
  dealershipExtras: number;
  preDeliveryCost: number;
  shipmentTransport: number;
  delivery: number;
  subtotal: number;
  dutyTax: number;
  stateTax: number;
  vat: number;
  discount: number;
  tradeIn: number;
  total: number;
  // Tax percentages for display
  dutyTaxPercent: number;
  stateTaxPercent: number;
  vatPercent: number;
}

/**
 * Calculate the quote breakdown from quote data
 */
export const calculateQuoteBreakdown = (quote: Quote | null): QuoteBreakdown => {
  if (!quote || !quote.pricingSnapshot) {
    return {
      basePrice: 0,
      selectedOptions: 0,
      dealershipExtras: 0,
      preDeliveryCost: 0,
      shipmentTransport: 0,
      delivery: 0,
      subtotal: 0,
      dutyTax: 0,
      stateTax: 0,
      vat: 0,
      discount: 0,
      tradeIn: 0,
      total: 0,
      dutyTaxPercent: 0,
      stateTaxPercent: 0,
      vatPercent: 0,
    };
  }

  const { pricingSnapshot, settingsSnapshot } = quote;

  // The first item in selectedOptions is the base vehicle price
  // The rest are additional options
  const selectedOptionsArray = pricingSnapshot.product.selectedOptions;
  const basePrice = selectedOptionsArray.length > 0 ? selectedOptionsArray[0].priceEur : 0;

  // Sum up remaining selected options (skip the first one which is base price)
  const selectedOptions = selectedOptionsArray.slice(1).reduce(
    (sum, option) => sum + option.priceEur,
    0
  );

  // Sum up dealership extras
  const dealershipExtras = pricingSnapshot.dealershipExtras.reduce(
    (sum, extra) => sum + extra.priceLocal,
    0
  );

  const preDeliveryCost = pricingSnapshot.preDeliveryCostEur || 0;
  const shipmentTransport = pricingSnapshot.shipmentTransportEur || 0;
  const delivery = pricingSnapshot.delivery?.grossPrice || 0;

  // Tax rates (use ?? to preserve 0 as a valid value)
  const vatPercent = settingsSnapshot?.vatPercent ?? 24;
  const dutyTaxPercent = settingsSnapshot?.dutyTaxPercent ?? 0;
  const stateTaxPercent = settingsSnapshot?.stateTaxPercent ?? 0;

  // Subtotal before taxes (product costs only, used for duty calculation)
  const productSubtotal = basePrice + selectedOptions;

  // Duty tax applies only to product costs (base + options)
  const dutyTax = productSubtotal * (dutyTaxPercent / 100);

  // State tax (if any) - applied same way as duty
  const stateTax = productSubtotal * (stateTaxPercent / 100);

  // Add other costs that are not subject to duty/state tax
  const otherCosts = dealershipExtras + preDeliveryCost + shipmentTransport + delivery;

  // Subtotal after duty/state taxes, before VAT
  const subtotal = productSubtotal + dutyTax + stateTax + otherCosts;

  // Calculate discount
  let discount = 0;
  if (pricingSnapshot.discount) {
    if (pricingSnapshot.discount.type === "percentage") {
      discount = subtotal * (pricingSnapshot.discount.value / 100);
    } else {
      discount = pricingSnapshot.discount.value;
    }
  }

  // Trade-in values (negative amounts)
  const tradeIn = (pricingSnapshot.tradeInObjects || []).reduce(
    (sum, item) => sum + item.priceLocal,
    0
  );

  const subtotalAfterDiscount = subtotal - discount;
  const vat = subtotalAfterDiscount * (vatPercent / 100);
  const computedTotal = subtotalAfterDiscount + vat + tradeIn;

  // Prefer the API's authoritative totalPrice when available, since the backend
  // may apply per-line-item VAT classes and different discount/duty ordering
  // that we can't fully replicate from the snapshot.
  const total = quote.totalPrice ?? computedTotal;

  return {
    basePrice,
    selectedOptions,
    dealershipExtras,
    preDeliveryCost,
    shipmentTransport,
    delivery,
    subtotal,
    dutyTax,
    stateTax,
    vat,
    discount,
    tradeIn,
    total,
    dutyTaxPercent,
    stateTaxPercent,
    vatPercent,
  };
};

/**
 * Format currency amount
 */
export const formatCurrency = (
  amount: number,
  currency?: {
    symbol: string;
    position: 'before' | 'after';
    thousandSeparator?: string;
  }
): string => {
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })
    .format(amount)
    .split(',')
    .join(currency?.thousandSeparator ?? ',');

  const symbol = currency?.symbol || 'EUR';

  if (currency?.position === "before") {
    return `${symbol}${formatted}`;
  }

  return `${formatted} ${symbol}`;
};
