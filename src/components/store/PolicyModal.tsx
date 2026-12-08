import { Clock, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { getStoreOpenStatus } from '../../utils/businessHours';
import { Modal } from '../ui/Modal';

interface PolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PolicyModal({ open, onClose }: PolicyModalProps) {
  const { settings } = useStore();
  const status = getStoreOpenStatus(settings.businessHours);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={settings.policyTitle || 'Informações e Políticas'}
      subtitle={settings.storeName}
      size="md"
    >
      <div className="space-y-5">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <div className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {settings.policyContent || 'Entre em contato pelo WhatsApp para mais detalhes.'}
            </div>
          </div>
        </div>

        {settings.businessHours.enabled && (
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <Clock className="h-4 w-4 text-brand" />
                Horário de Atendimento
              </h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  status.isOpen
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                }`}
              >
                {status.label}
              </span>
            </div>

            <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {settings.businessHours.schedule.map((item) => (
                <div
                  key={item.day}
                  className="flex items-center justify-between px-3.5 py-2 text-xs sm:text-sm"
                >
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    {item.label}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {item.enabled ? `${item.open} – ${item.close}` : 'Fechado'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
