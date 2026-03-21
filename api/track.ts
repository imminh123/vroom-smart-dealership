import type { VercelRequest, VercelResponse } from '@vercel/node';
import { neon } from '@neondatabase/serverless';

interface TrackEvent {
  sessionId: string;
  eventType: string;
  eventData?: Record<string, unknown>;
  page?: string;
  quoteId?: string;
  model?: string;
  isStaging?: boolean;
  demoMode?: string;
  chatSessionId?: string;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Allow preflight
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return res.status(500).json({ error: 'DATABASE_URL not configured' });
  }

  const body = req.body;

  // Support single event or batch
  const events: TrackEvent[] = Array.isArray(body) ? body : [body];

  if (events.length === 0) {
    return res.status(400).json({ error: 'No events provided' });
  }

  if (events.length > 50) {
    return res.status(400).json({ error: 'Maximum 50 events per request' });
  }

  // Validate all events
  for (const event of events) {
    if (!event.sessionId || !event.eventType) {
      return res.status(400).json({ error: 'Each event requires sessionId and eventType' });
    }
  }

  const sql = neon(databaseUrl);

  try {
    for (const event of events) {
      await sql`
        INSERT INTO analytics_events (session_id, event_type, event_data, page, quote_id, model, is_staging, demo_mode, chat_session_id)
        VALUES (
          ${event.sessionId}::uuid,
          ${event.eventType},
          ${JSON.stringify(event.eventData ?? {})}::jsonb,
          ${event.page ?? null},
          ${event.quoteId ?? null},
          ${event.model ?? null},
          ${event.isStaging ?? false},
          ${event.demoMode ?? null},
          ${event.chatSessionId ? event.chatSessionId : null}::uuid
        )
      `;
    }

    return res.status(200).json({ success: true, count: events.length });
  } catch (err) {
    console.error('Track error:', err);
    return res.status(500).json({ error: 'Failed to record event' });
  }
}
