import { useI18n } from '../i18n/index.jsx';
import { Sparkle } from './Icons.jsx';

export function Marquee() {
  const { t } = useI18n();
  const items = t('marquee.items');

  return (
    <div className="marquee">
      <p className="sr-only">{items.join(' · ')}</p>
      <div className="marquee__track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="marquee__group" key={copy}>
            {items.map((item, index) => (
              <span className="marquee__item" key={`${copy}-${index}`}>
                {item}
                <Sparkle className="marquee__star" size={13} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
