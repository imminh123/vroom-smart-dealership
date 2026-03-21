import { Quote } from '@/types/quote';

interface ChatApiResponse {
  reply?: string;
  error?: string;
}

function getLocationPreference(
  hasSharedLocation: boolean,
  selectedLocation: string,
  customLocation: string,
): string | null {
  if (!hasSharedLocation) {
    return null;
  }

  if (selectedLocation === 'custom') {
    return customLocation.trim() || null;
  }

  return selectedLocation;
}

export async function requestAdvisorReply(params: {
  message: string;
  quote: Quote | null;
  hasSharedLocation: boolean;
  selectedLocation: string;
  customLocation: string;
}): Promise<string> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: params.message,
      quote: params.quote,
      locationPreference: getLocationPreference(
        params.hasSharedLocation,
        params.selectedLocation,
        params.customLocation,
      ),
    }),
  });

  const payload = (await response.json()) as ChatApiResponse;

  if (!response.ok) {
    throw new Error(payload.error || 'Unable to reach the Tasco Auto guide.');
  }

  if (!payload.reply) {
    throw new Error('Tasco Auto guide returned an empty response.');
  }

  return payload.reply;
}
