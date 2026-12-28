import { useCallback, useState } from 'react';
import { I18nProvider, useI18n } from './i18n/index.jsx';
import { useReleaseFeed } from './hooks/useReleaseFeed.js';
import { Header } from './components/Header.jsx';
import { SignalBar } from './components/SignalBar.jsx';
import { Hero } from './components/Hero.jsx';
import { Marquee } from './components/Marquee.jsx';
import { AppsSection } from './components/AppsSection.jsx';
import { ReleasesSection } from './components/ReleasesSection.jsx';
import { AboutSection } from './components/AboutSection.jsx';
import { Footer } from './components/Footer.jsx';
import { DownloadDialog } from './components/DownloadDialog.jsx';

function RootStore() {
  const { t } = useI18n();
  const releaseFeed = useReleaseFeed();
  const [download, setDownload] = useState(null);

  const openDownload = useCallback((productId, tag) => {
    setDownload({ productId, tag });
  }, []);

  const closeDownload = useCallback(() => setDownload(null), []);

  return (
    <div className="app" id="top">
      <a className="skip-link" href="#main">
        {t('a11y.skip')}
      </a>

      <SignalBar releases={releaseFeed.releases} />
      <Header />

      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <AppsSection feed={releaseFeed.feed} onDownload={openDownload} />
        <ReleasesSection data={releaseFeed} onDownload={openDownload} />
        <AboutSection />
      </main>

      <Footer />

      <DownloadDialog open={download} feed={releaseFeed.feed} onClose={closeDownload} />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <RootStore />
    </I18nProvider>
  );
}
