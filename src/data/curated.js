/**
 * Hand-written copy for releases whose GitHub notes are only a changelog link.
 * Any tag that is not listed here gets a clean, generated summary at runtime —
 * so a freshly published release still shows up sensibly without a code change.
 */
export const CURATED_RELEASES = {
  'darky-android': {
    'v1.0.0': {
      summary: {
        en: 'The first stable release: a full Debian 13 Linux environment and a native Rust terminal, built for Android without root.',
        fa: 'نخستین نسخهٔ پایدار: محیط کامل لینوکس دبیان ۱۳ و ترمینال بومی Rust، ساخته‌شده برای اندروید و بدون نیاز به روت.',
      },
      highlights: [
        {
          en: 'First stable release of Darky for Android',
          fa: 'نخستین نسخهٔ پایدار Darky برای اندروید',
        },
        {
          en: 'Debian 13 (trixie) with proot — no root required',
          fa: 'دبیان ۱۳ (trixie) با proot — بدون نیاز به روت',
        },
        {
          en: 'Tabs, split panes, SSH/SFTP, BiDi and RTL text',
          fa: 'تب، پنجرهٔ تقسیم‌شده، SSH/SFTP و متن راست‌به‌چپ',
        },
      ],
    },
  },
  infinit: {
    'v1.2': {
      summary: {
        en: 'A fresh build across Linux, Windows and Android, bundling the updated Study Library (site-v1.3.0).',
        fa: 'نسخه‌ای تازه برای لینوکس، ویندوز و اندروید، همراه با کتابخانهٔ مطالعهٔ به‌روزشده (site-v1.3.0).',
      },
      highlights: [
        {
          en: 'Study Library refreshed to site-v1.3.0',
          fa: 'کتابخانهٔ مطالعه به site-v1.3.0 به‌روز شد',
        },
        {
          en: 'Native builds for Linux, Windows and Android',
          fa: 'نسخه‌های بومی برای لینوکس، ویندوز و اندروید',
        },
        {
          en: 'Exact symbolic engine with on-device formula scanner',
          fa: 'موتور نمادین دقیق با اسکنر فرمول روی دستگاه',
        },
      ],
    },
  },
  darky: {
    'v0.4.3': {
      summary: {
        en: 'Polishes the legacy installer and ships 20 Linux packages for x86_64 and aarch64.',
        fa: 'نصب‌کنندهٔ legacy را پرداخت می‌کند و ۲۰ بستهٔ لینوکس برای x86_64 و aarch64 منتشر می‌کند.',
      },
      highlights: [
        {
          en: 'Startup banner moved into the legacy installer',
          fa: 'بنر شروع به نصب‌کنندهٔ legacy منتقل شد',
        },
        {
          en: 'Interactive colour picker is always available',
          fa: 'انتخابگر رنگ تعاملی همیشه در دسترس است',
        },
        {
          en: 'Installers and packages for x86_64 and aarch64',
          fa: 'نصب‌کننده‌ها و بسته‌ها برای x86_64 و aarch64',
        },
      ],
    },
  },
};
