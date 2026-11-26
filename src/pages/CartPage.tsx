import { Link, useNavigate } from 'react-router-dom';
import { formatMoney } from '../lib/money';
import { useCart } from '../store/cart';

export function CartPage() {
  const { lines, total, setQuantity, remove } = useCart();
  const navigate = useNavigate();

  if (!lines.length) {
    return (
      <div className="space-y-3 py-16 text-center">
        <p className="text-sm text-slate-500">购物车还是空的。</p>
        <Link to="/products" className="text-sm font-medium text-slate-900 underline">
          去逛逛
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-lg font-semibold">购物车</h1>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {lines.map(({ product, quantity }) => (
          <li key={product.id} className="flex gap-3 p-3">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
              {product.coverImage && (
                <img src={product.coverImage} alt={product.name} className="h-full w-full object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{product.name}</p>
              <p className="text-xs text-slate-500">{formatMoney(product.price)}</p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={quantity}
                  onChange={(e) => setQuantity(product.id, Number(e.target.value) || 1)}
                  className="w-16 rounded border border-slate-200 px-2 py-1 text-xs"
                />
                <button onClick={() => remove(product.id)} className="text-xs text-slate-400 hover:text-rose-600">
                  移除
                </button>
              </div>
            </div>
            <p className="text-sm font-medium">{formatMoney(product.price * quantity)}</p>
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4">
        <span className="text-sm text-slate-500">合计</span>
        <span className="text-lg font-semibold">{formatMoney(total)}</span>
      </div>

      <button
        onClick={() => navigate('/checkout')}
        className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white"
      >
        去结算
      </button>
    </div>
  );
}
