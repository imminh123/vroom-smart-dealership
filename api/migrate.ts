import type { VercelRequest, VercelResponse } from '@vercel/node';
import { neon } from '@neondatabase/serverless';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return res.status(500).json({ error: 'DATABASE_URL not configured' });
  }

  const sql = neon(databaseUrl);

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS analytics_events (
        id          BIGSERIAL PRIMARY KEY,
        session_id  UUID NOT NULL,
        event_type  TEXT NOT NULL,
        event_data  JSONB DEFAULT '{}',
        page        TEXT,
        quote_id    TEXT,
        model       TEXT,
        is_staging  BOOLEAN NOT NULL DEFAULT false,
        demo_mode   TEXT,
        chat_session_id UUID,
        created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;

    await sql`CREATE INDEX IF NOT EXISTS idx_events_session ON analytics_events (session_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_events_type ON analytics_events (event_type)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_events_created ON analytics_events (created_at)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_events_chat_session ON analytics_events (chat_session_id)`;

    return res.status(200).json({ success: true, message: 'Migration complete' });
  } catch (err) {
    console.error('Migration error:', err);
    return res.status(500).json({ error: 'Migration failed', details: String(err) });
  }
}
