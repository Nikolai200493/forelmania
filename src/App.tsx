import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ToastContainer from './components/ui/Toast';
import HomePage from './pages/HomePage';
import ScrollToTop from './components/ScrollToTop';

const DeliveryPage = lazy(() => import('./pages/DeliveryPage'));
const ArticlesPage = lazy(() => import('./pages/ArticlesPage'));
const ArticlePage = lazy(() => import('./pages/ArticlePage'));
const OrderSuccessPage = lazy(() => import('./pages/OrderSuccessPage'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CatalogPage = lazy(() => import('./pages/CatalogPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const ContactsPage = lazy(() => import('./pages/ContactsPage'));

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <CartProvider>
          <ScrollToTop />
          <ToastContainer />
          <Header />
          <main className="min-h-[calc(100vh-72px-300px)]">
            <Suspense fallback={<p role="status" className="p-10 text-center">Загрузка…</p>}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/catalog/:categorySlug" element={<CatalogPage />} />
                <Route path="/catalog/:categorySlug/:subcategorySlug" element={<CatalogPage />} />
                <Route path="/product/:slug" element={<ProductPage />} />
                <Route path="/delivery" element={<DeliveryPage />} />
                <Route path="/contacts" element={<ContactsPage />} />
                <Route path="/articles" element={<ArticlesPage />} />
                <Route path="/articles/:slug" element={<ArticlePage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-success" element={<OrderSuccessPage />} />
                <Route path="*" element={
                  <div className="text-center py-20">
                    <h1 className="mb-4">Страница не найдена</h1>
                    <Link className="text-secondary underline" to="/catalog">Вернуться в каталог</Link>
                  </div>
                } />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </CartProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
