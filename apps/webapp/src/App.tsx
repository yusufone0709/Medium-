import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import { Toaster } from './components/Toast';
import Cart from './pages/Cart';
import Catalog from './pages/Catalog';
import Checkout from './pages/Checkout';
import Favorites from './pages/Favorites';
import Home from './pages/Home';
import OrderPage from './pages/Order';
import ProductPage from './pages/Product';
import ProductList from './pages/ProductList';
import Profile from './pages/Profile';

/** Pastki menyu ko'rinmaydigan sahifalar */
const NO_NAV = [/^\/product\//, /^\/checkout/, /^\/order\//];

function Layout() {
  const { pathname } = useLocation();
  const showNav = !NO_NAV.some((r) => r.test(pathname));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div
      className="mx-auto flex min-h-dvh max-w-[520px] flex-col bg-white"
      style={{ ['--nav-h' as string]: showNav ? 'calc(58px + max(env(safe-area-inset-bottom), 12px))' : '0px', paddingBottom: 'var(--nav-h)' }}
    >
      <main className="flex flex-1 flex-col">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/catalog/:categoryId" element={<ProductList mode="category" />} />
          <Route path="/search" element={<ProductList mode="search" />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/:id" element={<OrderPage />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {showNav && <BottomNav />}
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
