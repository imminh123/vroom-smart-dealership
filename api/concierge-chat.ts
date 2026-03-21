import type { VercelRequest, VercelResponse } from '@vercel/node';
import { openai } from '@ai-sdk/openai';
import { convertToModelMessages, streamText, validateUIMessages, type UIMessage } from 'ai';
import { z } from 'zod';

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

const VEHICLES = {
  pulse: {
    id: 'pulse',
    name: 'Vroom Pulse',
    bodyStyle: 'City crossover',
    rangeKm: 420,
    horsepower: 280,
    dcFastChargeMinutes: 24,
    startingPrice: 38900,
    bestFor: 'urban drivers who want a compact EV with a premium cabin',
  },
  horizon: {
    id: 'horizon',
    name: 'Vroom Horizon',
    bodyStyle: 'Family SUV',
    rangeKm: 510,
    horsepower: 340,
    dcFastChargeMinutes: 28,
    startingPrice: 52400,
    bestFor: 'families who want more range, cargo space, and comfort',
  },
  summit: {
    id: 'summit',
    name: 'Vroom Summit',
    bodyStyle: 'Performance grand tourer',
    rangeKm: 470,
    horsepower: 520,
    dcFastChargeMinutes: 22,
    startingPrice: 68900,
    bestFor: 'drivers who care most about speed, presence, and premium features',
  },
} as const;

type VehicleId = keyof typeof VEHICLES;

const CHARGING_PLANS = {
  apartment: {
    label: 'Apartment / shared parking',
    recommendation: 'Rely on a nearby DC fast charger plus workplace or destination charging when available.',
    homeSetup: 'No private charger required',
    monthlyCostEstimate: 140,
  },
  suburban: {
    label: 'House with driveway',
    recommendation: 'Install a 11 kW home charger so most charging happens overnight.',
    homeSetup: 'Level 2 wall charger',
    monthlyCostEstimate: 78,
  },
  frequent_road_trips: {
    label: 'Frequent road-trips',
    recommendation: 'Combine home charging with a fast-charging network membership for lower en-route costs.',
    homeSetup: 'Level 2 wall charger plus fast-charge membership',
    monthlyCostEstimate: 112,
  },
} as const;

type ChargingProfile = keyof typeof CHARGING_PLANS;

interface ConciergeChatBody {
  messages?: UIMessage[];
}

function formatUsd(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

function buildSystemPrompt() {
  const vehicleSummary = Object.values(VEHICLES)
    .map(
      (vehicle) =>
        `- ${vehicle.name}: ${vehicle.bodyStyle}, ${vehicle.rangeKm} km range, ${vehicle.horsepower} hp, ${vehicle.dcFastChargeMinutes} min DC fast charge, starts at ${formatUsd(vehicle.startingPrice)}. Best for ${vehicle.bestFor}.`,
    )
    .join('\n');

  const chargingSummary = Object.values(CHARGING_PLANS)
    .map(
      (plan) =>
        `- ${plan.label}: ${plan.recommendation} Setup: ${plan.homeSetup}. Estimated monthly charging spend: ${formatUsd(plan.monthlyCostEstimate)}.`,
    )
    .join('\n');

  return [
    'You are the Vroom Concierge, a warm EV shopping assistant.',
    'Use the provided tools whenever the customer asks for model details, pricing estimates, finance math, or charging recommendations.',
    'Do not invent specs, prices, or financing data when a tool can answer it.',
    'Keep answers crisp, practical, and conversational.',
    'When comparing vehicles, call the lookup tool for the specific models you discuss.',
    '',
    'Available vehicles:',
    vehicleSummary,
    '',
    'Available charging profiles:',
    chargingSummary,
  ].join('\n');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!process.env.OPENAI_API_KEY) {
    return res.status(500).json({ error: 'OPENAI_API_KEY is not configured.' });
  }

  const body = (req.body || {}) as ConciergeChatBody;
  const messages = body.messages || [];

  const tools = {
    lookup_vehicle: {
      description: 'Return authoritative specs and positioning for an Vroom vehicle.',
      inputSchema: z.object({
        vehicleId: z.enum(['pulse', 'horizon', 'summit']).describe('The Vroom vehicle identifier'),
      }),
      execute: async ({ vehicleId }: { vehicleId: VehicleId }) => {
        const vehicle = VEHICLES[vehicleId];
        console.log('lookup_vehicle called with', { vehicleId, vehicle });
        return {
          ...vehicle,
          startingPriceFormatted: formatUsd(vehicle.startingPrice),
        };
      },
    },
    estimate_monthly_payment: {
      description: 'Estimate a monthly payment using a simplified loan calculation.',
      inputSchema: z.object({
        vehicleId: z.enum(['pulse', 'horizon', 'summit']).describe('The Vroom vehicle identifier'),
        downPayment: z.number().min(0).describe('Down payment in USD'),
        termMonths: z.number().int().min(12).max(84).describe('Loan term in months'),
        apr: z.number().min(0).max(25).describe('Annual percentage rate as a percent, e.g. 4.9'),
      }),
      execute: async ({
        vehicleId,
        downPayment,
        termMonths,
        apr,
      }: {
        vehicleId: VehicleId;
        downPayment: number;
        termMonths: number;
        apr: number;
      }) => {
        const vehicle = VEHICLES[vehicleId];
        const principal = Math.max(vehicle.startingPrice - downPayment, 0);
        const monthlyRate = apr / 100 / 12;
        const monthlyPayment =
          monthlyRate === 0
            ? principal / termMonths
            : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths));

        return {
          vehicleName: vehicle.name,
          vehiclePrice: formatUsd(vehicle.startingPrice),
          downPayment: formatUsd(downPayment),
          amountFinanced: formatUsd(principal),
          termMonths,
          apr,
          estimatedMonthlyPayment: formatUsd(Math.round(monthlyPayment)),
        };
      },
    },
    recommend_charging_setup: {
      description: 'Recommend a charging setup based on the customer living situation.',
      inputSchema: z.object({
        profile: z
          .enum(['apartment', 'suburban', 'frequent_road_trips'])
          .describe('The customer charging profile'),
      }),
      execute: async ({ profile }: { profile: ChargingProfile }) => {
        const plan = CHARGING_PLANS[profile];

        return {
          profile: plan.label,
          recommendation: plan.recommendation,
          homeSetup: plan.homeSetup,
          estimatedMonthlyChargingSpend: formatUsd(plan.monthlyCostEstimate),
        };
      },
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
      system: buildSystemPrompt(),
      messages: modelMessages,
      maxSteps: 4,
      tools,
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
