import { Link } from 'react-router-dom';
import { Megaphone, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function AnnouncementBar() {
  const { settings } = useStore();
  const bar = settings.announcementBar;

  if (!bar.enabled || !bar.text.trim()) return null;

  const isExternal = bar.linkUrl?.startsWith('http');

  return (
    <div className="bg-brand px-4 py-2 text-center text-xs font-medium text-brand-fg sm:text-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <Megaphone className="h-3.5 w-3.5 shrink-0 opacity-90" />
        <span>{bar.text}</span>
        {bar.linkUrl && bar.linkText && (
          isExternal ? (
            <a
              href={bar.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:opacity-90"
            >
              {bar.linkText}
              <ArrowRight className="h-3 w-3" />
            </a>
          ) : (
            <Link
              to={bar.linkUrl}
              className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:opacity-90"
            >
              {bar.linkText}
              <ArrowRight className="h-3 w-3" />
            </Link>
          )
        )}
      </div>
    </div>
  );
}
