import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatMoney } from '../lib/money';
import { getShop } from '../lib/shop';
import type { OrderStatus, PaymentMethod } from '../types/shop';

export function SuccessPage() {
  const [params] = useSearchParams();
  const orderNo = params.get('orderNo') || '';
  const [order, setOrder] = useState<OrderStatus | null>(null);
  const [providers, setProviders] = useState<PaymentMethod[]>([]);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!orderNo) return;
    let alive = true;
    getShop()
      .then(async (shop) => {
        const [status, methods] = await Promise.all([
          shop.orders.get(orderNo),
          shop.payments.methods().catch(() => ({ providers: [] as PaymentMethod[] })),
        ]);
        if (!alive) return;
        setOrder(status);
        setProviders(methods.providers || []);
      })
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [orderNo]);

  useEffect(() => {
    if (!order || order.paymentStatus === 'paid' || !orderNo) return;
    const timer = setInterval(() => {
      getShop()
        .then((shop) => shop.orders.get(orderNo))
        .then((status) => setOrder(status))
        .catch(() => undefined);
    }, 3000);
    return () => clearInterval(timer);
  }, [order?.paymentStatus, orderNo]);

  const pay = async (provider: string) => {
    if (!orderNo) return;
    setPaying(true);
    setError('');
    try {
      const shop = await getShop();
      const session = await shop.payments.pay(orderNo, provider);
      window.location.href = session.checkoutUrl;
    } catch (e) {
      setError((e as Error).message || '创建支付失败');
      setPaying(false);
    }
  };

  const paid = order?.paymentStatus === 'paid';

  return (
    <div className="mx-auto max-w-md space-y-4 py-16 text-center">
      <div className="text-4xl">{paid ? '✅' : '🧾'}</div>
      <h1 className="text-lg font-semibold">{paid ? '支付成功' : '下单成功'}</h1>
      <p className="text-sm text-slate-500">
        订单号 <span className="font-mono text-slate-900">{orderNo}</span>
      </p>

      {order && (
        <div className="rounded-xl border border-slate-200 p-4 text-left text-sm">
          <div className="flex items-center justify-between">
            <span className="text-slate-500">金额</span>
            <span className="font-semibold">{formatMoney(order.totalAmount)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-slate-500">状态</span>
            <span className={paid ? 'text-emerald-600' : 'text-amber-600'}>
              {paid ? '已支付' : '待支付'}
            </span>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-rose-600">{error}</p>}

      {!paid && providers.length > 0 && (
        <div className="space-y-2">
          {providers.map((method) => (
            <button
              key={method.provider}
              disabled={paying}
              onClick={() => pay(method.provider)}
              className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
            >
              {paying ? '正在跳转…' : `使用 ${method.label} 支付`}
            </button>
          ))}
        </div>
      )}

      {!paid && providers.length === 0 && (
        <p className="text-sm text-slate-500">该商户暂未开放在线支付，客服会联系你确认付款方式。</p>
      )}

      {paid && <p className="text-sm text-slate-500">收据已发送到你的邮箱。</p>}

      <Link to="/products" className="inline-block text-sm font-medium text-slate-900 underline">
        继续逛逛
      </Link>
    </div>
  );
}
