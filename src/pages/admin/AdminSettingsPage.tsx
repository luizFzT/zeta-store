import { useEffect, useState } from 'react';
import {
  Download,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import type { CurrencyCode, DemoSegment, StoreSettings, ThemeMode } from '../../types/store';
import { parseStoreBackupJson } from '../../utils/csv';
import { BRAND_COLOR_PRESETS, applyBrandColor } from '../../utils/theme';

type TabKey = 'identity' | 'storefront' | 'payments' | 'hours' | 'backup';

export function AdminSettingsPage() {
  const {
    adapter,
    adapterMode,
    settings,
    activeDemoSegment,
    switchDemoSegment,
    refreshStore,
  } = useStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState<TabKey>('identity');
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await adapter.updateSettings(draft);
      await refreshStore();
      showToast('Configurações salvas com sucesso!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao salvar.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file: File) => {
    try {
      const url = await adapter.uploadImage(file, 'brand');
      setDraft((prev) => ({ ...prev, logoUrl: url }));
      showToast('Logo enviada!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro no upload.', 'error');
    }
  };

  const handleExportBackup = async () => {
    const payload = await adapter.exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zeta-store-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado!', 'success');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const payload = parseStoreBackupJson(text);
      await adapter.importBackup(payload);
      await refreshStore();
      showToast('Backup restaurado com sucesso!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Arquivo JSON inválido.', 'error');
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'identity', label: 'Identidade & Tema' },
    { key: 'storefront', label: 'Contato & Vitrine' },
    { key: 'payments', label: 'Pagamentos & Entrega' },
    { key: 'hours', label: 'Horários & Políticas' },
    { key: 'backup', label: 'Backup & Demo' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Configurações da Loja</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Personalize marca, cores, moeda, entregas, horários e políticas sem tocar no código.
          </p>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-brand-fg shadow-sm hover:bg-brand-hover disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Salvando...' : 'Salvar alterações'}
        </button>
      </div>

      {/* Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-zinc-200 pb-2 dark:border-zinc-800">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.key
                ? 'bg-brand text-brand-fg'
                : 'bg-white text-zinc-600 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Aba: Identidade & Tema */}
      {tab === 'identity' && (
        <div className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-500">Nome da loja</label>
            <input
              type="text"
              value={draft.storeName}
              onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500">Slogan</label>
            <input
              type="text"
              value={draft.slogan}
              onChange={(e) => setDraft({ ...draft, slogan: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-500">
              Descrição curta (SEO / Rodapé)
            </label>
            <input
              type="text"
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500">Moeda</label>
            <select
              value={draft.currency}
              onChange={(e) => setDraft({ ...draft, currency: e.target.value as CurrencyCode })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="BRL">Real Brasileiro (R$)</option>
              <option value="USD">Dólar Americano ($)</option>
              <option value="EUR">Euro (€)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500">Tema padrão</label>
            <select
              value={draft.themeMode}
              onChange={(e) => setDraft({ ...draft, themeMode: e.target.value as ThemeMode })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="light">Claro (Light)</option>
              <option value="dark">Escuro (Dark)</option>
              <option value="system">Automático do sistema</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500">
              <Palette className="h-3.5 w-3.5" />
              Cor primária da marca (preview ao vivo)
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {BRAND_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  title={preset.name}
                  onClick={() => {
                    setDraft({ ...draft, primaryColor: preset.hex });
                    applyBrandColor(preset.hex);
                  }}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    draft.primaryColor.toUpperCase() === preset.hex
                      ? 'scale-110 border-zinc-900 dark:border-white'
                      : 'border-transparent'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                />
              ))}
              <input
                type="color"
                value={draft.primaryColor}
                onChange={(e) => {
                  setDraft({ ...draft, primaryColor: e.target.value });
                  applyBrandColor(e.target.value);
                }}
                className="h-8 w-12 cursor-pointer rounded-lg border border-zinc-200 bg-transparent p-0.5"
              />
              <span className="font-mono text-xs text-zinc-500">{draft.primaryColor}</span>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-500">Logo da loja</label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {draft.logoUrl && (
                <img
                  src={draft.logoUrl}
                  alt="Logo"
                  className="h-12 w-12 rounded-xl object-cover border border-zinc-200"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-2 text-xs font-semibold dark:border-zinc-700">
                <Upload className="h-3.5 w-3.5" />
                Enviar logo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleLogoUpload(f);
                  }}
                />
              </label>
              <input
                type="url"
                value={draft.logoUrl || ''}
                onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value || null })}
                placeholder="Ou URL da logo..."
                className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
        </div>
      )}

      {/* Aba: Contato & Vitrine */}
      {tab === 'storefront' && (
        <div className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-zinc-500">
              WhatsApp (com DDI + DDD, somente números)
            </label>
            <input
              type="text"
              value={draft.whatsapp}
              onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
              placeholder="5511999990000"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500">Instagram</label>
            <input
              type="text"
              value={draft.instagram}
              onChange={(e) => setDraft({ ...draft, instagram: e.target.value })}
              placeholder="@sualoja"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500">E-mail</label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500">
              Cidade / Estado
            </label>
            <input
              type="text"
              value={draft.cityState}
              onChange={(e) => setDraft({ ...draft, cityState: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-500">
              CNPJ / CPF (opcional)
            </label>
            <input
              type="text"
              value={draft.documentId}
              onChange={(e) => setDraft({ ...draft, documentId: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div className="sm:col-span-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <label className="flex items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={draft.announcementBar.enabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    announcementBar: { ...draft.announcementBar, enabled: e.target.checked },
                  })
                }
                className="accent-brand"
              />
              Exibir barra de anúncios no topo
            </label>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={draft.announcementBar.text}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    announcementBar: { ...draft.announcementBar, text: e.target.value },
                  })
                }
                placeholder="Texto do anúncio"
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs sm:col-span-2 dark:border-zinc-700 dark:bg-zinc-950"
              />
              <input
                type="text"
                value={draft.announcementBar.linkUrl || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    announcementBar: { ...draft.announcementBar, linkUrl: e.target.value },
                  })
                }
                placeholder="Link (ex: /?promo=1)"
                className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-500">Título do Hero</label>
            <input
              type="text"
              value={draft.heroTitle}
              onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-zinc-500">
              Subtítulo do Hero
            </label>
            <textarea
              rows={2}
              value={draft.heroSubtitle}
              onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>
      )}

      {/* Aba: Pagamentos & Entrega */}
      {tab === 'payments' && (
        <div className="grid gap-5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:grid-cols-2">
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold">Pagamentos</h3>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={draft.paymentConfig.pixEnabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    paymentConfig: { ...draft.paymentConfig, pixEnabled: e.target.checked },
                  })
                }
                className="accent-brand"
              />
              Aceitar PIX
            </label>
            <input
              type="text"
              value={draft.paymentConfig.pixKey}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  paymentConfig: { ...draft.paymentConfig, pixKey: e.target.value },
                })
              }
              placeholder="Chave PIX (opcional)"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <div>
              <label className="block text-xs text-zinc-500">Desconto no PIX (%)</label>
              <input
                type="number"
                min="0"
                max="50"
                value={draft.paymentConfig.pixDiscountPercent}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    paymentConfig: {
                      ...draft.paymentConfig,
                      pixDiscountPercent: Number(e.target.value) || 0,
                    },
                  })
                }
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={draft.paymentConfig.creditEnabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentConfig: { ...draft.paymentConfig, creditEnabled: e.target.checked },
                    })
                  }
                  className="accent-brand"
                />
                Crédito
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={draft.paymentConfig.debitEnabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentConfig: { ...draft.paymentConfig, debitEnabled: e.target.checked },
                    })
                  }
                  className="accent-brand"
                />
                Débito
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={draft.paymentConfig.cashEnabled}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      paymentConfig: { ...draft.paymentConfig, cashEnabled: e.target.checked },
                    })
                  }
                  className="accent-brand"
                />
                Dinheiro
              </label>
            </div>

            <div>
              <label className="block text-xs text-zinc-500">Parcelas máximas no crédito</label>
              <input
                type="number"
                min="1"
                max="24"
                value={draft.paymentConfig.maxInstallments}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    paymentConfig: {
                      ...draft.paymentConfig,
                      maxInstallments: Number(e.target.value) || 1,
                    },
                  })
                }
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold">Entrega & Retirada</h3>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={draft.deliveryConfig.deliveryEnabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    deliveryConfig: { ...draft.deliveryConfig, deliveryEnabled: e.target.checked },
                  })
                }
                className="accent-brand"
              />
              Habilitar entrega
            </label>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-zinc-500">Taxa fixa</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.deliveryConfig.deliveryFee}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      deliveryConfig: {
                        ...draft.deliveryConfig,
                        deliveryFee: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-500">Frete grátis acima de</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={draft.deliveryConfig.freeShippingThreshold ?? ''}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      deliveryConfig: {
                        ...draft.deliveryConfig,
                        freeShippingThreshold: e.target.value ? Number(e.target.value) : null,
                      },
                    })
                  }
                  placeholder="Opcional"
                  className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
            </div>

            <input
              type="text"
              value={draft.deliveryConfig.deliveryLeadTime}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  deliveryConfig: { ...draft.deliveryConfig, deliveryLeadTime: e.target.value },
                })
              }
              placeholder="Prazo estimado de entrega"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />

            <label className="flex items-center gap-2 pt-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={draft.deliveryConfig.pickupEnabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    deliveryConfig: { ...draft.deliveryConfig, pickupEnabled: e.target.checked },
                  })
                }
                className="accent-brand"
              />
              Permitir retirada no local
            </label>
            <input
              type="text"
              value={draft.deliveryConfig.pickupAddress}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  deliveryConfig: { ...draft.deliveryConfig, pickupAddress: e.target.value },
                })
              }
              placeholder="Endereço de retirada"
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </div>
        </div>
      )}

      {/* Aba: Horários & Políticas */}
      {tab === 'hours' && (
        <div className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm font-bold">
              <input
                type="checkbox"
                checked={draft.businessHours.enabled}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    businessHours: { ...draft.businessHours, enabled: e.target.checked },
                  })
                }
                className="accent-brand"
              />
              Exibir indicador de horário de atendimento (Aberto/Fechado)
            </label>

            <select
              value={draft.businessHours.override}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  businessHours: {
                    ...draft.businessHours,
                    override: e.target.value as StoreSettings['businessHours']['override'],
                  },
                })
              }
              className="rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="auto">Automático pela tabela</option>
              <option value="force_open">Forçar Aberto</option>
              <option value="force_closed">Forçar Fechado</option>
            </select>
          </div>

          <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {draft.businessHours.schedule.map((row, idx) => (
              <div key={row.day} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                <label className="flex w-28 items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={row.enabled}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        businessHours: {
                          ...draft.businessHours,
                          schedule: draft.businessHours.schedule.map((s, i) =>
                            i === idx ? { ...s, enabled: e.target.checked } : s
                          ),
                        },
                      })
                    }
                    className="accent-brand"
                  />
                  {row.label}
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    disabled={!row.enabled}
                    value={row.open}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        businessHours: {
                          ...draft.businessHours,
                          schedule: draft.businessHours.schedule.map((s, i) =>
                            i === idx ? { ...s, open: e.target.value } : s
                          ),
                        },
                      })
                    }
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-950"
                  />
                  <span>até</span>
                  <input
                    type="time"
                    disabled={!row.enabled}
                    value={row.close}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        businessHours: {
                          ...draft.businessHours,
                          schedule: draft.businessHours.schedule.map((s, i) =>
                            i === idx ? { ...s, close: e.target.value } : s
                          ),
                        },
                      })
                    }
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-3 pt-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-500">
                Título do modal de políticas (ex: Garantia, Trocas e Envio)
              </label>
              <input
                type="text"
                value={draft.policyTitle}
                onChange={(e) => setDraft({ ...draft, policyTitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500">
                Conteúdo da política da loja
              </label>
              <textarea
                rows={4}
                value={draft.policyContent}
                onChange={(e) => setDraft({ ...draft, policyContent: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-500">
                Observação de rodapé nas mensagens de pedido WhatsApp
              </label>
              <input
                type="text"
                value={draft.whatsappFooterNote}
                onChange={(e) => setDraft({ ...draft, whatsappFooterNote: e.target.value })}
                className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
            </div>
          </div>
        </div>
      )}

      {/* Aba: Backup & Demo */}
      {tab === 'backup' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="font-display text-base font-bold">Backup Completo (JSON)</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Exporte todas as configurações, categorias, produtos, cupons e pedidos em um arquivo JSON portátil.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => void handleExportBackup()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-bold text-brand-fg hover:bg-brand-hover"
              >
                <Download className="h-3.5 w-3.5" />
                Exportar Backup JSON
              </button>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
                <Upload className="h-3.5 w-3.5" />
                Restaurar JSON
                <input
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleImportBackup(f);
                  }}
                />
              </label>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="flex items-center gap-1.5 font-display text-base font-bold">
              <Sparkles className="h-4 w-4 text-brand" />
              Carregar Catálogo de Demonstração
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              {adapterMode === 'local'
                ? 'Substitui os dados locais por um dos catálogos de exemplo multi-segmento.'
                : 'Adiciona categorias, produtos e configurações do segmento escolhido ao seu Supabase.'}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'general', label: 'Loja Geral' },
                  { id: 'fashion', label: 'Moda & Vestuário' },
                  { id: 'cafe', label: 'Cafeteria & Food' },
                  { id: 'tech', label: 'Eletrônicos & Tech' },
                ] as { id: DemoSegment; label: string }[]
              ).map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => {
                    void switchDemoSegment(seg.id).then(() =>
                      showToast(`Segmento "${seg.label}" carregado!`, 'success')
                    );
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    adapterMode === 'local' && activeDemoSegment === seg.id
                      ? 'border-brand bg-brand/15 text-brand'
                      : 'border-zinc-200 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800'
                  }`}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {seg.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
