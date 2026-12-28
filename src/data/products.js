export const OWNER = 'amirx011';
export const SITE_ORIGIN = 'https://amirx011.github.io';
export const SITE_URL = `${SITE_ORIGIN}/Root-Store/`;
export const GITHUB_PROFILE = `https://github.com/${OWNER}`;
export const SITE_REPO = `https://github.com/${OWNER}/Root-Store`;

/**
 * The catalogue is intentionally ordered by hand: the two featured apps are
 * the flagships, the two compact cards are desktop essentials.
 */
export const PRODUCTS = [
  {
    id: 'darky-android',
    repo: 'Darky-Android',
    name: 'Darky for Android',
    filterLabel: 'Darky Android',
    accent: '#8fa8ff',
    tone: 'blue',
    featured: true,
    span: 'wide',
    releaseLimit: 6,
    category: {
      en: 'Terminal · Linux environment',
      fa: 'ترمینال · محیط لینوکس',
    },
    tagline: {
      en: 'A full Linux environment, built for Android.',
      fa: 'یک محیط کامل لینوکس، ساخته‌شده برای اندروید.',
    },
    description: {
      en: 'A native Rust terminal with Debian 13 (trixie) bundled. No root, no PC: tabs, split panes, SSH/SFTP, BiDi text and real apt packages in your pocket.',
      fa: 'ترمینالی بومی با Rust و دبیان ۱۳ (trixie) همراه. بدون روت و بدون کامپیوتر: تب، پنجره‌های تقسیم‌شده، SSH/SFTP، متن راست‌به‌چپ و بسته‌های واقعی apt در جیب شما.',
    },
    features: [
      { en: 'Debian 13 · proot', fa: 'دبیان ۱۳ · proot' },
      { en: 'Native Rust + wgpu', fa: 'بومی با Rust + wgpu' },
      { en: 'No root required', fa: 'بدون نیاز به روت' },
    ],
    platforms: ['Android'],
    requirements: {
      en: 'Android 8.0+ · arm64-v8a / x86_64',
      fa: 'اندروید ۸٫۰ به بالا · arm64-v8a / x86_64',
    },
    license: 'GPL-3.0-or-later',
    icon: 'images/icon-darky-android.webp',
    media: 'images/darky-android-banner.webp',
    mediaAlt: {
      en: 'Darky for Android poster with two phones showing a Debian 13 terminal and the command palette',
      fa: 'پوستر Darky برای اندروید با دو گوشی که یک ترمینال دبیان ۱۳ و پالت فرمان را نشان می‌دهند',
    },
  },
  {
    id: 'infinit',
    repo: 'infinit',
    name: 'infinit',
    filterLabel: 'infinit',
    accent: '#6f8cff',
    tone: 'indigo',
    featured: true,
    span: 'narrow',
    releaseLimit: 6,
    category: {
      en: 'Math workbench',
      fa: 'کارگاه ریاضی',
    },
    tagline: {
      en: 'Exact answers. Every step.',
      fa: 'پاسخ‌های دقیق. همهٔ مراحل.',
    },
    description: {
      en: 'An offline workbench for differential equations, calculus and linear algebra. Symbolic solutions, steps, graphs and an on-device formula scanner on Linux, Windows and Android.',
      fa: 'کارگاه آفلاین برای معادلات دیفرانسیل، حساب دیفرانسیل و انتگرال و جبر خطی. جواب‌های نمادین، مراحل حل، نمودار و اسکنر فرمول روی دستگاه برای لینوکس، ویندوز و اندروید.',
    },
    features: [
      { en: 'Exact C++17 engine', fa: 'موتور دقیق C++17' },
      { en: 'Scanner runs on-device', fa: 'اسکنر روی دستگاه' },
      { en: 'Six languages', fa: 'شش زبان' },
    ],
    platforms: ['Linux', 'Windows', 'Android'],
    requirements: {
      en: 'Linux x64 · Windows 64-bit · Android 7.0+',
      fa: 'لینوکس x64 · ویندوز ۶۴بیتی · اندروید ۷٫۰ به بالا',
    },
    license: 'Apache-2.0',
    icon: 'images/icon-infinit.webp',
    media: 'images/infinit-overview.webp',
    mediaAlt: {
      en: 'infinit workbench showing an exact differential equation solution on desktop and phone',
      fa: 'کارگاه infinit که حل دقیق یک معادلهٔ دیفرانسیل را روی دسکتاپ و گوشی نشان می‌دهد',
    },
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
    category: {
      en: 'Terminal · Linux desktop',
      fa: 'ترمینال · دسکتاپ لینوکس',
    },
    tagline: {
      en: 'A native terminal for Linux. Fast, focused, yours.',
      fa: 'ترمینالی بومی برای لینوکس. سریع، متمرکز، از آنِ خودت.',
    },
    description: {
      en: 'GPU-accelerated Rust terminal with tabs, split panes, a command palette, twelve themes and English/Persian RTL. No Electron, no WebView.',
      fa: 'ترمینال Rust با شتاب GPU، تب‌ها، پنجره‌های تقسیم‌شده، پالت فرمان، دوازده تم و رابط انگلیسی/فارسی راست‌به‌چپ. بدون Electron و WebView.',
    },
    features: [
      { en: 'wgpu renderer', fa: 'رندر wgpu' },
      { en: '12 themes', fa: '۱۲ تم' },
      { en: 'English · فارسی · RTL', fa: 'انگلیسی · فارسی · RTL' },
    ],
    platforms: ['Linux'],
    requirements: {
      en: 'Linux x86_64 / aarch64',
      fa: 'لینوکس x86_64 / aarch64',
    },
    license: 'GPL-3.0-or-later',
    icon: 'images/icon-darky.webp',
    media: 'images/darky-desktop.webp',
    mediaAlt: {
      en: 'Darky terminal window on Linux running a cargo build and git log',
      fa: 'پنجرهٔ ترمینال Darky روی لینوکس در حال اجرای cargo build و git log',
    },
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
    category: {
      en: 'Login greeter · Linux',
      fa: 'صفحهٔ ورود · لینوکس',
    },
    tagline: {
      en: 'A softer face for your login screen.',
      fa: 'چهره‌ای نرم‌تر برای صفحهٔ ورود.',
    },
    description: {
      en: 'A standalone PySide6 greeter for Plasma Login Manager: stacked two-tone clock, wallpaper-matched accent, user and session pickers, and optional fingerprint login.',
      fa: 'گریتر مستقل PySide6 برای Plasma Login Manager: ساعت دو‌رنگِ روی‌هم، رنگ هماهنگ با تصویر زمینه، انتخابگر کاربر و نشست، و ورود اختیاری با اثر انگشت.',
    },
    features: [
      { en: 'PySide6 + QML', fa: 'PySide6 + QML' },
      { en: 'Fingerprint login', fa: 'ورود با اثر انگشت' },
      { en: 'Plasma Login Manager', fa: 'Plasma Login Manager' },
    ],
    platforms: ['Linux'],
    requirements: {
      en: 'Plasma Login Manager · Python 3 · PySide6',
      fa: 'Plasma Login Manager · پایتون ۳ · PySide6',
    },
    license: 'MIT',
    icon: 'images/icon-pixie.webp',
    media: 'pixie',
    mediaAlt: {
      en: 'Illustrative Pixie lock screen with a two-tone stacked clock over a green forest wallpaper',
      fa: 'نمای شماتیک صفحهٔ قفل Pixie با ساعت دو‌رنگِ روی‌هم روی تصویر زمینهٔ جنگلی سبز',
    },
  },
];

export const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((product) => [product.id, product]));
