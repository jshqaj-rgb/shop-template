import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="space-y-3 py-20 text-center">
      <p className="text-4xl">404</p>
      <p className="text-sm text-slate-500">页面不存在。</p>
      <Link to="/" className="text-sm font-medium underline">
        回到首页
      </Link>
    </div>
  );
}
