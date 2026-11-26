import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getShop } from '../lib/shop';
import { formatMoney } from '../lib/money';
import { useCart } from '../store/cart';
import type { ShopProduct } from '../types/shop';

export function ProductPage() {
  const { slug = '' } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const [product, setProduct] = useState<ShopProduct | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState('');

  useEffect(() => {
    getShop()
      .then((shop) => shop.products.get(slug))
      .then(setProduct)
      .catch((e: Error) => setError(e.message));
  }, [slug]);

  if (error) return <p className="text-sm text-rose-600">{error}</p>;
  if (!product) return <p className="text-sm text-slate-400">加载中…</p>;

  const specs = Object.entries(product.specs || {});

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="overflow-hidden rounded-2xl bg-slate-100">
        {product.coverImage ? (
          <img src={product.coverImage} alt={product.name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex aspect-square items-center justify-center text-sm text-slate-400">暂无图片</div>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-xs text-slate-500">{product.category}</p>
          <h1 className="mt-1 text-2xl font-bold">{product.name}</h1>
          <p className="mt-2 text-xl font-semibold">{formatMoney(product.price)}</p>
        </div>

        {specs.length > 0 && (
          <dl className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 p-3 text-xs">
            {specs.map(([key, value]) => (
              <div key={key}>
                <dt className="text-slate-400">{key}</dt>
                <dd className="text-slate-700">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {product.description && (
          <p className="whitespace-pre-line text-sm leading-6 text-slate-600">{product.description}</p>
        )}

        <div className="flex items-center gap-3">
          <input
            type="number"
            min={1}
            max={99}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))}
            className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <button
            disabled={!product.available}
            onClick={() => add(product, quantity)}
            className="flex-1 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-40"
          >
            {product.available ? '加入购物车' : '已售罄'}
          </button>
        </div>

        <button
          onClick={() => {
            add(product, quantity);
            navigate('/checkout');
          }}
          disabled={!product.available}
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium disabled:opacity-40"
        >
          立即购买
        </button>
      </div>
    </div>
  );
}
