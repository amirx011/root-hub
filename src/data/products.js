export const OWNER = 'amirx011';
export const SITE_ORIGIN = 'https://amirx011.github.io';
export const SITE_URL = `${SITE_ORIGIN}/root-hub/`;
export const GITHUB_PROFILE = `https://github.com/${OWNER}`;
export const SITE_REPO = `https://github.com/${OWNER}/root-hub`;

/**
 * The catalogue is intentionally ordered by hand: infinit is showcased
 * full-width first, with Darky for Linux and Darky for Android side by side
 * below it. Release data (versions, dates, files, notes) comes live from
 * GitHub; copy here is the store's own editorial description of each app.
 */
export const PRODUCTS = [

  {
    id: 'infinit',
    repo: 'infinit',
    name: 'infinit',
    filterLabel: 'infinit',
    accent: '#6f8cff',
    tone: 'indigo',
    featured: true,
    span: 'full',
    releaseLimit: 1,
    category: 'Symbolic mathematics',
    tagline: 'Exact answers. Every step.',
    description:
      'Type in differential equations, integrals or matrices and get closed-form solutions, each backed by a full derivation, an interactive plot and a correctness check. Handwritten formulas scan straight into the notebook, parsed on the spot.',
    features: ['C++17 engine', 'Notebook & plots', 'Handwriting scanner'],
    platforms: ['Linux', 'Windows', 'Android'],
    requirements: 'Linux x64 · Windows 64-bit · Android 7.0+',
    license: 'Apache-2.0',
    icon: 'images/icon-infinit.webp',
    media: 'images/infinit-overview.webp',
    mediaAlt:
      'infinit workbench showing a worked differential equation on desktop and phone',
  },
  {
    id: 'darky',
    repo: 'Darky',
    name: 'Darky for Linux',
    filterLabel: 'Darky Linux',
    accent: '#dbe4f0',
    tone: 'slate',
    featured: false,
    span: 'wide',
    releaseLimit: 1,
    category: 'Terminal emulator',
    tagline: 'A Linux terminal with nothing in the way.',
    description:
      'Drawn entirely on the GPU in Rust: tabs that follow the shell, split panes, a command palette, scrollback search, a dozen themes across six colour families and careful right-to-left text shaping. No Electron, no WebView.',
    features: ['wgpu canvas', 'Twelve themes', 'BiDi shaping'],
    platforms: ['Linux'],
    requirements: 'Linux x86_64 / aarch64',
    license: 'GPL-3.0-or-later',
    icon: 'images/icon-darky.webp',
    media: 'images/darky-desktop.webp',
    mediaAlt: 'Darky terminal window on Linux running a cargo build and git log',
  },
  {
    id: 'darky-android',
    repo: 'Darky-Android',
    name: 'Darky for Android',
    filterLabel: 'Darky Android',
    accent: '#8fa8ff',
    tone: 'blue',
    featured: true,
    span: 'narrow',
    releaseLimit: 1,
    category: 'Linux environment',
    tagline: 'Debian on Android, without the caveats.',
    description:
      'A native Rust terminal with Debian 13 (trixie) packed inside proot. No root, no PC: tabs, split panes, SSH/SFTP and real apt packages, all on your Android device.',
    features: ['proot containers', 'BiDi & RTL text', 'Keybar shortcuts'],
    platforms: ['Android'],
    requirements: 'Android 8.0+ · arm64-v8a / x86_64',
    license: 'GPL-3.0-or-later',
    icon: 'images/icon-darky-android.webp',
    media: 'images/darky-android-banner.webp',
    mediaAlt:
      'Darky for Android poster with two phones showing a Debian 13 terminal and the command palette',
  },
];

export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((product) => [product.id, product]));
