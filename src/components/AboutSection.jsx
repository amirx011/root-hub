import { useI18n } from '../i18n/index.jsx';
import { GITHUB_PROFILE } from '../data/products.js';
import { assetUrl } from '../lib/asset.js';
import { formatNumber } from '../lib/releases.js';
import { ArrowUpRight } from './Icons.jsx';
import { Reveal } from './Reveal.jsx';

function Prompt() {
  return (
    <span className="term__prompt" aria-hidden="true">
      <span className="term__user">amir@root-store</span>
      <span className="term__punct">:</span>
      <span className="term__path">~</span>
      <span className="term__sign">$</span>
    </span>
  );
}

export function AboutSection() {
  const { t, lang } = useI18n();
  const principles = t('about.principles');
  const aboutLines = t('about.aboutLines');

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
          <Reveal className="about__terminal" dir="ltr">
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
              <p className="term__line">
                <Prompt />
                <span className="term__cmd">{t('about.cmdWho')}</span>
              </p>
              <p className="term__out term__out--who">
                <img
                  className="term__avatar"
                  src={assetUrl('images/avatar.webp')}
                  alt=""
                  width="30"
                  height="30"
                />
                <bdi>{t('about.whoOut')}</bdi>
              </p>

              <p className="term__line">
                <Prompt />
                <span className="term__cmd">{t('about.cmdAbout')}</span>
              </p>
              {aboutLines.map((line) => (
                <p className="term__out" dir="auto" key={line}>
                  {line}
                </p>
              ))}

              <p className="term__line">
                <Prompt />
                <span className="term__cmd">{t('about.cmdLs')}</span>
              </p>
              <p className="term__out term__out--accent" dir="ltr">
                {t('about.lsOut')}
              </p>

              <p className="term__line term__line--cursor" aria-hidden="true">
                <Prompt />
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
                  {formatNumber(index + 1, lang, { minimumIntegerDigits: 2 })}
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
