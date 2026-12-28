import { useEffect, useState } from 'react';
import { useI18n } from '../i18n/index.jsx';
import { GITHUB_PROFILE } from '../data/products.js';
import { formatNumber } from '../lib/releases.js';
import { Close, Github, Menu, RootMark } from './Icons.jsx';

const SECTIONS = [
  { id: 'apps', href: '#apps', key: 'nav.apps' },
  { id: 'releases', href: '#releases', key: 'nav.releases' },
  { id: 'about', href: '#about', key: 'nav.about' },
];

export function Header() {
  const { t, lang, setLang } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const elements = SECTIONS.map((section) => document.getElementById(section.id)).filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.01, 0.15, 0.4, 0.7] },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const media = window.matchMedia('(min-width: 901px)');
    const onBreakpoint = (event) => {
      if (event.matches) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    media.addEventListener('change', onBreakpoint);
    document.body.classList.add('has-menu');
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      media.removeEventListener('change', onBreakpoint);
      document.body.classList.remove('has-menu');
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}`}>
      <div className="container site-header__inner">
        <a className="brand" href="#top" onClick={closeMenu} aria-label="Root Store — home">
          <RootMark className="brand__mark" size={34} />
          <span className="brand__word" lang="en" dir="ltr">
            Root<span className="brand__word-accent">Store</span>
          </span>
        </a>

        <nav className="site-nav" aria-label={t('nav.primary')}>
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={section.href}
              className={`site-nav__link${active === section.id ? ' is-active' : ''}`}
              aria-current={active === section.id ? 'location' : undefined}
            >
              {t(section.key)}
            </a>
          ))}
        </nav>

        <div className="site-header__actions">
          <div className="lang-switch" role="group" aria-label={t('a11y.switchLang')}>
            <button
              type="button"
              className={lang === 'en' ? 'is-active' : ''}
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              lang="en"
            >
              EN
            </button>
            <button
              type="button"
              className={lang === 'fa' ? 'is-active' : ''}
              aria-pressed={lang === 'fa'}
              onClick={() => setLang('fa')}
              lang="fa"
            >
              فا
            </button>
          </div>

          <a
            className="icon-button header__github"
            href={GITHUB_PROFILE}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('a11y.openGithub')}
            title={t('a11y.openGithub')}
          >
            <Github size={18} />
          </a>

          <button
            type="button"
            className="icon-button menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? t('nav.close') : t('nav.menu')}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <Close size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-nav" id="mobile-navigation">
          <nav className="mobile-nav__panel" aria-label={t('nav.primary')}>
            {SECTIONS.map((section, index) => (
              <a
                key={section.id}
                href={section.href}
                className="mobile-nav__link"
                onClick={closeMenu}
                style={{ '--i': index }}
              >
                <span className="mobile-nav__index">
                  {formatNumber(index + 1, lang, { minimumIntegerDigits: 2 })}
                </span>
                <span>{t(section.key)}</span>
              </a>
            ))}
            <a
              className="mobile-nav__link mobile-nav__link--external"
              href={GITHUB_PROFILE}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              style={{ '--i': SECTIONS.length }}
            >
              <span className="mobile-nav__index">
                <Github size={17} />
              </span>
              <span>{t('a11y.openGithub')}</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
