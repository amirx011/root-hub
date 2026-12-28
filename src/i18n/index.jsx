import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { messages } from './messages.js';

const STORAGE_KEY = 'root-store:lang';
const I18nContext = createContext(null);

function getByPath(object, path) {
  return path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);
}

function detectInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'fa') return saved;
  } catch {
    /* localStorage may be blocked; fall through to the browser language. */
  }
  if (typeof navigator !== 'undefined' && /^fa\b/i.test(navigator.language || '')) return 'fa';
  return 'en';
}

function interpolate(template, vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) => (vars[key] ?? `{${key}}`));
}

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(detectInitialLang);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback(
    (key, vars) => {
      const value = getByPath(messages[lang], key) ?? getByPath(messages.en, key) ?? key;
      if (typeof value !== 'string') return value;
      return interpolate(value, vars);
    },
    [lang],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.title = messages[lang].meta.title;

    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', messages[lang].meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', messages[lang].meta.title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute('content', messages[lang].meta.description);
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute('content', lang === 'fa' ? 'fa_IR' : 'en_US');
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, t, isRtl: lang === 'fa', pick: (value) => (value && typeof value === 'object' ? value[lang] ?? value.en : value) }),
    [lang, setLang, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used inside <I18nProvider>');
  return context;
}
