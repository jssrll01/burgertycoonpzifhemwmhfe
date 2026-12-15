import { Suspense, useEffect, useRef } from 'react';
import { PAGES } from '../lib/pages.js';
import { LAZY } from '../lib/lazyPages.jsx';
import { useRoute } from '../lib/router.js';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import { PageSkeleton } from '../components/Skeleton.jsx';
import { ToastHost, FloatHost, ConfirmHost, OfflineHost, UpdateBar } from '../components/overlay.jsx';
import BottomNav from './BottomNav.jsx';
import TopBar from './TopBar.jsx';

export default function Shell() {
  const route = useRoute();
  const def = PAGES.find((p) => p.id === route) || PAGES[0];
  const Page = LAZY[def.id];
  const wrap = useRef(null);
  useEffect(() => {
    if (wrap.current) wrap.current.scrollTop = 0;
    document.title = def.title + ' - Burger Tycoon';
  }, [def.id, def.title]);
  return (
    <div className="app">
      <TopBar />
      <main className="wrap" ref={wrap}>
        <div className="page" key={def.id}>
          <ErrorBoundary key={def.id}>
            <Suspense fallback={<PageSkeleton />}>
              <Page />
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
      <BottomNav active={def.tab} />
      <ToastHost />
      <FloatHost />
      <ConfirmHost />
      <OfflineHost />
      <UpdateBar />
    </div>
  );
}
