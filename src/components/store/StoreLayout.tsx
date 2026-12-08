import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AnnouncementBar } from './AnnouncementBar';
import { CartDrawer } from './CartDrawer';
import { DemoSegmentBar } from './DemoSegmentBar';
import { FloatingWidgets } from './FloatingWidgets';
import { PolicyModal } from './PolicyModal';
import { StoreFooter } from './StoreFooter';
import { StoreHeader } from './StoreHeader';

export function StoreLayout() {
  const [policyOpen, setPolicyOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <DemoSegmentBar />
      <AnnouncementBar />
      <StoreHeader onOpenPolicy={() => setPolicyOpen(true)} />

      <main className="flex-1 pb-20 md:pb-10">
        <Outlet />
      </main>

      <StoreFooter />
      <CartDrawer />
      <FloatingWidgets />
      <PolicyModal open={policyOpen} onClose={() => setPolicyOpen(false)} />
    </div>
  );
}
