import React, { Suspense } from 'react';
import { KonstaProvider } from 'konsta/react';
import { useApp } from '../context/AppContext';
import { resolveActiveTabId } from './BottomTabBar';
import HomeScreen from './screens/HomeScreen';
import PaywallModal from './modals/PaywallModal';
import { lazyWithRetry } from '../lib/lazyWithRetry';

const DomainsScreen = lazyWithRetry(() => import('./screens/DomainsScreen'), 'DomainsScreen');
const PuzzlesScreen = lazyWithRetry(() => import('./screens/PuzzlesScreen'), 'PuzzlesScreen');
const ProfileScreen = lazyWithRetry(() => import('./screens/ProfileScreen'), 'ProfileScreen');

function ShellFallback() {
  return (
    <div className="bb-fullscreen-loader">
      <div className="bb-loader-cubes" aria-hidden="true">
        <span style={{ background: '#FF4A5B' }} />
        <span style={{ background: '#FFB81C' }} />
        <span style={{ background: '#22C8FF' }} />
        <span style={{ background: '#2CE66B' }} />
      </div>
    </div>
  );
}

/**
 * NAYZAK GAMES Full-Screen Arcade Shell:
 * Renders ONLY the active screen and lazy-loads secondary screens so first
 * paint stays fast and lightweight.
 */
export default function AppShell() {
  const { activeTab, appTheme, currentLang } = useApp();
  const currentTab = resolveActiveTabId(activeTab);
  const isDark = appTheme === 'dark';
  const isAr = currentLang === 'ar';

  return (
    <KonstaProvider theme="ios" dark={isDark}>
      <div className={`k-ios bb-arcade-root${isDark ? ' dark' : ''}`} dir={isAr ? 'rtl' : 'ltr'}>
        <div id="ui-shell" className="bb-shell-fullscreen">
          {currentTab === 'home' && (
            <div id="screen-home" className="ui-screen active">
              <HomeScreen />
            </div>
          )}

          {currentTab === 'domains' && (
            <div id="screen-domains" className="ui-screen active">
              <Suspense fallback={<ShellFallback />}>
                <DomainsScreen />
              </Suspense>
            </div>
          )}

          {currentTab === 'puzzles' && (
            <div id="screen-puzzles" className="ui-screen active">
              <Suspense fallback={<ShellFallback />}>
                <PuzzlesScreen />
              </Suspense>
            </div>
          )}

          {currentTab === 'profile' && (
            <div id="screen-profile" className="ui-screen active">
              <Suspense fallback={<ShellFallback />}>
                <ProfileScreen />
              </Suspense>
            </div>
          )}
        </div>

        <PaywallModal />
      </div>
    </KonstaProvider>
  );
}
