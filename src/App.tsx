import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './components/admin/AdminLayout';
import { StoreLayout } from './components/store/StoreLayout';
import { EmptyState } from './components/ui/EmptyState';
import { CartProvider } from './context/CartContext';
import { StoreProvider } from './context/StoreContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { WishlistProvider } from './context/WishlistContext';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminCouponsPage } from './pages/admin/AdminCouponsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminToolsPage } from './pages/admin/AdminToolsPage';
import { CheckoutPage } from './pages/store/CheckoutPage';
import { HomePage } from './pages/store/HomePage';
import { OrderTrackingPage } from './pages/store/OrderTrackingPage';
import { ProductDetailPage } from './pages/store/ProductDetailPage';
import { WishlistPage } from './pages/store/WishlistPage';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <EmptyState
        title="Página não encontrada"
        description="O endereço acessado não existe ou foi movido."
        action={
          <Link
            to="/"
            className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            Voltar ao catálogo
          </Link>
        }
      />
    </div>
  );
}

export function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <ThemeProvider>
          <WishlistProvider>
            <CartProvider>
              <BrowserRouter>
                <Routes>
                  {/* Vitrine Pública */}
                  <Route element={<StoreLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/produto/:slug" element={<ProductDetailPage />} />
                    <Route path="/favoritos" element={<WishlistPage />} />
                    <Route path="/carrinho" element={<CheckoutPage />} />
                    <Route path="/pedido" element={<OrderTrackingPage />} />
                    <Route path="/pedido/:orderCode" element={<OrderTrackingPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>

                  {/* Autenticação & Painel Admin */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="produtos" element={<AdminProductsPage />} />
                    <Route path="categorias" element={<AdminCategoriesPage />} />
                    <Route path="pedidos" element={<AdminOrdersPage />} />
                    <Route path="cupons" element={<AdminCouponsPage />} />
                    <Route path="ferramentas" element={<AdminToolsPage />} />
                    <Route path="configuracoes" element={<AdminSettingsPage />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </CartProvider>
          </WishlistProvider>
        </ThemeProvider>
      </StoreProvider>
    </ToastProvider>
  );
}

export default App;
