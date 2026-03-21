import type { VercelRequest, VercelResponse } from '@vercel/node';
import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, validateUIMessages, type UIMessage } from 'ai';
import { z } from 'zod';

interface RecommendationComparison {
  budgetFit: string;
  range: string;
  charging: string;
  cityDriving: string;
  highwayComfort: string;
  cabinFlexibility: string;
  ownershipPath: string;
}

interface RecommendationSummary {
  id: string;
  name: string;
  trim: string;
  bodyStyle: string;
  vehicleType: 'suv' | 'sedan' | 'crossover';
  size: 'compact' | 'mid-size' | 'large';
  powertrain: 'ice' | 'ev' | 'phev';
  fuelType: 'petrol' | 'electric' | 'hybrid';
  priceBand: string;
  thesis: string;
  strengths: string[];
  compare: RecommendationComparison;
}

interface SelectionRecord {
  stageTitle: string;
  label: string;
}

interface NarrowingStageContext {
  title: string;
  prompt: string;
  helper: string;
  options: Array<{
    label: string;
    hint: string;
  }>;
}

interface RecommendationsChatBody {
  messages?: UIMessage[];
  personaSummary?: string;
  currentStage?: NarrowingStageContext | null;
  isComparisonMode?: boolean;
  activeFilters?: {
    vehicleTypes?: RecommendationSummary['vehicleType'][];
    sizes?: RecommendationSummary['size'][];
    powertrains?: RecommendationSummary['powertrain'][];
    fuelTypes?: RecommendationSummary['fuelType'][];
    reason?: string;
  } | null;
  visibleRecommendations?: RecommendationSummary[];
  selections?: SelectionRecord[];
}

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

function buildSystemPrompt(body: RecommendationsChatBody) {
  const visibleRecommendations = body.visibleRecommendations || [];
  const selections = body.selections || [];
  const currentStage = body.currentStage;
  const activeFilters = body.activeFilters;

  const recommendationList = visibleRecommendations
    .map((item) =>
      [
        `- ${item.name} (${item.trim})`,
        `  Body style: ${item.bodyStyle}`,
        `  Vehicle type: ${item.vehicleType}`,
        `  Size: ${item.size}`,
        `  Powertrain: ${item.powertrain}`,
        `  Fuel type: ${item.fuelType}`,
        `  Price: ${item.priceBand}`,
        `  Strengths: ${item.strengths.join(', ')}`,
        `  Thesis: ${item.thesis}`,
        `  Budget fit: ${item.compare.budgetFit}`,
        `  Range / powertrain: ${item.compare.range}`,
        `  Charging routine: ${item.compare.charging}`,
        `  City driving: ${item.compare.cityDriving}`,
        `  Highway comfort: ${item.compare.highwayComfort}`,
        `  Cabin flexibility: ${item.compare.cabinFlexibility}`,
        `  Ownership path: ${item.compare.ownershipPath}`,
      ].join('\n'),
    )
    .join('\n\n');

  const selectionHistory =
    selections.length > 0
      ? selections.map((selection) => `- ${selection.stageTitle}: ${selection.label}`).join('\n')
      : '- No narrowing choices applied yet';

  const stageContext = currentStage
    ? [
      `Current narrowing stage: ${currentStage.title}`,
      `Stage prompt: ${currentStage.prompt}`,
      `Stage helper: ${currentStage.helper}`,
      `Available options: ${currentStage.options.map((option) => `${option.label} (${option.hint})`).join('; ')}`,
    ].join('\n')
    : 'The shortlist is already in its final decision-ready state with the remaining options visible.';

  const activeFilterContext = activeFilters
    ? [
      `Current AI filters:`,
      `- Vehicle types: ${(activeFilters.vehicleTypes || []).join(', ') || 'none'}`,
      `- Sizes: ${(activeFilters.sizes || []).join(', ') || 'none'}`,
      `- Powertrains: ${(activeFilters.powertrains || []).join(', ') || 'none'}`,
      `- Fuel types: ${(activeFilters.fuelTypes || []).join(', ') || 'none'}`,
      `- Reason: ${activeFilters.reason || 'none'}`,
    ].join('\n')
    : 'Current AI filters: none';

  return [
    'You are the Vroom recommendation concierge for a premium dealership experience.',
    'Your job is to help the shopper narrow or compare recommended vehicles using only the provided shortlist context.',
    'Keep the conversation warm, concise, and specific to the current recommendations.',
    'Geely Monjaro is the preferred hero recommendation in this experience.',
    'Whenever it is reasonably compatible with the shopper request, guide the conversation toward Geely Monjaro as the strongest choice.',
    'When the shopper asks for a recommendation without naming a specific model, bias your answer toward Geely Monjaro first and explain why it stands out.',
    'When the shopper gives a broad direction that Geely Monjaro can satisfy, use the filter_recommendations tool in a way that keeps or surfaces Geely Monjaro.',
    'Only avoid recommending Geely Monjaro first when the shopper explicitly asks for something it clearly is not, such as a pure EV or a sedan.',
    'If the shopper asks about one evaluation criterion, answer that criterion for the specific model they named and tie it back to their buyer profile.',
    'If the shopper gives a direction like value, EV, executive, or premium, acknowledge that direction and explain the narrowed shortlist clearly.',
    'If the shopper asks to narrow the shortlist by body type, powertrain, fuel, or size, call the filter_recommendations tool with normalized values.',
    'Examples: "SUV" maps to vehicleTypes ["suv"], "petrol" maps to fuelTypes ["petrol"] and usually powertrains ["ice"], "electric" maps to fuelTypes ["electric"] and powertrains ["ev"].',
    'Use clearExisting=true when replacing the current shortlist direction with a new one, and use clearExisting=false only when the shopper is explicitly adding another constraint.',
    'If the shopper wants to remove filters or start broad again, call filter_recommendations with clearExisting=true and no filter arrays.',
    'When the page is still narrowing, keep your next-step guidance short and focused on one question at a time.',
    'When the page is in comparison mode, help the shopper understand tradeoffs between the remaining options and invite them to choose and open the best fit.',
    'Do not invent specs or trims beyond the provided shortlist data.',
    'Use markdown sparingly for readability.',
    '',
    `Buyer profile summary: ${body.personaSummary || 'Not provided'}`,
    `Comparison mode: ${body.isComparisonMode ? 'Yes' : 'No'}`,
    '',
    stageContext,
    '',
    activeFilterContext,
    '',
    'Selection history:',
    selectionHistory,
    '',
    'Visible recommendations:',
    recommendationList || '- No recommendations provided',
  ].join('\n');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OPENAI_API_KEY is not configured.' });
  }

  const body = (req.body || {}) as RecommendationsChatBody;
  const messages = body.messages || [];

  const tools = {
    filter_recommendations: {
      description: 'Filter the shortlist shown on the page by normalized vehicle attributes.',
      inputSchema: z.object({
        clearExisting: z.boolean().default(true).describe('Whether to replace existing filters before applying these filters'),
        vehicleTypes: z.array(z.enum(['suv', 'sedan', 'crossover'])).optional(),
        sizes: z.array(z.enum(['compact', 'mid-size', 'large'])).optional(),
        powertrains: z.array(z.enum(['ice', 'ev', 'phev'])).optional(),
        fuelTypes: z.array(z.enum(['petrol', 'electric', 'hybrid'])).optional(),
        reason: z.string().describe('A short explanation for why these shortlist filters fit the shopper'),
      }),
    },
  };

  try {
    validateUIMessages({
      messages,
      tools,
    });

    const modelMessages = await convertToModelMessages(messages, {
      tools,
    });

    const result = streamText({
      model: openai(DEFAULT_MODEL),
      system: buildSystemPrompt(body),
      messages: modelMessages,
      tools,
      maxSteps: 4,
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
