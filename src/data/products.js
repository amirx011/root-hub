export const OWNER = 'amirx011';
export const SITE_ORIGIN = 'https://amirx011.github.io';
export const SITE_URL = `${SITE_ORIGIN}/Root-Store/`;
export const GITHUB_PROFILE = `https://github.com/${OWNER}`;
export const SITE_REPO = `https://github.com/${OWNER}/Root-Store`;

/**
 * The catalogue is intentionally ordered by hand: the two featured apps are
 * the flagships, the two compact cards are desktop essentials. Release data
 * (versions, dates, files, notes) comes live from GitHub; copy here is the
 * store's own editorial description of each app.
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
    span: 'wide',
    releaseLimit: 6,
    category: 'Symbolic mathematics',
    tagline: 'Exact answers. Every step.',
    description:
      'A symbolic studio for differential equations, calculus and linear algebra — every result arrives with its full derivation, a live graph and an exactness check, while the camera scanner reads handwritten formulas entirely on your device.',
    features: ['Exact C++17 engine', 'Step-by-step derivations', 'On-device scanner'],
    platforms: ['Linux', 'Windows', 'Android'],
    requirements: 'Linux x64 · Windows 64-bit · Android 7.0+',
    license: 'Apache-2.0',
    icon: 'images/icon-infinit.webp',
    media: 'images/infinit-overview.webp',
    mediaAlt:
      'infinit workbench showing an exact differential equation solution on desktop and phone',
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
    releaseLimit: 6,
    category: 'Terminal · Linux environment',
    tagline: 'A full Linux environment, built for Android.',
    description:
      'A native Rust terminal with Debian 13 (trixie) bundled inside. No root, no PC: tabs, split panes, SSH/SFTP, BiDi text and real apt packages on your Android device.',
    features: ['Debian 13 · proot', 'Native Rust + wgpu', 'No root required'],
    platforms: ['Android'],
    requirements: 'Android 8.0+ · arm64-v8a / x86_64',
    license: 'GPL-3.0-or-later',
    icon: 'images/icon-darky-android.webp',
    media: 'images/darky-android-banner.webp',
    mediaAlt:
      'Darky for Android poster with two phones showing a Debian 13 terminal and the command palette',
  },
  {
    id: 'darky',
    repo: 'Darky',
    name: 'Darky for Linux',
    filterLabel: 'Darky Linux',
    accent: '#dbe4f0',
    tone: 'slate',
    featured: false,
    span: 'half',
    releaseLimit: 6,
    category: 'Terminal · Linux desktop',
    tagline: 'A native terminal for Linux. Fast, focused, yours.',
    description:
      'GPU-accelerated Rust terminal with tabs, split panes, a command palette, twelve themes and full BiDi/RTL text shaping. No Electron, no WebView.',
    features: ['wgpu renderer', '12 themes', 'BiDi · RTL text'],
    platforms: ['Linux'],
    requirements: 'Linux x86_64 / aarch64',
    license: 'GPL-3.0-or-later',
    icon: 'images/icon-darky.webp',
    media: 'images/darky-desktop.webp',
    mediaAlt: 'Darky terminal window on Linux running a cargo build and git log',
  },
  {
    id: 'pixie-plm',
    repo: 'pixie-plm',
    name: 'Pixie PLM',
    filterLabel: 'Pixie PLM',
    accent: '#c8f24e',
    tone: 'lime',
    featured: false,
    span: 'half',
    releaseLimit: 0,
    category: 'Login greeter · Linux',
    tagline: 'A softer face for your login screen.',
    description:
      'A standalone PySide6 greeter for Plasma Login Manager: stacked two-tone clock, wallpaper-matched accent, user and session pickers, and optional fingerprint login.',
    features: ['PySide6 + QML', 'Fingerprint login', 'Plasma Login Manager'],
    platforms: ['Linux'],
    requirements: 'Plasma Login Manager · Python 3 · PySide6',
    license: 'MIT',
    icon: 'images/icon-pixie.webp',
    media: 'pixie',
    mediaAlt:
      'Illustrative Pixie lock screen with a two-tone stacked clock over a green forest wallpaper',
  },
];

export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((product) => [product.id, product]));
