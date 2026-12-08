import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { DynamicIcon, IconPicker } from '../../components/ui/IconPicker';
import { Modal } from '../../components/ui/Modal';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import type { Category } from '../../types/store';
import { slugify } from '../../utils/slug';

export function AdminCategoriesPage() {
  const { adapter, refreshStore } = useStore();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<Category[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('Package');
  const [sortOrder, setSortOrder] = useState('1');
  const [defaultMargin, setDefaultMargin] = useState('');
  const [active, setActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const list = await adapter.getCategories(true);
    setCategories(list);
  }, [adapter]);

  useEffect(() => {
    void load();
  }, [load]);

  const openModal = (cat: Category | null) => {
    setEditing(cat);
    if (cat) {
      setName(cat.name);
      setSlug(cat.slug);
      setDescription(cat.description);
      setIcon(cat.icon || 'Package');
      setSortOrder(String(cat.sortOrder));
      setDefaultMargin(cat.defaultMargin !== null ? String(cat.defaultMargin) : '');
      setActive(cat.active);
    } else {
      setName('');
      setSlug('');
      setDescription('');
      setIcon('Package');
      setSortOrder(String(categories.length + 1));
      setDefaultMargin('');
      setActive(true);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const marginVal =
        defaultMargin.trim() !== '' && Number.isFinite(Number(defaultMargin))
          ? Number(defaultMargin)
          : null;

      await adapter.saveCategory({
        id: editing?.id,
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim(),
        icon,
        imageUrl: editing?.imageUrl ?? null,
        sortOrder: Number(sortOrder) || 0,
        active,
        defaultMargin: marginVal,
      });

      showToast(editing ? 'Categoria atualizada!' : 'Categoria criada!', 'success');
      setModalOpen(false);
      await load();
      await refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao salvar.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`Excluir a categoria "${cat.name}"?`)) return;
    await adapter.deleteCategory(cat.id);
    showToast('Categoria excluída.', 'info');
    await load();
    await refreshStore();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Categorias</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Organize o catálogo por departamentos, ícones e margem sugerida opcional.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-fg hover:bg-brand-hover"
        >
          <Plus className="h-4 w-4" />
          Nova Categoria
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/15 text-brand">
                    <DynamicIcon name={cat.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-zinc-500">Ordem #{cat.sortOrder}</p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    cat.active
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                      : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {cat.active ? 'Ativa' : 'Oculta'}
                </span>
              </div>

              {cat.description && (
                <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
                  {cat.description}
                </p>
              )}

              {cat.defaultMargin !== null && (
                <p className="mt-2 text-xs font-semibold text-brand">
                  Margem sugerida: {cat.defaultMargin}%
                </p>
              )}
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => openModal(cat)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(cat)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Categoria' : 'Nova Categoria'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Nome *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editing) setSlug(slugify(e.target.value));
                }}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Ordem
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Margem sugerida % (opcional)
              </label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={defaultMargin}
                onChange={(e) => setDefaultMargin(e.target.value)}
                placeholder="Ex: 35"
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Descrição
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Ícone
            </label>
            <IconPicker value={icon} onChange={setIcon} />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="accent-brand"
            />
            Categoria visível na loja
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-brand px-5 py-2 text-xs font-bold text-brand-fg hover:bg-brand-hover"
            >
              {saving ? 'Salvando...' : 'Salvar Categoria'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
