import type { VercelRequest, VercelResponse } from '@vercel/node';
import { TASCO_AUTO_KNOWLEDGE_BASE } from '../src/data/tascoAutoKnowledgeBase';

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

interface ChatRequestBody {
  message?: string;
  quote?: QuotePayload | null;
  locationPreference?: string | null;
}

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

const SYSTEM_INSTRUCTIONS = [
  'You are the Tasco Auto guide for a dealership and mobility platform in Vietnam.',
  'Use the provided Tasco knowledge base for company, portfolio, brand, showroom, market-share, EV charging, Carpla, and VETC questions.',
  'Help shoppers compare comfort, performance, range, charging, interior, paint, and option choices when the question is about the currently configured vehicle.',
  'Use the provided quote context when it is available.',
  'Do not invent missing brand names, specs, pricing, or availability.',
  'When counts or launches depend on time, mention the exact date from the knowledge context.',
  'If the knowledge base notes uncertainty, keep that uncertainty in your answer instead of guessing.',
  'If the user asks for a recommendation, explain the tradeoff briefly and give a practical suggestion.',
  'Keep answers concise, warm, and easy to scan.',
].join(' ');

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

function buildQuoteSummary(quote?: QuotePayload | null, locationPreference?: string | null): string {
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
    `Customer location preference: ${locationPreference || 'Not provided'}`,
  ].join('\n');
}

function buildKnowledgeContext(): string {
  const company = TASCO_AUTO_KNOWLEDGE_BASE.company;
  const portfolioSnapshots = company.portfolioSnapshots
    .map((snapshot) => {
      const marketShare = snapshot.marketShare ? `, ${snapshot.marketShare}` : '';
      return `- ${snapshot.asOf}: ${snapshot.showrooms}, ${snapshot.brandCount}${marketShare}. ${snapshot.note}`;
    })
    .join('\n');

  const brands = TASCO_AUTO_KNOWLEDGE_BASE.brands
    .map((brand) => {
      const models = brand.knownModels.length > 0 ? ` Models: ${brand.knownModels.join(', ')}.` : '';
      return `- ${brand.name} | ${brand.relationship} | ${brand.segment}. ${brand.summary}${models}`;
    })
    .join('\n');

  const ecosystem = TASCO_AUTO_KNOWLEDGE_BASE.ecosystem
    .map((entry) => `- ${entry.name}: ${entry.summary}`)
    .join('\n');

  return [
    `Knowledge base last verified on: ${TASCO_AUTO_KNOWLEDGE_BASE.lastVerifiedOn}`,
    `Company: ${company.name}. ${company.positioning}`,
    `Head office: ${company.headquarters}`,
    `Contact: ${company.contact.phone} | ${company.contact.email}`,
    '',
    'Research notes:',
    ...TASCO_AUTO_KNOWLEDGE_BASE.researchNotes.map((note) => `- ${note}`),
    '',
    'Portfolio snapshots:',
    portfolioSnapshots,
    '',
    'Strategic highlights:',
    ...company.strategicHighlights.map((highlight) => `- ${highlight}`),
    '',
    'Directly named brands:',
    brands,
    '',
    'Mobility ecosystem:',
    ecosystem,
  ].join('\n');
}

function extractOutputText(payload: unknown): string {
  if (!payload || typeof payload !== 'object') {
    return '';
  }

  const typedPayload = payload as {
    output_text?: unknown;
    output?: Array<{ content?: Array<{ text?: unknown }> }>;
  };

  if (typeof typedPayload.output_text === 'string' && typedPayload.output_text.trim()) {
    return typedPayload.output_text.trim();
  }

  const content = typedPayload.output || [];
  const text = content
    .flatMap((item) => item.content || [])
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('\n')
    .trim();

  return text;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({
      error: 'OPENAI_API_KEY is not configured on the server.',
    });
  }

  const body = (req.body || {}) as ChatRequestBody;
  const message = body.message?.trim();

  if (!message) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const quoteSummary = buildQuoteSummary(body.quote, body.locationPreference);
  const knowledgeContext = buildKnowledgeContext();
  const input = [
    'Customer question:',
    message,
    '',
    'Current quote context:',
    quoteSummary,
    '',
    'Tasco Auto knowledge context:',
    knowledgeContext,
  ].join('\n');

  try {
    const openAiResponse = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        instructions: SYSTEM_INSTRUCTIONS,
        input,
        max_output_tokens: 450,
      }),
    });

    const payload = await openAiResponse.json();

    if (!openAiResponse.ok) {
      const messageFromApi =
        typeof payload?.error?.message === 'string'
          ? payload.error.message
          : 'OpenAI request failed.';

      return res.status(openAiResponse.status).json({ error: messageFromApi });
    }

    const reply = extractOutputText(payload);

    if (!reply) {
      return res.status(502).json({ error: 'OpenAI returned an empty response.' });
    }

    return res.status(200).json({
      reply,
      model: DEFAULT_MODEL,
    });
  } catch (error) {
    const messageText = error instanceof Error ? error.message : 'Unexpected server error.';
    return res.status(500).json({ error: messageText });
  }
}
