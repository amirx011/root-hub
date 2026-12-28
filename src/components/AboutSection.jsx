import { useI18n } from '../i18n/index.jsx';
import { GITHUB_PROFILE, PRODUCTS } from '../data/products.js';
import { formatNumber, latestForProduct, prettyVersion } from '../lib/releases.js';
import { ArrowUpRight } from './Icons.jsx';
import { Reveal } from './Reveal.jsx';

function Prompt({ user }) {
  return (
    <span className="term__prompt" aria-hidden="true">
      <span className="term__user">{user}</span>
      <span className="term__punct">:</span>
      <span className="term__path">~</span>
      <span className="term__sign">$</span>
    </span>
  );
}

export function AboutSection({ feed }) {
  const { t } = useI18n();
  const principles = t('about.principles');
  const storeLines = t('about.storeLines');
  const promptUser = t('about.promptUser');
  const cmdList = t('about.cmdList');
  const cmdStore = t('about.cmdStore');
  const timing = {
    listLine: 80,
    listType: 120,
    rows: 380,
    storeLine: 660,
    storeType: 700,
    storeOut: 1060,
    cursor: 1220,
  };

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container">
        <Reveal className="section-head">
          <div className="section-head__title">
            <p className="section-index">{t('about.index')}</p>
            <h2 className="section-title" id="about-title">
              {t('about.title')}
            </h2>
          </div>
          <p className="section-head__lead">{t('about.lead')}</p>
        </Reveal>

        <div className="about__grid">
          <Reveal className="about__terminal">
            <div className="terminal__bar">
              <span className="terminal__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="terminal__title">{t('about.terminalTitle')}</span>
              <span className="terminal__shell" aria-hidden="true">
                zsh
              </span>
            </div>

            <div className="terminal__body">
              <p className="term__line" style={{ '--term-delay': `${timing.listLine}ms` }}>
                <Prompt user={promptUser} />
                <span
                  className="term__cmd"
                  style={{ '--chars': cmdList.length, '--type-delay': `${timing.listType}ms` }}
                >
                  {cmdList}
                </span>
              </p>
              {PRODUCTS.map((product, index) => {
                const latest = latestForProduct(feed, product.id);
                return (
                  <p
                    className="term__out term__row"
                    key={product.id}
                    style={{ '--term-delay': `${timing.rows + index * 70}ms` }}
                  >
                    <span className="term__app">{product.id}</span>
                    <span className="term__ver">
                      {latest ? prettyVersion(latest.tag) : t('about.listSource')}
                    </span>
                    <span className="term__platforms">{product.platforms.join(' · ')}</span>
                  </p>
                );
              })}

              <p className="term__line" style={{ '--term-delay': `${timing.storeLine}ms` }}>
                <Prompt user={promptUser} />
                <span
                  className="term__cmd"
                  style={{ '--chars': cmdStore.length, '--type-delay': `${timing.storeType}ms` }}
                >
                  {cmdStore}
                </span>
              </p>
              {storeLines.map((line, index) => (
                <p
                  className="term__out"
                  key={line}
                  style={{ '--term-delay': `${timing.storeOut + index * 70}ms` }}
                >
                  {line}
                </p>
              ))}

              <p
                className="term__line term__line--cursor"
                aria-hidden="true"
                style={{ '--term-delay': `${timing.cursor}ms` }}
              >
                <Prompt user={promptUser} />
                <span className="term__cursor" />
              </p>
            </div>
          </Reveal>

          <div className="about__principles">
            {principles.map((principle, index) => (
              <Reveal
                as="article"
                className="principle"
                key={principle.title}
                delay={index * 80}
              >
                <span className="principle__num" aria-hidden="true">
                  {formatNumber(index + 1, { minimumIntegerDigits: 2 })}
                </span>
                <div className="principle__copy">
                  <h3>{principle.title}</h3>
                  <p>{principle.body}</p>
                </div>
              </Reveal>
            ))}

            <Reveal delay={240}>
              <a
                className="text-link about__more"
                href={GITHUB_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('about.more')}
                <ArrowUpRight size={15} />
              </a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
