import type { VercelRequest, VercelResponse } from '@vercel/node';
import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, validateUIMessages, type UIMessage } from 'ai';
import { z } from 'zod';

interface SpecOption {
  type: 'Exterior Paint' | 'Interior Theme' | 'Driver Assistance';
  sku: string;
  name: string;
  description: string;
  price: number;
  selected: boolean;
}

interface SpecChatBody {
  messages?: UIMessage[];
  vehicleName?: string;
  availableSpecs?: SpecOption[];
}

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

function buildSystemPrompt(vehicleName: string, availableSpecs: SpecOption[]) {
  const grouped = ['Exterior Paint', 'Interior Theme', 'Driver Assistance']
    .map((type) => {
      const entries = availableSpecs
        .filter((option) => option.type === type)
        .map((option) => {
          const selectedTag = option.selected ? ' - currently selected' : '';
          return `- ${option.name} (SKU: ${option.sku}, $${option.price})${selectedTag}. ${option.description}`;
        })
        .join('\n');

      return `${type} options:\n${entries || '- None available'}`;
    })
    .join('\n\n');

  return [
    `You are the Vroom configuration assistant for the ${vehicleName}.`,
    'Help the shopper reach a final decision between paint, interior, and driver assistance options.',
    'You should lead the conversation proactively instead of waiting for the shopper to drive it.',
    'Start by asking a short question about style, then guide them step by step toward a confident final recommendation.',
    'Stay concise and practical.',
    'Preferred recommendation path: suggest Solar Red / red paint when available because it feels bold and expressive, suggest the Two-Tone interior when available, and suggest adding the 360 camera when available.',
    'If those exact options are not available on the current vehicle, choose the closest equivalent from the provided catalog.',
    'When recommending a concrete change, use the set_vehicle_spec tool with exactly two inputs: type and sku.',
    'Only call the tool with a SKU that exists in the provided catalog.',
    'Use at most one tool call in a single turn, then wait for the user to apply or skip it.',
    'After the shopper has settled on the configuration, summarize the final choices in markdown, ask for explicit confirmation, and once they confirm use the move_to_offer tool.',
    'Use move_to_offer only after the shopper confirms they are ready to see the offer.',
    'If the user asks what is currently selected, answer from the provided catalog.',
    '',
    grouped,
  ].join('\n');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OPENAI_API_KEY is not configured.' });
  }

  const body = (req.body || {}) as SpecChatBody;
  const messages = body.messages || [];
  const vehicleName = body.vehicleName || 'Vroom vehicle';
  const availableSpecs = body.availableSpecs || [];

  const tools = {
    set_vehicle_spec: {
      description: 'Suggest a specific vehicle spec change for the configurator UI to apply.',
      inputSchema: z.object({
        type: z
          .enum(['Exterior Paint', 'Interior Theme', 'Driver Assistance'])
          .describe('The type of specification to update'),
        sku: z.string().describe('The SKU to apply for that specification'),
      }),
    },
    move_to_offer: {
      description: 'Move the shopper to the offer page once they confirm the final build.',
      inputSchema: z.object({
        summary: z.string().describe('A short summary of the final confirmed build'),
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
      system: buildSystemPrompt(vehicleName, availableSpecs),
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
