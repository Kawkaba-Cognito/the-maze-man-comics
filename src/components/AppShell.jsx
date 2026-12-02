import React from 'react';
import { KonstaProvider } from 'konsta/react';
import { useApp } from '../context/AppContext';
import { resolveActiveTabId } from './BottomTabBar';
import HomeScreen from './screens/HomeScreen';
import DomainsScreen from './screens/DomainsScreen';
import PuzzlesScreen from './screens/PuzzlesScreen';
import ProfileScreen from './screens/ProfileScreen';
import PaywallModal from './modals/PaywallModal';

/**
 * Block Blast! Full-Screen Arcade Shell:
 * Zero sidebars, zero bottom tab bars, zero SaaS clutter — pure centered
 * Royal Sapphire arcade stage with instant 1-tap play.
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
          {/* 1. Block Blast Home Screen (Logo + Adventure + Classic + More Games) */}
          <div
            id="screen-home"
            className={`ui-screen ${currentTab === 'home' ? 'active' : ''}`}
          >
            <HomeScreen />
          </div>

          {/* 2. Brain Games Grid */}
          <div
            id="screen-domains"
            className={`ui-screen ${currentTab === 'domains' ? 'active' : ''}`}
          >
            <DomainsScreen />
          </div>

          {/* 3. Puzzles Grid */}
          <div
            id="screen-puzzles"
            className={`ui-screen ${currentTab === 'puzzles' ? 'active' : ''}`}
          >
            <PuzzlesScreen />
          </div>

          {/* 4. Stats & Settings */}
          <div
            id="screen-profile"
            className={`ui-screen ${currentTab === 'profile' ? 'active' : ''}`}
          >
            <ProfileScreen />
          </div>
        </div>

        <PaywallModal />
      </div>
    </KonstaProvider>
  );
}
