type Fbq = (...args: unknown[]) => void;

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const pixelId = import.meta.env.VITE_META_PIXEL_ID || '';

export function initPixel(): void {
  if (!pixelId || window.fbq) return;
  const fbq: Fbq = function (...args: unknown[]) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (fbq as any).queue.push(args);
  } as unknown as Fbq;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (fbq as any).queue = [];
  (fbq as any).loaded = true;
  (fbq as any).version = '2.0';
  window.fbq = fbq;
  window._fbq = fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
}

export function track(event: string, params?: Record<string, unknown>, eventId?: string): void {
  if (!window.fbq) return;
  if (eventId) window.fbq('track', event, params, { eventID: eventId });
  else window.fbq('track', event, params);
}
