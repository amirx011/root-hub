import { useCallback, useEffect, useState } from 'react';
import { useI18n } from './i18n/index.jsx';
import { useReleaseFeed } from './hooks/useReleaseFeed.js';
import { useReleaseNotifications } from './hooks/useReleaseNotifications.js';
import { releaseKey } from './lib/releases.js';
import { Header } from './components/Header.jsx';
import { SignalBar } from './components/SignalBar.jsx';
import { Hero } from './components/Hero.jsx';
import { Marquee } from './components/Marquee.jsx';
import { AppsSection } from './components/AppsSection.jsx';
import { ReleasesSection } from './components/ReleasesSection.jsx';
import { AboutSection } from './components/AboutSection.jsx';
import { Footer } from './components/Footer.jsx';
import { DownloadDialog } from './components/DownloadDialog.jsx';
import { SearchDialog } from './components/SearchDialog.jsx';
import { NotificationsDialog } from './components/NotificationsDialog.jsx';
import { ReleaseToast } from './components/ReleaseToast.jsx';

export default function App() {
  const { t } = useI18n();
  const releaseFeed = useReleaseFeed();
  const { unread, acknowledge } = useReleaseNotifications(releaseFeed.releases);
  const [download, setDownload] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifications, setNotifications] = useState({
    open: false,
    focusKey: null,
    newKeys: [],
  });

  const openDownload = useCallback((productId, tag) => {
    setDownload({ productId, tag });
  }, []);

  const closeDownload = useCallback(() => setDownload(null), []);

  const openNotifications = useCallback(
    (focusKey = null) => {
      const newKeys = unread.map(releaseKey);
      acknowledge();
      setNotifications({ open: true, focusKey, newKeys });
    },
    [unread, acknowledge],
  );

  const closeNotifications = useCallback(() => {
    setNotifications({ open: false, focusKey: null, newKeys: [] });
  }, []);

  const openDownloadFromNotifications = useCallback((productId, tag) => {
    setNotifications({ open: false, focusKey: null, newKeys: [] });
    setDownload({ productId, tag });
  }, []);

  const openReleaseFromSearch = useCallback(
    (key) => {
      setSearchOpen(false);
      openNotifications(key);
    },
    [openNotifications],
  );

  useEffect(() => {
    if (!notifications.open || unread.length === 0) return;
    const keys = unread.map(releaseKey);
    setNotifications((previous) => ({
      ...previous,
      newKeys: [...new Set([...previous.newKeys, ...keys])],
    }));
    acknowledge();
  }, [notifications.open, unread, acknowledge]);

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      const shortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      const slash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !typing;
      if (!shortcut && !slash) return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      setSearchOpen(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="app" id="top">
      <a className="skip-link" href="#main">
        {t('a11y.skip')}
      </a>

      <SignalBar releases={releaseFeed.releases} />
      <Header
        unreadCount={unread.length}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenNotifications={() => openNotifications()}
      />

      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <AppsSection feed={releaseFeed.feed} onDownload={openDownload} />
        <ReleasesSection data={releaseFeed} onDownload={openDownload} />
        <AboutSection feed={releaseFeed.feed} />
      </main>

      <Footer />

      <ReleaseToast unread={unread} onOpen={openNotifications} onDismiss={acknowledge} />

      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        releases={releaseFeed.releases}
        onOpenRelease={openReleaseFromSearch}
      />

      <NotificationsDialog
        open={notifications.open}
        focusKey={notifications.focusKey}
        newKeys={notifications.newKeys}
        data={releaseFeed}
        onDownload={openDownloadFromNotifications}
        onClose={closeNotifications}
      />

      <DownloadDialog open={download} feed={releaseFeed.feed} onClose={closeDownload} />
    </div>
  );
}
