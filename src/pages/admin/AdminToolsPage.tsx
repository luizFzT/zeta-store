import { useEffect, useState, type FormEvent } from 'react';
import { BookOpen, Download, FileDown, QrCode, Receipt } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import {
  generateCatalogPDF,
  generateCustomReceiptPDF,
} from '../../services/pdfService';
import { downloadQrPng, generateQrDataUrl } from '../../services/qrService';
import type { Category, PaymentMethod, Product } from '../../types/store';

export function AdminToolsPage() {
  const { adapter, settings } = useStore();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Recibo avulso
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedProdId, setSelectedProdId] = useState('');
  const [customItemName, setCustomItemName] = useState('');
  const [variantLabel, setVariantLabel] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [notes, setNotes] = useState('');

  // Catálogo PDF
  const [catalogCategoryId, setCatalogCategoryId] = useState('');
  const [includeOutOfStock, setIncludeOutOfStock] = useState(false);

  // QR Code
  const [qrTargetSlug, setQrTargetSlug] = useState('');
  const [qrPreview, setQrPreview] = useState('');

  useEffect(() => {
    Promise.all([adapter.getProducts(true), adapter.getCategories(true)]).then(
      ([p, c]) => {
        setProducts(p);
        setCategories(c);
      }
    );
  }, [adapter]);

  const targetUrl =
    typeof window !== 'undefined'
      ? qrTargetSlug
        ? `${window.location.origin}/produto/${qrTargetSlug}`
        : window.location.origin
      : '/';

  useEffect(() => {
    generateQrDataUrl(targetUrl, 280)
      .then(setQrPreview)
      .catch(() => setQrPreview(''));
  }, [targetUrl]);

  const handleSelectProduct = (id: string) => {
    setSelectedProdId(id);
    const prod = products.find((p) => p.id === id);
    if (prod) {
      setCustomItemName(prod.name);
      setUnitPrice(String(prod.price));
    }
  };

  const handleGenerateReceipt = (e: FormEvent) => {
    e.preventDefault();
    if (!customItemName.trim()) {
      showToast('Informe o nome do produto ou serviço.', 'error');
      return;
    }
    generateCustomReceiptPDF(
      {
        customerName: customerName.trim() || 'Cliente',
        customerPhone: customerPhone.trim(),
        itemName: customItemName.trim(),
        variantLabel: variantLabel.trim() || undefined,
        quantity: Math.max(1, Number(quantity) || 1),
        unitPrice: Math.max(0, Number(unitPrice) || 0),
        paymentMethod,
        notes: notes.trim() || undefined,
      },
      settings
    );
    showToast('Recibo PDF gerado!', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">
          Ferramentas: PDF & QR Code
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Gere recibos avulsos, exporte seu catálogo em PDF para WhatsApp e baixe QR Codes para balcão e embalagens.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recibo Avulso */}
        <form
          onSubmit={handleGenerateReceipt}
          className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h2 className="flex items-center gap-2 font-display text-base font-bold">
            <Receipt className="h-4 w-4 text-brand" />
            Gerar Recibo Avulso em PDF
          </h2>

          <div className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-500">
                  Nome do cliente
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nome completo"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500">
                  Telefone (opcional)
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500">
                Preencher a partir do catálogo (opcional)
              </label>
              <select
                value={selectedProdId}
                onChange={(e) => handleSelectProduct(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="">Digitar manualmente...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-zinc-500">
                  Item / Serviço *
                </label>
                <input
                  type="text"
                  required
                  value={customItemName}
                  onChange={(e) => setCustomItemName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500">
                  Variante / Detalhe
                </label>
                <input
                  type="text"
                  value={variantLabel}
                  onChange={(e) => setVariantLabel(e.target.value)}
                  placeholder="Ex: Cor Azul, M"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-500">Qtd</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500">
                  Valor unitário *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-500">
                  Pagamento
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <option value="pix">PIX</option>
                  <option value="credit">Crédito</option>
                  <option value="debit">Débito</option>
                  <option value="cash">Dinheiro</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500">
                Observações
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-brand-fg hover:bg-brand-hover"
            >
              <FileDown className="h-4 w-4" />
              Baixar Recibo PDF
            </button>
          </div>
        </form>

        {/* Catálogo PDF + QR Code */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="flex items-center gap-2 font-display text-base font-bold">
              <BookOpen className="h-4 w-4 text-brand" />
              Exportar Catálogo em PDF
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Ideal para enviar lista completa ou de uma categoria específica pelo WhatsApp.
            </p>

            <div className="mt-4 space-y-3">
              <select
                value={catalogCategoryId}
                onChange={(e) => setCatalogCategoryId(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              >
                <option value="">Todas as categorias ativas</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={includeOutOfStock}
                  onChange={(e) => setIncludeOutOfStock(e.target.checked)}
                  className="accent-brand"
                />
                Incluir produtos esgotados
              </label>

              <button
                type="button"
                onClick={() => {
                  generateCatalogPDF(products, categories, settings, {
                    categoryId: catalogCategoryId || null,
                    includeOutOfStock,
                  });
                  showToast('Catálogo PDF gerado!', 'success');
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
              >
                <FileDown className="h-4 w-4" />
                Gerar Catálogo PDF
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="flex items-center gap-2 font-display text-base font-bold">
              <QrCode className="h-4 w-4 text-brand" />
              QR Code da Loja & Produtos
            </h2>

            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
              <div className="rounded-2xl border border-zinc-200 bg-white p-2.5">
                {qrPreview && (
                  <img src={qrPreview} alt="QR Code" className="h-32 w-32" />
                )}
              </div>

              <div className="flex-1 space-y-3 w-full">
                <select
                  value={qrTargetSlug}
                  onChange={(e) => setQrTargetSlug(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                >
                  <option value="">Página inicial da loja</option>
                  {products
                    .filter((p) => p.active)
                    .map((p) => (
                      <option key={p.id} value={p.slug}>
                        Produto: {p.name}
                      </option>
                    ))}
                </select>

                <button
                  type="button"
                  onClick={() =>
                    void downloadQrPng(
                      targetUrl,
                      qrTargetSlug ? `qr-${qrTargetSlug}.png` : 'qr-loja.png'
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-fg hover:bg-brand-hover"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar QR Code (PNG)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
