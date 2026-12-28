export function assetUrl(path = '') {
  return `${import.meta.env.BASE_URL}${String(path).replace(/^\//, '')}`;
}

export function repoUrl(repo) {
  return `https://github.com/amirx011/${repo}`;
}
