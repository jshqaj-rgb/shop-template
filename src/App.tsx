import { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { captureAttribution } from './lib/attribution';
import { initPixel } from './lib/pixel';
import { CartPage } from './pages/CartPage';
import { Catalog } from './pages/Catalog';
import { CheckoutPage } from './pages/CheckoutPage';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { ProductPage } from './pages/ProductPage';
import { SuccessPage } from './pages/SuccessPage';

const storeName = import.meta.env.VITE_STORE_NAME || 'Shop';

export function App() {
  useEffect(() => {
    document.title = storeName;
    captureAttribution();
    initPixel();
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Catalog />} />
        <Route path="products/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="success" element={<SuccessPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
