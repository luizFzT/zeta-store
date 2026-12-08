import { useMemo, useState } from 'react';
import { FileSpreadsheet, Upload } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import type { Category } from '../../types/store';
import { parseProductsFromCsv } from '../../utils/csv';

interface ImportProductsModalProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  onImported: () => Promise<void>;
}

const SAMPLE_CSV = `name,sku,brand,category,price,compareAtPrice,stockStatus,stockQuantity,badges,shortDescription
Vela Aromática Lavanda,VL-01,Atelier,Casa & Iluminação,79.90,95.00,in_stock,15,Artesanal|Novo,Cera vegetal 180g com pavio de algodão`;

export function ImportProductsModal({
  open,
  onClose,
  categories,
  onImported,
}: ImportProductsModalProps) {
  const { adapter } = useStore();
  const { showToast } = useToast();
  const [csvText, setCsvText] = useState('');
  const [importing, setImporting] = useState(false);

  const parsed = useMemo(
    () => (csvText.trim() ? parseProductsFromCsv(csvText, categories) : []),
    [csvText, categories]
  );

  const handleFile = async (file: File) => {
    const content = await file.text();
    setCsvText(content);
  };

  const handleImport = async () => {
    if (parsed.length === 0) return;
    setImporting(true);
    try {
      await adapter.bulkCreateProducts(parsed);
      showToast(`${parsed.length} produto(s) importado(s)!`, 'success');
      setCsvText('');
      await onImported();
      onClose();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro na importação.', 'error');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Importar Produtos via CSV"
      subtitle="Aceita planilhas exportadas em CSV (separador vírgula ou ponto-e-vírgula)"
      size="lg"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
            <Upload className="h-3.5 w-3.5" />
            Selecionar arquivo .CSV
            <input
              type="file"
              accept=".csv,text/csv"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleFile(f);
              }}
            />
          </label>

          <button
            type="button"
            onClick={() => setCsvText(SAMPLE_CSV)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Preencher exemplo CSV
          </button>
        </div>

        <textarea
          rows={7}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="Cole o conteúdo CSV aqui..."
          className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950"
        />

        {parsed.length > 0 && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs">
            <p className="font-bold text-emerald-700 dark:text-emerald-400">
              {parsed.length} produto(s) pronto(s) para importar:
            </p>
            <ul className="mt-1.5 max-h-32 space-y-1 overflow-y-auto text-zinc-700 dark:text-zinc-300">
              {parsed.map((item, i) => (
                <li key={i}>
                  • {item.name} {item.sku ? `(${item.sku})` : ''} — R$ {item.price.toFixed(2)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-700"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={parsed.length === 0 || importing}
            onClick={() => void handleImport()}
            className="rounded-xl bg-brand px-5 py-2 text-xs font-bold text-brand-fg hover:bg-brand-hover disabled:opacity-50"
          >
            {importing ? 'Importando...' : `Importar ${parsed.length} produto(s)`}
          </button>
        </div>
      </div>
    </Modal>
  );
}
