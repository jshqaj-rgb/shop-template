const STORAGE_KEY = 'shop_attribution';

export interface Attribution {
  fbclid?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  landedAt: string;
}

export function captureAttribution(): Attribution | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const fbclid = params.get('fbclid') || undefined;
  const utmSource = params.get('utm_source') || undefined;
  const utmMedium = params.get('utm_medium') || undefined;
  const utmCampaign = params.get('utm_campaign') || undefined;
  if (!fbclid && !utmSource && !utmMedium && !utmCampaign) return getAttribution();
  const value: Attribution = { fbclid, utmSource, utmMedium, utmCampaign, landedAt: new Date().toISOString() };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* 隐私模式下忽略 */
  }
  return value;
}

export function getAttribution(): Attribution | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}
