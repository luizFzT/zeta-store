import { useEffect, useState, type FormEvent } from 'react';
import { Calculator, ImagePlus, Plus, Trash2, Upload } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import type {
  Category,
  Product,
  ProductVariantGroup,
  StockStatus,
} from '../../types/store';
import { generateId, slugify } from '../../utils/slug';

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  product: Product | null;
  categories: Category[];
  onSaved: () => Promise<void>;
}

export function ProductFormModal({
  open,
  onClose,
  product,
  categories,
  onSaved,
}: ProductFormModalProps) {
  const { adapter, settings } = useStore();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('0');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [priceOnRequest, setPriceOnRequest] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [variantGroups, setVariantGroups] = useState<ProductVariantGroup[]>([]);
  const [badgesText, setBadgesText] = useState('');
  const [stockStatus, setStockStatus] = useState<StockStatus>('in_stock');
  const [trackStock, setTrackStock] = useState(false);
  const [stockQuantity, setStockQuantity] = useState('10');
  const [featured, setFeatured] = useState(false);
  const [active, setActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (product) {
      setName(product.name);
      setSlug(product.slug);
      setSku(product.sku);
      setBrand(product.brand);
      setCategoryId(product.categoryId ?? '');
      setShortDescription(product.shortDescription);
      setDescription(product.description);
      setPrice(String(product.price));
      setCompareAtPrice(product.compareAtPrice !== null ? String(product.compareAtPrice) : '');
      setCostPrice(product.costPrice !== null ? String(product.costPrice) : '');
      setPriceOnRequest(product.priceOnRequest);
      setImages(product.images);
      setVariantGroups(product.variantGroups);
      setBadgesText(product.badges.join(', '));
      setStockStatus(product.stockStatus);
      setTrackStock(product.trackStock);
      setStockQuantity(product.stockQuantity !== null ? String(product.stockQuantity) : '10');
      setFeatured(product.featured);
      setActive(product.active);
    } else {
      setName('');
      setSlug('');
      setSku('');
      setBrand('');
      setCategoryId(categories[0]?.id ?? '');
      setShortDescription('');
      setDescription('');
      setPrice('');
      setCompareAtPrice('');
      setCostPrice('');
      setPriceOnRequest(false);
      setImages([]);
      setVariantGroups([]);
      setBadgesText('');
      setStockStatus('in_stock');
      setTrackStock(false);
      setStockQuantity('10');
      setFeatured(false);
      setActive(true);
    }
    setImageUrlInput('');
  }, [open, product, categories]);

  const selectedCategory = categories.find((c) => c.id === categoryId) ?? null;

  const handleApplyCategoryMargin = () => {
    if (!selectedCategory || selectedCategory.defaultMargin === null) {
      showToast('Esta categoria não possui margem padrão definida.', 'info');
      return;
    }
    const cost = Number(costPrice);
    if (!Number.isFinite(cost) || cost <= 0) {
      showToast('Informe um preço de custo válido primeiro.', 'error');
      return;
    }
    const computed = Math.round(cost * (1 + selectedCategory.defaultMargin / 100) * 100) / 100;
    setPrice(String(computed));
    showToast(
      `Preço calculado com +${selectedCategory.defaultMargin}% de margem.`,
      'success'
    );
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const url = await adapter.uploadImage(file, 'products');
      setImages((prev) => [...prev, url]);
      showToast('Imagem adicionada!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro no upload.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleAddVariantGroup = () => {
    setVariantGroups((prev) => [
      ...prev,
      {
        id: generateId('vg'),
        name: 'Tamanho',
        required: true,
        options: [{ id: generateId('opt'), label: 'Padrão', priceDelta: 0, inStock: true }],
      },
    ]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Informe o nome do produto.', 'error');
      return;
    }

    setSaving(true);
    try {
      const parsedPrice = priceOnRequest ? 0 : Math.max(0, Number(price) || 0);
      const parsedCompare = compareAtPrice.trim() ? Number(compareAtPrice) : null;
      const parsedCost = costPrice.trim() ? Number(costPrice) : null;
      const parsedQty = trackStock ? Math.max(0, Number(stockQuantity) || 0) : null;
      const badges = badgesText
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean);

      await adapter.saveProduct({
        id: product?.id,
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        sku: sku.trim(),
        brand: brand.trim(),
        categoryId: categoryId || null,
        shortDescription: shortDescription.trim(),
        description: description.trim(),
        price: parsedPrice,
        compareAtPrice: parsedCompare && Number.isFinite(parsedCompare) ? parsedCompare : null,
        costPrice: parsedCost && Number.isFinite(parsedCost) ? parsedCost : null,
        priceOnRequest,
        images,
        variantGroups: variantGroups.filter((vg) => vg.name.trim() && vg.options.length > 0),
        badges,
        stockStatus,
        trackStock,
        stockQuantity: parsedQty,
        featured,
        active,
      });

      showToast(
        product ? 'Produto atualizado com sucesso!' : 'Produto criado com sucesso!',
        'success'
      );
      await onSaved();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao salvar produto.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={product ? 'Editar Produto' : 'Novo Produto'}
      subtitle="Campos flexíveis para qualquer segmento"
      size="xl"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identificação */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Nome do produto *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!product) setSlug(slugify(e.target.value));
              }}
              placeholder="Ex: Camiseta Algodão Pima / Luminária Nórdica"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Slug na URL
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="produto-exemplo"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Categoria
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="">Sem categoria</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Marca / Coleção (opcional)
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              SKU / Código interno (opcional)
            </label>
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>

        {/* Preços */}
        <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold">Precificação ({settings.currency})</h3>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={priceOnRequest}
                onChange={(e) => setPriceOnRequest(e.target.checked)}
                className="accent-brand"
              />
              Sob consulta / Orçamento via WhatsApp
            </label>
          </div>

          {!priceOnRequest && (
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Preço de venda *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required={!priceOnRequest}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Preço antigo "De" (opcional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  placeholder="Ex: 199.90"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                  Custo interno (opcional)
                </label>
                <div className="mt-1 flex gap-1.5">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                  {selectedCategory && selectedCategory.defaultMargin !== null && (
                    <button
                      type="button"
                      onClick={handleApplyCategoryMargin}
                      title={`Aplicar margem da categoria (+${selectedCategory.defaultMargin}%)`}
                      className="shrink-0 rounded-xl border border-zinc-200 px-2.5 text-xs font-semibold text-brand hover:bg-brand/10 dark:border-zinc-700"
                    >
                      <Calculator className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Imagens */}
        <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
          <h3 className="font-display text-sm font-bold">Galeria de Fotos</h3>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand px-3.5 py-2 text-xs font-semibold text-brand-fg hover:bg-brand-hover">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Enviando...' : 'Enviar foto'}
              <input
                type="file"
                accept="image/*"
                hidden
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFileUpload(file);
                }}
              />
            </label>

            <div className="flex flex-1 gap-1.5">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Ou cole uma URL https://..."
                className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold dark:border-zinc-700"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                Add URL
              </button>
            </div>
          </div>

          {images.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {images.map((url, idx) => (
                <div key={`${url.slice(0, 20)}-${idx}`} className="group relative h-20 w-20 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute right-1 top-1 rounded-full bg-zinc-950/75 p-1 text-white opacity-90 hover:bg-rose-600"
                    aria-label="Remover imagem"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Variantes Livres */}
        <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold">Variantes / Opções</h3>
              <p className="text-xs text-zinc-500">
                Ex: Tamanho (P/M/G), Cor, Sabor, Capacidade, Voltagem...
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddVariantGroup}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Novo Grupo
            </button>
          </div>

          {variantGroups.length > 0 && (
            <div className="mt-3 space-y-3">
              {variantGroups.map((group, gIdx) => (
                <div
                  key={group.id}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={group.name}
                      onChange={(e) =>
                        setVariantGroups((prev) =>
                          prev.map((g, i) =>
                            i === gIdx ? { ...g, name: e.target.value } : g
                          )
                        )
                      }
                      placeholder="Nome do grupo (ex: Tamanho)"
                      className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-900"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setVariantGroups((prev) =>
                          prev.map((g, i) =>
                            i === gIdx
                              ? {
                                  ...g,
                                  options: [
                                    ...g.options,
                                    {
                                      id: generateId('opt'),
                                      label: 'Nova opção',
                                      priceDelta: 0,
                                      inStock: true,
                                    },
                                  ],
                                }
                              : g
                          )
                        )
                      }
                      className="rounded-lg bg-brand/15 px-2.5 py-1.5 text-xs font-semibold text-brand"
                    >
                      + Opção
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setVariantGroups((prev) => prev.filter((_, i) => i !== gIdx))
                      }
                      className="rounded-lg p-1.5 text-zinc-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2.5 space-y-1.5">
                    {group.options.map((opt, oIdx) => (
                      <div key={opt.id} className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) =>
                            setVariantGroups((prev) =>
                              prev.map((g, i) =>
                                i === gIdx
                                  ? {
                                      ...g,
                                      options: g.options.map((o, j) =>
                                        j === oIdx ? { ...o, label: e.target.value } : o
                                      ),
                                    }
                                  : g
                              )
                            )
                          }
                          placeholder="Rótulo"
                          className="flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        />
                        <input
                          type="number"
                          step="0.01"
                          value={opt.priceDelta}
                          onChange={(e) =>
                            setVariantGroups((prev) =>
                              prev.map((g, i) =>
                                i === gIdx
                                  ? {
                                      ...g,
                                      options: g.options.map((o, j) =>
                                        j === oIdx
                                          ? { ...o, priceDelta: Number(e.target.value) || 0 }
                                          : o
                                      ),
                                    }
                                  : g
                              )
                            )
                          }
                          title="Diferença de preço (+ ou -)"
                          placeholder="+/- preço"
                          className="w-24 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                        />
                        <label className="flex items-center gap-1 text-[11px]">
                          <input
                            type="checkbox"
                            checked={opt.inStock}
                            onChange={(e) =>
                              setVariantGroups((prev) =>
                                prev.map((g, i) =>
                                  i === gIdx
                                    ? {
                                        ...g,
                                        options: g.options.map((o, j) =>
                                          j === oIdx ? { ...o, inStock: e.target.checked } : o
                                        ),
                                      }
                                    : g
                                )
                              )
                            }
                            className="accent-brand"
                          />
                          Disp.
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setVariantGroups((prev) =>
                              prev.map((g, i) =>
                                i === gIdx
                                  ? {
                                      ...g,
                                      options: g.options.filter((_, j) => j !== oIdx),
                                    }
                                  : g
                              )
                            )
                          }
                          className="p-1 text-zinc-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Descrições, Badges e Estoque */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Resumo curto (exibido nos cards)
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Descrição completa
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Badges / Tags (separadas por vírgula)
            </label>
            <input
              type="text"
              value={badgesText}
              onChange={(e) => setBadgesText(e.target.value)}
              placeholder="Novo, Mais vendido, Artesanal"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Status de Estoque
            </label>
            <select
              value={stockStatus}
              onChange={(e) => setStockStatus(e.target.value as StockStatus)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="in_stock">Em estoque</option>
              <option value="low_stock">Últimas unidades</option>
              <option value="made_to_order">Sob encomenda</option>
              <option value="out_of_stock">Esgotado</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs font-semibold dark:border-zinc-800 dark:bg-zinc-950">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-brand"
            />
            Visível no catálogo
          </label>

          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="accent-brand"
            />
            Produto em destaque
          </label>

          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={trackStock}
              onChange={(e) => setTrackStock(e.target.checked)}
              className="accent-brand"
            />
            Controlar quantidade
          </label>

          {trackStock && (
            <div className="flex items-center gap-2">
              <span>Qtd:</span>
              <input
                type="number"
                min="0"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="w-20 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-brand-fg hover:bg-brand-hover disabled:opacity-60"
          >
            {saving ? 'Salvando...' : product ? 'Salvar alterações' : 'Criar produto'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
