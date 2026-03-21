import { Quote } from '@/types/quote';

function getProductName(quote: Quote | null): string {
  return quote?.pricingSnapshot?.product?.name?.en || 'your selected Tasco Auto model';
}

export function getAdvisorReply(message: string, quote: Quote | null): string {
  const lower = message.toLowerCase();
  const productName = getProductName(quote);

  const match = message.match(/option "([^"]+)"/i) || message.match(/equipment item "([^"]+)"/i);
  if (match) {
    return `${match[1]} works well on ${productName} if you want a more intentional, premium spec. I’d think about how often you’ll actually use it: if it improves comfort, confidence, or daily convenience, it’s usually worth keeping.`;
  }

  if (lower.includes('range') || lower.includes('battery') || lower.includes('charging')) {
    return `${productName} is positioned as an easy long-distance EV. If range is your priority, I’d keep the more aerodynamic wheel design and add the climate pack only if you regularly drive in colder weather.`;
  }

  if (lower.includes('color') || lower.includes('paint') || lower.includes('interior')) {
    return `For a clean luxury look, pair a darker exterior with a warmer cabin, or go bright outside with a darker technical interior. If you want the most timeless resale-friendly combination, graphite or silver with a charcoal cabin is the safest choice.`;
  }

  if (lower.includes('family') || lower.includes('kids') || lower.includes('daily')) {
    return `For daily use, I’d prioritize comfort and convenience over headline options: easier-to-clean interior materials, the driver assistance package, and the quieter wheel setup tend to make the biggest difference week to week.`;
  }

  if (lower.includes('performance') || lower.includes('sport') || lower.includes('track')) {
    return `If you want the sharpest drive, focus on the performance-oriented wheel and chassis options first. They change the character of the car more than cosmetic upgrades do.`;
  }

  if (lower.includes('winter') || lower.includes('cold')) {
    return `If you drive in real winter conditions, the heat pump and winter-oriented wheel package are the most practical additions. They help efficiency, traction, and day-to-day confidence.`;
  }

  return `${productName} is configured as a premium EV with room to tune it toward comfort, style, or performance. If you tell me whether you care most about range, family use, or driving feel, I can narrow the configuration down quickly.`;
}
