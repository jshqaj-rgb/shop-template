import { Link, Outlet } from 'react-router-dom';
import { useCart } from '../store/cart';

const storeName = import.meta.env.VITE_STORE_NAME || 'Shop';

export function Layout() {
  const { count } = useCart();

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link to="/" className="text-sm font-semibold tracking-wide">
            {storeName}
          </Link>
          <nav className="flex items-center gap-4 text-sm text-slate-600">
            <Link to="/products" className="hover:text-slate-900">
              全部商品
            </Link>
            <Link to="/cart" className="relative hover:text-slate-900">
              购物车
              {count > 0 && (
                <span className="absolute -right-4 -top-2 rounded-full bg-slate-900 px-1.5 text-[10px] text-white">
                  {count}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-400">
        {storeName} · Powered by EmDash Shop SDK
      </footer>
    </div>
  );
}
