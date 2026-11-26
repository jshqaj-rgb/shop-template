import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { getShop } from '../lib/shop';
import type { ProductListQuery, ShopProduct } from '../types/shop';

const PAGE_SIZE = 20;

export function Catalog() {
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState<ShopProduct[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const page = Math.max(1, Number(params.get('page') || 1));
  const sort = (params.get('sort') || 'newest') as NonNullable<ProductListQuery['sort']>;
  const search = params.get('q') || '';
  const category = params.get('category') || '';

  const categories = useMemo(
    () => Array.from(new Set(items.map((item) => item.category).filter(Boolean))),
    [items]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getShop()
      .then((shop) =>
        shop.products.list({ page, limit: PAGE_SIZE, sort, search: search || undefined, category: category || undefined })
      )
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setTotal(result.total);
        setTotalPages(result.totalPages);
      })
      .catch((e: Error) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page, sort, search, category]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-semibold">全部商品</h1>
        <span className="text-xs text-slate-400">共 {total} 件</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <input
            defaultValue={search}
            placeholder="搜索名称"
            className="w-40 rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-slate-400"
            onKeyDown={(e) => {
              if (e.key === 'Enter') update('q', (e.target as HTMLInputElement).value.trim());
            }}
          />
          <select
            value={category}
            onChange={(e) => update('category', e.target.value)}
            className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
          >
            <option value="">全部分类</option>
            {categories.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => update('sort', e.target.value)}
            className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
          >
            <option value="newest">最新</option>
            <option value="price_asc">价格从低到高</option>
            <option value="price_desc">价格从高到低</option>
            <option value="name">名称</option>
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}
      {loading && !items.length && <p className="text-sm text-slate-400">加载中…</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {!loading && !items.length && !error && <p className="text-sm text-slate-400">没有找到商品。</p>}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2 text-sm">
          <button
            disabled={page <= 1}
            onClick={() => update('page', String(page - 1))}
            className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40"
          >
            上一页
          </button>
          <span className="text-xs text-slate-500">
            {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => update('page', String(page + 1))}
            className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
