import type { ShopClient } from '../types/shop';

const gateway = (import.meta.env.VITE_GATEWAY_URL || '').replace(/\/+$/, '');
const siteKey = import.meta.env.VITE_SITE_KEY || '';

let loading: Promise<ShopClient> | null = null;

function injectSdk(): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = `${gateway}/sdk/v1/shop-sdk.js`;
    script.async = true;
    script.dataset.shopSdk = '1';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`加载 SDK 失败：${script.src}`));
    document.head.appendChild(script);
  });
}

export function getShop(): Promise<ShopClient> {
  if (loading) return loading;
  if (!gateway || !siteKey) {
    return Promise.reject(new Error('缺少 VITE_GATEWAY_URL 或 VITE_SITE_KEY，请复制 .env.example 为 .env'));
  }
  loading = injectSdk().then(() => {
    const factory = window.EmDashShop;
    if (!factory) throw new Error('SDK 已加载但没有暴露 EmDashShop');
    return factory.create({ siteKey, apiBase: gateway });
  });
  return loading;
}
