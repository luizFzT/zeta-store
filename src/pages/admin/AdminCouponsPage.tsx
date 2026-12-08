import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Power, Sparkles, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import type { Coupon } from '../../types/store';
import { formatCurrency } from '../../utils/currency';

export function AdminCouponsPage() {
  const { adapter, settings } = useStore();
  const { showToast } = useToast();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState('10');
  const [minOrderValue, setMinOrderValue] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [maxUses, setMaxUses] = useState('100');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const list = await adapter.getCoupons();
    setCoupons(list);
  }, [adapter]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleGenerate = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let out = 'ZETA';
    for (let i = 0; i < 5; i++) {
      out += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCode(out);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setSaving(true);
    try {
      await adapter.saveCoupon({
        code: code.trim().toUpperCase(),
        type,
        value: Math.max(0, Number(value) || 0),
        minOrderValue: minOrderValue.trim() ? Number(minOrderValue) : null,
        expiresAt: expiresAt.trim() || null,
        maxUses: Math.max(1, Number(maxUses) || 100),
        active: true,
      });
      showToast('Cupom criado!', 'success');
      setCode('');
      setValue('10');
      setMinOrderValue('');
      setExpiresAt('');
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao criar cupom.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (c: Coupon) => {
    await adapter.saveCoupon({
      ...c,
      active: !c.active,
    });
    await load();
  };

  const handleDelete = async (c: Coupon) => {
    if (!window.confirm(`Excluir cupom ${c.code}?`)) return;
    await adapter.deleteCoupon(c.id);
    showToast('Cupom excluído.', 'info');
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Cupons de Desconto</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Crie cupons percentuais ou de valor fixo com pedido mínimo, validade e limite de usos.
        </p>
      </div>

      {/* Formulário */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <h2 className="font-display text-base font-bold">Novo Cupom</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Código *
            </label>
            <div className="mt-1 flex gap-1.5">
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="BEMVINDO10"
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm uppercase dark:border-zinc-700 dark:bg-zinc-950"
              />
              <button
                type="button"
                onClick={handleGenerate}
                title="Gerar código aleatório"
                className="rounded-xl border border-zinc-200 px-2.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300"
              >
                <Sparkles className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Tipo de desconto
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as 'percentage' | 'fixed')}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="percentage">Porcentagem (%)</option>
              <option value="fixed">Valor fixo ({settings.currency})</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Valor ({type === 'percentage' ? '%' : settings.currency}) *
            </label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Pedido mínimo (opcional)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={minOrderValue}
              onChange={(e) => setMinOrderValue(e.target.value)}
              placeholder="Ex: 150"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400">
              Validade / Limite usos
            </label>
            <div className="mt-1 flex gap-1.5">
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-2 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="number"
                min="1"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                title="Limite máximo de usos"
                className="w-20 rounded-xl border border-zinc-200 bg-zinc-50 px-2 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-fg hover:bg-brand-hover"
          >
            <Plus className="h-4 w-4" />
            Criar Cupom
          </button>
        </div>
      </form>

      {/* Lista */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => (
          <div
            key={c.id}
            className={`rounded-2xl border bg-white p-4 dark:bg-zinc-900 ${
              c.active
                ? 'border-zinc-200 dark:border-zinc-800'
                : 'border-zinc-200/60 opacity-65 dark:border-zinc-800/60'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-base font-extrabold text-zinc-900 dark:text-zinc-50">
                {c.code}
              </span>
              <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-xs font-bold text-brand">
                {c.type === 'percentage'
                  ? `-${c.value}%`
                  : `-${formatCurrency(c.value, settings.currency)}`}
              </span>
            </div>

            <div className="mt-3 space-y-1 text-xs text-zinc-500">
              <p>
                Usos: <strong>{c.currentUses}</strong> / {c.maxUses}
              </p>
              {c.minOrderValue !== null && c.minOrderValue > 0 && (
                <p>Mínimo: {formatCurrency(c.minOrderValue, settings.currency)}</p>
              )}
              {c.expiresAt && (
                <p>Válido até: {new Date(`${c.expiresAt.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR')}</p>
              )}
            </div>

            <div className="mt-4 flex justify-end gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => void handleToggle(c)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700"
              >
                <Power className="h-3.5 w-3.5" />
                {c.active ? 'Desativar' : 'Ativar'}
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(c)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Excluir
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
