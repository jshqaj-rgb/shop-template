import { Link } from 'react-router-dom';
import { formatMoney } from '../lib/money';
import type { ShopProduct } from '../types/shop';

export function ProductCard({ product }: { product: ShopProduct }) {
  return (
    <Link
      to={`/products/${product.slug}`}
      className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-slate-300"
    >
      <div className="aspect-square bg-slate-100 overflow-hidden">
        {product.coverImage ? (
          <img
            src={product.coverImage}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">暂无图片</div>
        )}
      </div>
      <div className="space-y-1 p-4">
        <div className="line-clamp-2 text-sm font-medium text-slate-900">{product.name}</div>
        <div className="text-xs text-slate-500">{product.category || product.sku}</div>
        <div className="pt-1 text-base font-semibold">{formatMoney(product.price)}</div>
        {!product.available && <div className="text-xs text-rose-600">已售罄</div>}
      </div>
    </Link>
  );
}
