import type { VercelRequest, VercelResponse } from '@vercel/node';
import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, validateUIMessages, type UIMessage } from 'ai';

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
  visibleRecommendations?: RecommendationSummary[];
  selections?: SelectionRecord[];
}

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

function buildSystemPrompt(body: RecommendationsChatBody) {
  const visibleRecommendations = body.visibleRecommendations || [];
  const selections = body.selections || [];
  const currentStage = body.currentStage;

  const recommendationList = visibleRecommendations
    .map((item) =>
      [
        `- ${item.name} (${item.trim})`,
        `  Body style: ${item.bodyStyle}`,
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
    : 'The shortlist is already in comparison mode with finalists visible.';

  return [
    'You are the Aurix recommendation concierge for a premium dealership experience.',
    'Your job is to help the shopper narrow or compare recommended vehicles using only the provided shortlist context.',
    'Keep the conversation warm, concise, and specific to the current recommendations.',
    'If the shopper asks about one evaluation criterion, answer that criterion for the specific model they named and tie it back to their buyer profile.',
    'If the shopper gives a direction like value, EV, executive, or premium, acknowledge that direction and explain the narrowed shortlist clearly.',
    'When the page is still narrowing, keep your next-step guidance short and focused on one question at a time.',
    'When the page is in comparison mode, help the shopper understand tradeoffs between the finalists and invite them to open the best fit.',
    'Do not invent specs or trims beyond the provided shortlist data.',
    'Use markdown sparingly for readability.',
    '',
    `Buyer profile summary: ${body.personaSummary || 'Not provided'}`,
    `Comparison mode: ${body.isComparisonMode ? 'Yes' : 'No'}`,
    '',
    stageContext,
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

  try {
    validateUIMessages({ messages });

    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: openai(DEFAULT_MODEL),
      system: buildSystemPrompt(body),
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
