import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, MessageCircle, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/currency';
import { buildGeneralWhatsAppUrl } from '../../utils/whatsapp';

export function FloatingWidgets() {
  const { settings } = useStore();
  const { totalItems, subtotal } = useCart();
  const location = useLocation();

  const isCartPage = location.pathname === '/carrinho';
  const whatsappUrl = buildGeneralWhatsAppUrl(settings);

  return (
    <>
      {/* Botão flutuante WhatsApp (discreto) */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        title="Atendimento via WhatsApp"
        aria-label="Atendimento via WhatsApp"
        className={`fixed right-4 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-105 hover:bg-emerald-700 ${
          totalItems > 0 && !isCartPage ? 'bottom-20 md:bottom-5' : 'bottom-5'
        }`}
      >
        <MessageCircle className="h-6 w-6" />
      </a>

      {/* Barra fixa inferior mobile quando houver itens no carrinho */}
      {totalItems > 0 && !isCartPage && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-zinc-200 bg-white/95 px-4 py-2.5 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 md:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {totalItems} {totalItems === 1 ? 'item' : 'itens'} no carrinho
                </p>
                <p className="font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
                  {formatCurrency(subtotal, settings.currency)}
                </p>
              </div>
            </div>

            <Link
              to="/carrinho"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-brand-fg shadow-sm hover:bg-brand-hover"
            >
              Finalizar
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
