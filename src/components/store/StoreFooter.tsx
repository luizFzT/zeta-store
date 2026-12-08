import { Link } from 'react-router-dom';
import {
  CreditCard,
  Mail,
  MapPin,
  MessageCircle,
  PackageSearch,
  Settings2,
  Zap,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { buildGeneralWhatsAppUrl } from '../../utils/whatsapp';

export function StoreFooter() {
  const { settings } = useStore();
  const whatsappUrl = buildGeneralWhatsAppUrl(settings);

  const paymentMethods = [
    settings.paymentConfig.pixEnabled && {
      label: 'PIX',
      detail:
        settings.paymentConfig.pixDiscountPercent > 0
          ? `${settings.paymentConfig.pixDiscountPercent}% OFF`
          : 'À vista',
      Icon: Zap,
    },
    settings.paymentConfig.creditEnabled && {
      label: 'Crédito',
      detail: `Até ${settings.paymentConfig.maxInstallments}x`,
      Icon: CreditCard,
    },
    settings.paymentConfig.debitEnabled && {
      label: 'Débito',
      detail: 'À vista',
      Icon: CreditCard,
    },
    settings.paymentConfig.cashEnabled && {
      label: 'Dinheiro',
      detail: 'Na entrega/retirada',
      Icon: CreditCard,
    },
  ].filter(Boolean) as { label: string; detail: string; Icon: typeof CreditCard }[];

  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {/* Identidade */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.storeName}
                className="h-8 w-8 rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand font-display text-sm font-bold text-brand-fg">
                {settings.storeName.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              {settings.storeName}
            </span>
          </div>
          {settings.description && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {settings.description}
            </p>
          )}
          {settings.cityState && (
            <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              {settings.cityState}
            </p>
          )}
          {settings.documentId && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Documento: {settings.documentId}
            </p>
          )}
        </div>

        {/* Formas de Pagamento */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Pagamentos aceitos
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {paymentMethods.map((pm) => (
              <div
                key={pm.label}
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900"
              >
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                  {pm.label}
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {pm.detail}
                </p>
              </div>
            ))}
          </div>
          {settings.paymentConfig.installmentNote && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {settings.paymentConfig.installmentNote}
            </p>
          )}
        </div>

        {/* Navegação & Links */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Links úteis
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link
                to="/"
                className="text-zinc-600 transition hover:text-brand dark:text-zinc-400"
              >
                Catálogo de produtos
              </Link>
            </li>
            <li>
              <Link
                to="/pedido"
                className="inline-flex items-center gap-1.5 text-zinc-600 transition hover:text-brand dark:text-zinc-400"
              >
                <PackageSearch className="h-3.5 w-3.5" />
                Acompanhar pedido
              </Link>
            </li>
            <li>
              <Link
                to="/favoritos"
                className="text-zinc-600 transition hover:text-brand dark:text-zinc-400"
              >
                Meus favoritos
              </Link>
            </li>
            <li>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-zinc-600 transition hover:text-brand dark:text-zinc-400"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Painel do lojista
              </Link>
            </li>
          </ul>
        </div>

        {/* Atendimento */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Atendimento
          </h3>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Falar no WhatsApp
          </a>
          {settings.instagram && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Instagram: <span className="font-medium text-zinc-700 dark:text-zinc-300">{settings.instagram}</span>
            </p>
          )}
          {settings.email && (
            <p className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <Mail className="h-3.5 w-3.5" />
              {settings.email}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-zinc-200 px-4 py-4 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
        © {new Date().getFullYear()} {settings.storeName} • Construído com{' '}
        <span className="font-semibold text-zinc-700 dark:text-zinc-300">Zeta Store</span>{' '}
        (Open Source)
      </div>
    </footer>
  );
}
