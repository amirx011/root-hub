import { messages } from './messages.js';

function getByPath(object, path) {
  return path.split('.').reduce((value, key) => (value == null ? undefined : value[key]), object);
}

function interpolate(template, vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) => (vars[key] ?? `{${key}}`));
}

export function t(key, vars) {
  const value = getByPath(messages, key);
  if (value == null) return key;
  if (typeof value !== 'string') return value;
  return interpolate(value, vars);
}

export function useI18n() {
  return { t };
}
