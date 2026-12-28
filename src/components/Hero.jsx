import { useI18n } from '../i18n/index.jsx';
import { ArrowDown, ArrowUpRight, RootMark } from './Icons.jsx';

/**
 * The Root Store mark, drawn large: a graph-like neural network (10 nodes,
 * 19 edges) whose lower connections taper into a rooted, tree-like base.
 * Coordinates are authored in a 64-unit grid and scaled inside the emblem.
 */
const GRAPH_EDGES = [
  'M32 12.5 18.5 22 46 22.5 32 12.5',
  'M18.5 22 26.5 34 40 34 46 22.5',
  'M18.5 22 13 45.5',
  'M18.5 22 25 49.5',
  'M46 22.5 51 45.5',
  'M46 22.5 40 49.5',
  'M26.5 34 13 45.5 25 49.5 26.5 34',
  'M26.5 34 40 49.5 51 45.5 40 34',
  'M25 49.5 40 49.5 32 56.5 25 49.5',
];

const GRAPH_FLOW = [
  'M18.5 22 26.5 34 40 34 46 22.5',
  'M18.5 22 13 45.5',
  'M46 22.5 51 45.5',
  'M18.5 22 25 49.5',
  'M46 22.5 40 49.5',
  'M25 49.5 40 49.5 32 56.5',
];

const GRAPH_FACES = [
  'M32 12.5 18.5 22 46 22.5Z',
  'M18.5 22 26.5 34 40 34 46 22.5Z',
  'M18.5 22 26.5 34 13 45.5Z',
  'M46 22.5 40 34 51 45.5Z',
  'M25 49.5 40 49.5 32 56.5Z',
];

const GRAPH_NODES = [
  { x: 32, y: 12.5, r: 1.15, halo: 2.7, blue: false },
  { x: 18.5, y: 22, r: 1.02, halo: 2.5, blue: false },
  { x: 46, y: 22.5, r: 1.02, halo: 2.6, blue: true },
  { x: 26.5, y: 34, r: 0.98, halo: 2.4, blue: false },
  { x: 40, y: 34, r: 0.98, halo: 2.4, blue: false },
  { x: 13, y: 45.5, r: 0.95, halo: 2.4, blue: false },
  { x: 51, y: 45.5, r: 0.95, halo: 2.6, blue: true },
  { x: 25, y: 49.5, r: 0.95, halo: 2.4, blue: false },
  { x: 40, y: 49.5, r: 0.95, halo: 2.4, blue: false },
  { x: 32, y: 56.5, r: 0.9, halo: 2.3, blue: false },
];

function EmblemArt() {
  return (
    <svg
      className="emblem__art"
      viewBox="0 0 520 548"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          id="heroEdge"
          x1="90"
          y1="90"
          x2="440"
          y2="450"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#d8ff6a" />
          <stop offset="0.55" stopColor="#c8f24e" />
          <stop offset="1" stopColor="#8fa8ff" />
        </linearGradient>
        <linearGradient id="heroFace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c8f24e" stopOpacity="0.16" />
          <stop offset="1" stopColor="#8fa8ff" stopOpacity="0.05" />
        </linearGradient>
        <radialGradient id="heroGlowA" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#c8f24e" stopOpacity="0.4" />
          <stop offset="1" stopColor="#c8f24e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="heroGlowB" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#8fa8ff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#8fa8ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Orbit rings */}
      <g className="emblem__ring emblem__ring--a">
        <circle cx="270" cy="256" r="212" stroke="rgba(236,244,228,0.09)" strokeWidth="1" strokeDasharray="2 9" />
        <circle cx="482" cy="256" r="3.5" fill="#c8f24e" opacity="0.75" />
        <circle cx="270" cy="44" r="2.5" fill="#c8f24e" opacity="0.45" />
      </g>
      <g className="emblem__ring emblem__ring--b">
        <circle
          cx="270"
          cy="256"
          r="184"
          stroke="rgba(143,168,255,0.17)"
          strokeWidth="1"
          strokeDasharray="34 16 4 16"
        />
        <circle cx="86" cy="256" r="2.5" fill="#8fa8ff" opacity="0.8" />
      </g>
      <circle cx="270" cy="256" r="236" stroke="rgba(236,244,228,0.05)" strokeWidth="1" />

      {/* Soft glows behind the graph */}
      <circle cx="120" cy="370" r="120" fill="url(#heroGlowA)" opacity="0.7" />
      <circle cx="420" cy="370" r="130" fill="url(#heroGlowB)" opacity="0.65" />

      {/* Graph-like neural network */}
      <g transform="translate(33.2 8.7) scale(7.4)">
        <g fill="url(#heroFace)" opacity="0.5">
          {GRAPH_FACES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        <g
          stroke="url(#heroEdge)"
          strokeWidth="0.24"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.86"
        >
          {GRAPH_EDGES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        <g
          className="emblem__flow"
          fill="none"
          stroke="#d8ff6a"
          strokeWidth="0.34"
          strokeLinecap="round"
          strokeDasharray="0.7 8.5"
          opacity="0.9"
        >
          {GRAPH_FLOW.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        <g fill="#c8f24e" opacity="0.16">
          {GRAPH_NODES.filter((node) => !node.blue).map((node, index) => (
            <circle
              key={`h-${node.x}-${node.y}`}
              className="emblem__halo"
              style={{ '--pulse-delay': `${index * 0.85}s` }}
              cx={node.x}
              cy={node.y}
              r={node.halo}
            />
          ))}
        </g>
        <g fill="#8fa8ff" opacity="0.2">
          {GRAPH_NODES.filter((node) => node.blue).map((node, index) => (
            <circle
              key={`hb-${node.x}-${node.y}`}
              className="emblem__halo"
              style={{ '--pulse-delay': `${1.4 + index * 1.15}s` }}
              cx={node.x}
              cy={node.y}
              r={node.halo + 0.1}
            />
          ))}
        </g>

        <g fill="#d8ff6a">
          {GRAPH_NODES.filter((node) => !node.blue).map((node) => (
            <circle key={`n-${node.x}-${node.y}`} cx={node.x} cy={node.y} r={node.r} />
          ))}
        </g>
        <g fill="#b9caff">
          {GRAPH_NODES.filter((node) => node.blue).map((node) => (
            <circle key={`nb-${node.x}-${node.y}`} cx={node.x} cy={node.y} r={node.r} />
          ))}
        </g>
      </g>

      {/* Ambient particles */}
      <g fill="#c8f24e">
        <circle
          className="emblem__mote"
          style={{ '--mote-delay': '0s' }}
          cx="86"
          cy="128"
          r="2"
          opacity="0.5"
        />
        <circle
          className="emblem__mote"
          style={{ '--mote-delay': '1.7s' }}
          cx="438"
          cy="96"
          r="1.6"
          opacity="0.45"
        />
        <circle
          className="emblem__mote"
          style={{ '--mote-delay': '3.1s' }}
          cx="454"
          cy="400"
          r="2"
          opacity="0.4"
        />
        <circle
          className="emblem__mote"
          style={{ '--mote-delay': '4.4s' }}
          cx="70"
          cy="360"
          r="1.5"
          opacity="0.35"
        />
      </g>
      <g fill="#8fa8ff">
        <circle
          className="emblem__mote"
          style={{ '--mote-delay': '2.3s' }}
          cx="112"
          cy="470"
          r="1.8"
          opacity="0.55"
        />
        <circle
          className="emblem__mote"
          style={{ '--mote-delay': '5.2s' }}
          cx="430"
          cy="470"
          r="1.4"
          opacity="0.5"
        />
      </g>
    </svg>
  );
}

export function Hero() {
  const { t } = useI18n();

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__backdrop" aria-hidden="true" />
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow hero-enter" style={{ '--enter-delay': '40ms' }}>
            <span className="eyebrow__dot" aria-hidden="true" />
            {t('hero.eyebrow')}
          </p>

          <h1 className="hero__title hero-enter" id="hero-title" style={{ '--enter-delay': '120ms' }}>
            <span className="hero__line">{t('hero.titleBefore')}</span>
            <span className="hero__line">
              {t('hero.titleMiddle')} <em className="hero__accent">{t('hero.titleAccent')}</em>
            </span>
          </h1>

          <p className="hero__lead hero-enter" style={{ '--enter-delay': '200ms' }}>
            {t('hero.lead')}
          </p>

          <div className="hero__actions hero-enter" style={{ '--enter-delay': '280ms' }}>
            <a className="btn btn--primary" href="#apps">
              {t('hero.primary')}
              <ArrowDown size={18} />
            </a>
            <a className="btn btn--ghost" href="#releases">
              {t('hero.secondary')}
              <ArrowUpRight size={17} />
            </a>
          </div>

          <ul className="hero__stats hero-enter" style={{ '--enter-delay': '360ms' }}>
            {t('hero.stats').map((stat) => (
              <li className="hero__stat" key={stat.label}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="hero__visual hero-enter" style={{ '--enter-delay': '220ms' }}>
          <div className="hero-stage">
            <div className="hero-emblem" role="img" aria-label={t('hero.visualLabel')}>
              <div className="hero-emblem__canvas">
                <EmblemArt />

                <span className="hero-crop hero-crop--1" aria-hidden="true" />
                <span className="hero-crop hero-crop--2" aria-hidden="true" />
                <span className="hero-crop hero-crop--3" aria-hidden="true" />
                <span className="hero-crop hero-crop--4" aria-hidden="true" />

                <span className="hero-emblem__fig" aria-hidden="true">
                  <strong>FIG. 01</strong> — {t('hero.figLabel')}
                </span>
                <span className="hero-emblem__vtag" aria-hidden="true">
                  ROOT_STORE / 2026
                </span>
              </div>

              <div className="hero-emblem__foot" aria-hidden="true">
                <span className="hero-emblem__sys">
                  <span className="pulse-dot" />
                  root@store
                </span>
                <span className="hero-emblem__traits">{t('hero.traits')}</span>
              </div>
            </div>

            <div className="hero-pill">
              <RootMark size={36} />
              <div className="hero-pill__text">
                <span className="hero-pill__label">{t('hero.pillLabel')}</span>
                <strong>Root Store</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
