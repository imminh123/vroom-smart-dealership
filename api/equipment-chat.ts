import type { VercelRequest, VercelResponse } from '@vercel/node';
import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, validateUIMessages, type UIMessage } from 'ai';

type LocalizedText = Record<string, string>;

interface SelectedOption {
  sku?: string;
  name?: LocalizedText;
  priceEur?: number;
  categoryName?: LocalizedText;
}

interface DealershipExtra {
  sku?: string;
  name?: LocalizedText;
  priceLocal?: number;
}

interface Product {
  name?: LocalizedText;
  selectedOptions?: SelectedOption[];
}

interface Currency {
  symbol?: string;
}

interface QuotePayload {
  productSku?: string;
  totalPrice?: number;
  pricingSnapshot?: {
    product?: Product;
    dealershipExtras?: DealershipExtra[];
  };
  settingsSnapshot?: {
    companyName?: string;
    currency?: Currency;
  };
}

interface EquipmentChatBody {
  messages?: UIMessage[];
  quote?: QuotePayload | null;
  itemName?: string;
  sku?: string | null;
}

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

function getLocalizedText(value?: LocalizedText): string {
  if (!value) {
    return '';
  }

  return value.en || Object.values(value)[0] || '';
}

function formatCurrency(value?: number, symbol?: string): string {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return 'n/a';
  }

  return `${symbol || '$'}${value.toLocaleString('en-US')}`;
}

function buildQuoteSummary(quote?: QuotePayload | null): string {
  if (!quote) {
    return 'No active quote context was provided.';
  }

  const currencySymbol = quote.settingsSnapshot?.currency?.symbol || '$';
  const productName = getLocalizedText(quote.pricingSnapshot?.product?.name) || quote.productSku || 'Configured vehicle';
  const options = (quote.pricingSnapshot?.product?.selectedOptions || [])
    .slice(0, 12)
    .map((option) => {
      const name = getLocalizedText(option.name) || option.sku || 'Unnamed option';
      const category = getLocalizedText(option.categoryName);
      const price = formatCurrency(option.priceEur, 'EUR ');
      return `${category ? `${category}: ` : ''}${name} (${price})`;
    });
  const extras = (quote.pricingSnapshot?.dealershipExtras || [])
    .slice(0, 8)
    .map((extra) => {
      const name = getLocalizedText(extra.name) || extra.sku || 'Unnamed extra';
      return `${name} (${formatCurrency(extra.priceLocal, currencySymbol)})`;
    });

  return [
    `Dealer: ${quote.settingsSnapshot?.companyName || 'Unknown dealer'}`,
    `Vehicle: ${productName}`,
    `Estimated total: ${formatCurrency(quote.totalPrice, currencySymbol)}`,
    `Selected options: ${options.length > 0 ? options.join('; ') : 'None listed'}`,
    `Dealer extras: ${extras.length > 0 ? extras.join('; ') : 'None listed'}`,
  ].join('\n');
}

function buildSystemPrompt(itemName: string, sku: string | null, quote?: QuotePayload | null) {
  return [
    'You are the Aurix equipment concierge for the quote details page.',
    `The shopper is asking about this equipment item: ${itemName}${sku ? ` (SKU: ${sku})` : ''}.`,
    'Explain what the item is, why it matters on this build, and the practical tradeoffs in everyday driving or ownership.',
    'Use the provided quote context when it is relevant.',
    'If the exact item details are not present, say that clearly and stay grounded in the item name and current build instead of inventing specs.',
    'Keep the tone warm and helpful.',
    'Keep answers concise and easy to scan.',
    '',
    'Current quote context:',
    buildQuoteSummary(quote),
  ].join('\n');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OPENAI_API_KEY is not configured.' });
  }

  const body = (req.body || {}) as EquipmentChatBody;
  const messages = body.messages || [];
  const itemName = body.itemName?.trim() || 'Selected equipment item';
  const sku = body.sku?.trim() || null;

  try {
    validateUIMessages({ messages });

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: openai(DEFAULT_MODEL),
      system: buildSystemPrompt(itemName, sku, body.quote),
      messages: modelMessages,
      providerOptions: {
        openai: {
          reasoningEffort: 'low',
        },
      },
    });

    const webResponse = result.toUIMessageStreamResponse();

    res.statusCode = webResponse.status;
    for (const [key, value] of webResponse.headers.entries()) {
      res.setHeader(key, value);
    }

    const reader = webResponse.body?.getReader();
    if (!reader) {
      res.end();
      return;
    }

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(value);
    }

    res.end();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unexpected error.';
    if (!res.headersSent) {
      return res.status(500).json({ error: message });
    }
    res.end();
  }
}
