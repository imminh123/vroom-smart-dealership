/**
 * Client-side analytics — fires events to /api/track
 */

const SESSION_KEY = 'vroom_drive_session_id';

function getSessionId(): string {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

/** Resolved lazily from URL params on first use */
let cachedContext: {
  quoteId: string | null;
  model: string | null;
  isStaging: boolean;
  demoMode: string | null;
} | null = null;

function getContext() {
  if (!cachedContext) {
    const params = new URLSearchParams(window.location.search);
    cachedContext = {
      quoteId:
        Array.from(params.entries()).find(
          ([k]) => k.toLowerCase() === 'quoteid',
        )?.[1] ?? null,
      model: params.get('model') ?? params.get('demoModel') ?? null,
      isStaging: params.has('staging'),
      demoMode: params.get('demo') ?? null,
    };
  }
  return cachedContext;
}

/** Call when URL/context changes (e.g. navigating to a new model) */
export function resetAnalyticsContext() {
  cachedContext = null;
}

// ── Batching ────────────────────────────────────────────────

interface QueuedEvent {
  sessionId: string;
  eventType: string;
  eventData?: Record<string, unknown>;
  page: string;
  quoteId: string | null;
  model: string | null;
  isStaging: boolean;
  demoMode: string | null;
  chatSessionId?: string;
}

const queue: QueuedEvent[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;

const FLUSH_INTERVAL_MS = 2000;
const MAX_QUEUE = 20;

function scheduleFlush() {
  if (flushTimer) return;
  flushTimer = setTimeout(flush, FLUSH_INTERVAL_MS);
}

function flush() {
  flushTimer = null;
  if (queue.length === 0) return;

  const batch = queue.splice(0, 50);

  // Fire-and-forget — analytics should never block UI
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(batch),
    keepalive: true, // survives page unload
  }).catch(() => {
    // silently drop on failure
  });
}

// Flush remaining events when the user leaves
if (typeof window !== 'undefined') {
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush();
  });
  window.addEventListener('pagehide', flush);
}

// ── Public API ──────────────────────────────────────────────

export function trackEvent(
  eventType: string,
  eventData?: Record<string, unknown>,
  chatSessionId?: string,
) {
  const ctx = getContext();

  queue.push({
    sessionId: getSessionId(),
    eventType,
    eventData,
    page: window.location.pathname,
    quoteId: ctx.quoteId,
    model: ctx.model,
    isStaging: ctx.isStaging,
    demoMode: ctx.demoMode,
    chatSessionId,
  });

  if (queue.length >= MAX_QUEUE) {
    flush();
  } else {
    scheduleFlush();
  }
}

/**
 * Track a page view. Call this on route changes.
 */
export function trackPageView(page?: string) {
  resetAnalyticsContext(); // re-read URL params
  trackEvent('page_view', { path: page ?? window.location.pathname });
}
