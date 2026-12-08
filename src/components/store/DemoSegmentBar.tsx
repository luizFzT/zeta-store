import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Settings2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { useCart } from '../../context/CartContext';
import type { DemoSegment } from '../../types/store';

const SEGMENTS: { id: DemoSegment; label: string }[] = [
  { id: 'general', label: 'Loja Geral' },
  { id: 'fashion', label: 'Moda' },
  { id: 'cafe', label: 'Cafeteria' },
  { id: 'tech', label: 'Eletrônicos' },
];

export function DemoSegmentBar() {
  const { adapterMode, activeDemoSegment, switchDemoSegment } = useStore();
  const { clearCart } = useCart();
  const { showToast } = useToast();
  const [hidden, setHidden] = useState(false);
  const [switching, setSwitching] = useState(false);

  if (adapterMode !== 'local' || hidden) return null;

  const handleSwitch = async (seg: DemoSegment, label: string) => {
    if (seg === activeDemoSegment || switching) return;
    setSwitching(true);
    try {
      await switchDemoSegment(seg);
      clearCart();
      showToast(`Catálogo demo alterado para: ${label}`, 'info');
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="border-b border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 font-semibold text-zinc-900 dark:text-zinc-100">
            <Layers className="h-3.5 w-3.5 text-brand" />
            Modo Demo Local:
          </span>
          <div className="flex flex-wrap items-center gap-1">
            {SEGMENTS.map((seg) => {
              const active = seg.id === activeDemoSegment;
              return (
                <button
                  key={seg.id}
                  type="button"
                  disabled={switching}
                  onClick={() => void handleSwitch(seg.id, seg.label)}
                  className={`rounded-md px-2 py-0.5 font-medium transition ${
                    active
                      ? 'bg-brand text-brand-fg shadow-sm'
                      : 'bg-white text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                  }`}
                >
                  {seg.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1 rounded-md bg-zinc-900 px-2.5 py-0.5 font-medium text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Settings2 className="h-3 w-3" />
            Abrir Admin
          </Link>
          <button
            type="button"
            onClick={() => setHidden(true)}
            className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
            aria-label="Ocultar barra de demonstração"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
