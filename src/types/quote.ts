/**
 * Shared quote and pricing types used by the Vroom demo app.
 */

export type QuoteStatus = 'draft' | 'open' | 'won' | 'lost';

export type LocalizedText = {
  [locale: string]: string;
};

export interface Discount {
  type: 'percentage' | 'fixed';
  value: number;
}

export interface Delivery {
  grossPrice: number;
  time?: string;
}

export interface StandardEquipmentItem {
  name: LocalizedText;
}

export interface StandardEquipmentSection {
  title: LocalizedText;
  items: StandardEquipmentItem[];
}

export interface TradeInObject {
  name: string;
  description: string;
  priceLocal: number; // negative value
}

export interface SelectedOption {
  sku: string;
  name?: LocalizedText;
  priceEur: number;
  categoryName?: LocalizedText;
  selectGroupName?: LocalizedText;
}

export interface DealershipExtra {
  sku: string;
  name?: LocalizedText;
  priceLocal: number;
  vatClassPercent?: number;
}

export interface Product {
  baseSku: string;
  name: LocalizedText;
  standardEquipment?: StandardEquipmentSection[];
  selectedOptions: SelectedOption[];
}

export interface Currency {
  symbol: string;
  position: 'before' | 'after';
  decimalSeparator: string;
  thousandSeparator: string;
  rate?: number;
}

export interface PricingSnapshot {
  preDeliveryCostEur: number;
  shipmentTransportEur: number;
  discount?: Discount;
  delivery?: Delivery;
  product: Product;
  dealershipExtras: DealershipExtra[];
  tradeInObjects?: TradeInObject[];
}

export interface SettingsSnapshot {
  companyName: string;
  quoteWelcomeTitle: string;
  quoteWelcomeText: string;
  contactDetails: string;
  offerValidity: string;
  terms: string[];
  logoUrl?: string;
  paymentAndDeliveryTerms?: string;
  additionalInformation?: string;
  pricingInformation?: string;
  vatPercent: number;
  stateTaxPercent: number;
  dutyTaxPercent: number;
  deliveryVatPercent: number;
  currency?: Currency;
}

export interface Quote {
  id: string;
  userId: string;
  email: string;
  recipientEmail?: string;
  productSku: string;
  createdAt: string;
  dealershipId: string;
  dealershipLocationId: string;
  status: QuoteStatus;
  totalOptions?: number;
  totalPrice?: number;
  pricingSnapshot?: PricingSnapshot;
  settingsSnapshot?: SettingsSnapshot;
  paymentAndDeliveryTerms?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message: string;
  timestamp: string;
}
