import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileDown,
  Plus,
  QrCode,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { ImportProductsModal } from '../../components/admin/ImportProductsModal';
import { ProductFormModal } from '../../components/admin/ProductFormModal';
import { Badge } from '../../components/ui/Badge';
import { QrCodeModal } from '../../components/ui/QrCodeModal';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { generateCatalogPDF } from '../../services/pdfService';
import type { Category, Product } from '../../types/store';
import { exportProductsToCsv } from '../../utils/csv';
import { formatCurrency } from '../../utils/currency';
import { generateId } from '../../utils/slug';

export function AdminProductsPage() {
  const { adapter, settings, refreshStore } = useStore();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [qrProduct, setQrProduct] = useState<Product | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        adapter.getProducts(true),
        adapter.getCategories(true),
      ]);
      setProducts(prods);
      setCategories(cats);
    } finally {
      setLoading(false);
    }
  }, [adapter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaved = async () => {
    await loadData();
    await refreshStore();
  };

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.categoryId !== categoryFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.brand}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, categoryFilter]);

  const handleDuplicate = async (prod: Product) => {
    await adapter.saveProduct({
      name: `${prod.name} (Cópia)`,
      slug: `${prod.slug}-${generateId('c').slice(-4)}`,
      sku: prod.sku ? `${prod.sku}-CP` : '',
      brand: prod.brand,
      categoryId: prod.categoryId,
      shortDescription: prod.shortDescription,
      description: prod.description,
      price: prod.price,
      compareAtPrice: prod.compareAtPrice,
      costPrice: prod.costPrice,
      priceOnRequest: prod.priceOnRequest,
      images: prod.images,
      variantGroups: prod.variantGroups,
      badges: prod.badges,
      stockStatus: prod.stockStatus,
      trackStock: prod.trackStock,
      stockQuantity: prod.stockQuantity,
      featured: false,
      active: false,
    });
    showToast('Produto duplicado como rascunho!', 'success');
    await handleSaved();
  };

  const handleToggleActive = async (prod: Product) => {
    await adapter.saveProduct({ ...prod, active: !prod.active });
    showToast(prod.active ? 'Produto ocultado da vitrine' : 'Produto publicado', 'info');
    await handleSaved();
  };

  const handleDelete = async (prod: Product) => {
    if (!window.confirm(`Excluir o produto "${prod.name}"?`)) return;
    await adapter.deleteProduct(prod.id);
    showToast('Produto excluído.', 'info');
    await handleSaved();
  };

  const handleExportCsv = () => {
    const csv = exportProductsToCsv(products, categories);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `produtos-${settings.storeName.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Produtos</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Cadastre, edite variantes, importe em massa ou exporte seu catálogo.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => generateCatalogPDF(products, categories, settings)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <FileDown className="h-3.5 w-3.5" />
            Catálogo PDF
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar CSV
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-fg hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" />
            Novo Produto
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, marca ou SKU..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <option value="">Todas categorias</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tabela */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-500">Carregando produtos...</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-500">
            Nenhum produto encontrado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
                <tr>
                  <th className="px-4 py-3">Produto</th>
                  <th className="px-4 py-3">Categoria</th>
                  <th className="px-4 py-3">Preço</th>
                  <th className="px-4 py-3">Estoque</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filtered.map((prod) => (
                  <tr key={prod.id} className="hover:bg-zinc-50/70 dark:hover:bg-zinc-800/30">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-950">
                          {prod.images[0] ? (
                            <img
                              src={prod.images[0]}
                              alt={prod.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs font-bold text-zinc-400">
                              {prod.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-zinc-900 dark:text-zinc-100">
                            {prod.name}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {[prod.sku && `SKU: ${prod.sku}`, prod.variantGroups.length > 0 && `${prod.variantGroups.length} var.`]
                              .filter(Boolean)
                              .join(' • ') || 'Sem variantes'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                      {(prod.categoryId && categoryMap.get(prod.categoryId)) || '—'}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {prod.priceOnRequest
                        ? 'Sob consulta'
                        : formatCurrency(prod.price, settings.currency)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {prod.stockStatus === 'out_of_stock' ? (
                        <Badge variant="danger">Esgotado</Badge>
                      ) : prod.stockStatus === 'low_stock' ? (
                        <Badge variant="warning">
                          Baixo{prod.trackStock && prod.stockQuantity !== null ? ` (${prod.stockQuantity})` : ''}
                        </Badge>
                      ) : prod.stockStatus === 'made_to_order' ? (
                        <Badge variant="brand">Encomenda</Badge>
                      ) : (
                        <Badge variant="success">
                          Disponível{prod.trackStock && prod.stockQuantity !== null ? ` (${prod.stockQuantity})` : ''}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => void handleToggleActive(prod)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          prod.active
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                            : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {prod.active ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        {prod.active ? 'Ativo' : 'Oculto'}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setQrProduct(prod)}
                          title="QR Code do produto"
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                          <QrCode className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDuplicate(prod)}
                          title="Duplicar"
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProduct(prod);
                            setFormOpen(true);
                          }}
                          title="Editar"
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-brand dark:hover:bg-zinc-800"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(prod)}
                          title="Excluir"
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ProductFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        product={editingProduct}
        categories={categories}
        onSaved={handleSaved}
      />

      <ImportProductsModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        categories={categories}
        onImported={handleSaved}
      />

      {qrProduct && (
        <QrCodeModal
          open={Boolean(qrProduct)}
          onClose={() => setQrProduct(null)}
          title={qrProduct.name}
          subtitle="QR Code direto para a página do produto"
          url={`${window.location.origin}/produto/${qrProduct.slug}`}
          filename={`qr-${qrProduct.slug}.png`}
        />
      )}
    </div>
  );
}
