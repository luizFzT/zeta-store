import { useEffect, useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { downloadQrPng, generateQrDataUrl } from '../../services/qrService';
import { Modal } from './Modal';

interface QrCodeModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  url: string;
  filename: string;
}

export function QrCodeModal({
  open,
  onClose,
  title,
  subtitle,
  url,
  filename,
}: QrCodeModalProps) {
  const { showToast } = useToast();
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open || !url) return;
    let active = true;
    generateQrDataUrl(url, 320)
      .then((res) => {
        if (active) setDataUrl(res);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [open, url]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast('Link copiado!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Não foi possível copiar o link.', 'error');
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title} subtitle={subtitle} size="sm">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700">
          {dataUrl ? (
            <img src={dataUrl} alt={`QR Code: ${title}`} className="h-56 w-56" />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center text-sm text-zinc-400">
              Gerando QR Code...
            </div>
          )}
        </div>

        <div className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-left dark:border-zinc-800 dark:bg-zinc-950">
          <p className="truncate text-xs text-zinc-600 dark:text-zinc-400">{url}</p>
        </div>

        <div className="flex w-full gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copiado' : 'Copiar link'}
          </button>
          <button
            type="button"
            onClick={() => void downloadQrPng(url, filename)}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-brand-fg transition hover:bg-brand-hover"
          >
            <Download className="h-4 w-4" />
            Baixar PNG
          </button>
        </div>
      </div>
    </Modal>
  );
}
