import { useEffect, useMemo, useState } from 'react';
import { Layout } from './components/Layout';
import { Tabs } from './components/Tabs';
import { Overview } from './pages/Overview';
import { History } from './pages/History';
import { Summary } from './pages/Summary';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { MOTION_EASE_SOFT, motionDurations } from './motionTokens';
import { DemoStoreProvider } from './demo/demoStore';

const tabs = [
  { id: 'history', label: 'History' },
  { id: 'overview', label: 'Overview' },
  { id: 'summary', label: 'Summary' },
];

type TabId = 'history' | 'overview' | 'summary';

function tabFromHash(): TabId {
  const h = window.location.hash.replace(/^#/, '');
  if (h === 'history' || h === 'overview' || h === 'summary') return h;
  return 'overview';
}

function App() {
  const [activeTab, setActiveTab] = useState<TabId>(() => tabFromHash());
  const demoMode = useMemo(() => new URLSearchParams(window.location.search).get('demo') === '1', []);

  useEffect(() => {
    const syncFromHash = () => setActiveTab(tabFromHash());
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    if (!window.location.hash) {
      const url = new URL(window.location.href);
      url.hash = 'overview';
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const onTabChange = (id: string) => {
    const next = id as TabId;
    setActiveTab(next);
    window.location.hash = next;
  };

  return (
    <MotionConfig reducedMotion="user">
      <DemoStoreProvider demoMode={demoMode}>
        <Layout>
          <div className="app-container">
            <Tabs tabs={tabs} activeTab={activeTab} onTabChange={onTabChange} />

            <div style={{ width: '100%' }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: motionDurations.page, ease: MOTION_EASE_SOFT }}
                >
                  {activeTab === 'overview' && <Overview />}
                  {activeTab === 'history' && <History />}
                  {activeTab === 'summary' && <Summary />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Layout>
      </DemoStoreProvider>
    </MotionConfig>
  );
}

export default App;
