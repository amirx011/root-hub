import { useI18n } from '../i18n/index.jsx';
import { GITHUB_PROFILE, SITE_REPO } from '../data/products.js';
import { formatNumber } from '../lib/releases.js';
import { ArrowUp, ArrowUpRight, RootMark } from './Icons.jsx';

export function Footer() {
  const { t, lang } = useI18n();
  const year = formatNumber(new Date().getFullYear(), lang, { useGrouping: false });

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <a className="brand" href="#top" aria-label="Root Store — home">
              <RootMark className="brand__mark" size={34} />
              <span className="brand__word" lang="en" dir="ltr">
                Root<span className="brand__word-accent">Store</span>
              </span>
            </a>
            <p>{t('footer.tagline')}</p>
          </div>

          <div className="site-footer__cols">
            <nav aria-labelledby="footer-explore">
              <h2 className="site-footer__heading" id="footer-explore">
                {t('footer.explore')}
              </h2>
              <ul>
                <li>
                  <a href="#apps">{t('nav.apps')}</a>
                </li>
                <li>
                  <a href="#releases">{t('nav.releases')}</a>
                </li>
                <li>
                  <a href="#about">{t('nav.about')}</a>
                </li>
              </ul>
            </nav>

            <nav aria-labelledby="footer-elsewhere">
              <h2 className="site-footer__heading" id="footer-elsewhere">
                {t('footer.elsewhere')}
              </h2>
              <ul>
                <li>
                  <a href={GITHUB_PROFILE} target="_blank" rel="noopener noreferrer">
                    {t('footer.githubProfile')}
                    <ArrowUpRight size={13} />
                  </a>
                </li>
                <li>
                  <a href={SITE_REPO} target="_blank" rel="noopener noreferrer">
                    {t('footer.siteSource')}
                    <ArrowUpRight size={13} />
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>{t('footer.rights', { year })}</p>
          <p className="site-footer__built">
            {t('footer.built')}
            <span aria-hidden="true"> · </span>
            {t('footer.hosted')}
          </p>
          <a className="site-footer__top-link" href="#top">
            {t('footer.top')}
            <ArrowUp size={15} />
          </a>
        </div>
      </div>
    </footer>
  );
}
