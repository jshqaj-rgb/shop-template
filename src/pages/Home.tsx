import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { getShop } from '../lib/shop';
import type { ShopProduct } from '../types/shop';

export function Home() {
  const [items, setItems] = useState<ShopProduct[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    getShop()
      .then((shop) => shop.products.list({ limit: 8, sort: 'newest' }))
      .then((result) => setItems(result.items))
      .catch((e: Error) => setError(e.message));
  }, []);

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-slate-900 px-6 py-12 text-white">
        <p className="text-xs uppercase tracking-widest text-white/50">New arrivals</p>
        <h1 className="mt-3 max-w-xl text-3xl font-bold leading-tight">精选新品，直接下单</h1>
        <p className="mt-3 max-w-md text-sm text-white/70">商品与库存实时同步，下单后客服会尽快联系你确认。</p>
        <Link
          to="/products"
          className="mt-6 inline-flex rounded-full bg-white px-5 py-2 text-sm font-medium text-slate-900 hover:bg-white/90"
        >
          浏览全部商品
        </Link>
      </section>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">最新上架</h2>
          <Link to="/products" className="text-xs text-slate-500 hover:text-slate-900">
            查看全部
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {!error && !items.length && <p className="text-sm text-slate-400">加载中…</p>}
      </section>
    </div>
  );
}
