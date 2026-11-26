import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAttribution } from '../lib/attribution';
import { formatMoney } from '../lib/money';
import { getShop } from '../lib/shop';
import { track } from '../lib/pixel';
import { useCart } from '../store/cart';

export function CheckoutPage() {
  const { lines, total, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', remark: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!lines.length) return;
    setSubmitting(true);
    setError('');
    track('InitiateCheckout', { value: total, currency: 'CNY', num_items: lines.length });
    try {
      const shop = await getShop();
      const attribution = getAttribution();
      const order = await shop.orders.create({
        lines: lines.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
        customer: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          // 归因参数先写进备注，等网关支持独立 attribution 字段再迁移
          remark: [form.remark.trim(), attribution?.fbclid ? `fbclid=${attribution.fbclid}` : '']
            .filter(Boolean)
            .join(' | '),
        },
        idempotencyKey: crypto.randomUUID(),
      });
      track('Purchase', { value: order.totalAmount, currency: 'CNY' }, order.orderNo);
      clear();
      navigate(`/success?orderNo=${encodeURIComponent(order.orderNo)}`);
    } catch (e) {
      setError((e as Error).message || '下单失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  if (!lines.length) {
    return <p className="py-16 text-center text-sm text-slate-500">购物车是空的，无法结算。</p>;
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-4">
      <h1 className="text-lg font-semibold">填写收货信息</h1>

      <label className="block space-y-1 text-sm">
        <span className="text-slate-600">姓名</span>
        <input value={form.name} onChange={set('name')} required maxLength={50}
          className="w-full rounded-lg border border-slate-200 px-3 py-2" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="text-slate-600">手机号</span>
        <input value={form.phone} onChange={set('phone')} required inputMode="tel" maxLength={20}
          className="w-full rounded-lg border border-slate-200 px-3 py-2" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="text-slate-600">邮箱（接收订单确认）</span>
        <input value={form.email} onChange={set('email')} required type="email" maxLength={120}
          className="w-full rounded-lg border border-slate-200 px-3 py-2" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="text-slate-600">地址</span>
        <textarea value={form.address} onChange={set('address')} rows={3} maxLength={200}
          className="w-full rounded-lg border border-slate-200 px-3 py-2" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="text-slate-600">备注</span>
        <textarea value={form.remark} onChange={set('remark')} rows={2} maxLength={200}
          className="w-full rounded-lg border border-slate-200 px-3 py-2" />
      </label>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-sm">
        <span className="text-slate-500">应付</span>
        <span className="text-lg font-semibold">{formatMoney(total)}</span>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <button type="submit" disabled={submitting}
        className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white disabled:opacity-50">
        {submitting ? '提交中…' : '提交订单'}
      </button>
      <p className="text-center text-xs text-slate-400">提交后客服会联系你确认与付款。</p>
    </form>
  );
}
