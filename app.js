/* TransitTrip PWA — 完整移植自 iOS SwiftUI TransitTrip */
(() => {
  'use strict';

  const STORAGE_KEY = 'transittrip_state_v1';
  const STORAGE_BACKUP_KEY = 'transittrip_state_v1_backup';
  const IDB_NAME = 'TransitTripStorage';
  const IDB_STORE = 'kv';
  const IDB_STATE_KEY = 'state_v1';
  const GEOCACHE_KEY = 'transittrip_geocache_v1';
  const GEMINI_KEY_STORAGE = 'transittrip_gemini_key_v1';
  const MAP_CONFIG_STORAGE = 'transittrip_map_config_v1';
  const APP_VERSION = 'v1.16';
  const APP_BUILD_TIME = '2026/12/03 20:35';

  const FONT_OPTIONS = [
    { key: 'system', label: '系統預設', sub: 'iOS / 系統原生字體', previewFamily: 'var(--font-system)', fullFamily: '' },
    { key: 'chenyuluoyan', label: '辰宇落雁體', sub: '溫柔手寫細體', previewFamily: '"ChenYuluoyanPreview", var(--font-system)', fullFamily: 'ChenYuluoyan' },
    { key: 'iansui', label: '芫荽體', sub: '清新硬筆楷體', previewFamily: '"IansuiPreview", var(--font-system)', fullFamily: 'Iansui' },
    { key: 'lxgw-wenkai', label: '霞鶩文楷等寬', sub: '雅致等寬文青楷體', previewFamily: '"LXGWWenKaiMonoTCPreview", var(--font-system)', fullFamily: 'LXGWWenKaiMonoTC' },
    { key: 'maoken', label: '貓啃什錦黑', sub: '圓潤復古可愛黑體', previewFamily: '"MaokenAssortedSansTCPreview", var(--font-system)', fullFamily: 'MaokenAssortedSansTC' },
    { key: 'yozai', label: '悠哉體', sub: '輕鬆自在手寫風', previewFamily: '"YozaiPreview", var(--font-system)', fullFamily: 'Yozai' },
  ];

  const DEFAULT_PACKING_CATEGORIES = [
    { name: '重要物品', icon: 'badgeCheck' },
    { name: '衣物', icon: 'shirt' },
    { name: '盥洗/清潔', icon: 'droplet' },
    { name: '化妝/保養', icon: 'sparkles' },
    { name: '個人用品', icon: 'userCircle' },
    { name: '3C用品', icon: 'bolt' },
    { name: '飛機用品', icon: 'airplane' },
    { name: '其他', icon: 'tag' },
  ];

  const DEFAULT_PACKING_LOCATIONS = [
    { name: '隨身包', icon: 'pouch' },
    { name: '行李袋', icon: 'bag' },
    { name: '盥洗包', icon: 'droplet' },
    { name: '化妝包', icon: 'sparkles' },
    { name: '證件/文件', icon: 'fileText' },
    { name: '其他', icon: 'tag' },
  ];

  const DAY_PALETTE = [
    '#3E5870', // D1 霧紺藍
    '#A45C3E', // D2 陶土棕
    '#3C736B', // D3 鼠尾草青
    '#8F7738', // D4 古銅芥末
    '#6A5C87', // D5 煙燻紫
    '#A66E78', // D6 乾燥玫瑰
    '#5B7052', // D7 苔蘚綠
  ];

  const STOP_CATEGORIES = [
    { key: '機場', icon: 'airplane' },
    { key: '火車/轉運', icon: 'tram' },
    { key: '餐廳', icon: 'forkKnife' },
    { key: '景點', icon: 'camera' },
    { key: '住宿', icon: 'bed' },
    { key: '地點', icon: 'mappin' },
    { key: '其他', icon: 'ellipsis' },
  ];

  const APPEARANCES = [
    { key: 'system', label: '跟隨系統' },
    { key: 'light', label: '淺色' },
    { key: 'dark', label: '深色' },
  ];

  const TABS = [
    { key: 'home', label: '首頁', icon: 'sunrise' },
    { key: 'trips', label: '行程', icon: 'suitcase' },
    { key: 'packing', label: '行李', icon: 'checklist' },
    { key: 'profile', label: '個人', icon: 'person' },
  ];

  const ICONS = {
    sunrise: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4M4.93 10.93l2.83 2.83M2 18h20M19.07 10.93l-2.83 2.83M6 18a6 6 0 0 1 12 0"/><path d="M8 22h8"/></svg>',
    suitcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M8 7v13M16 7v13"/></svg>',
    checklist: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.5 1.5L7 5M3.5 12l1.5 1.5L7 11M3.5 18l1.5 1.5L7 17"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>',
    airplane: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>',
    tram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="14" rx="3"/><path d="M5 11h14M9 15h.01M15 15h.01M8 18l-2 3M16 18l2 3M9 2h6"/></svg>',
    forkKnife: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3v7a3 3 0 0 0 6 0V3M8 3v18M17 3v18M17 3c2.5 1 3 4 3 8h-3"/></svg>',
    camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/></svg>',
    bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v11M21 18v-6a3 3 0 0 0-3-3H8v9M3 15h18"/><circle cx="6.5" cy="11.5" r="1.5"/></svg>',
    mappin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.7-6-10.5a6 6 0 1 1 12 0C18 15.3 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg>',
    ellipsis: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5.5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18.5" cy="12" r="1.8"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 3l5 5-2 2-2-1-4 4 1 4-2 2-3.5-3.5L4 20l4.5-4.5L5 12l2-2 4 1 4-4-1-2 2-2z"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M5 15H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 3h9a1.5 1.5 0 0 1 1.5 1.5V5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1.2 14.3-4-4 1.4-1.4 2.6 2.6 5.4-5.4 1.4 1.4z"/></svg>',
    circle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    chevronLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    chevronUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    infinity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18.2 8a4 4 0 1 1 0 8c-2.5 0-4.4-2.5-6.2-4s-3.7-4-6.2-4a4 4 0 1 0 0 8c2.5 0 4.4-2.5 6.2-4s3.7-4 6.2-4z"/></svg>',
    systemMap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="5" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M6 7.2V12a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v-.8"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5V6.5z"/><path d="M9 4v13.5M15 6.5V20"/></svg>',
    appearance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 16v3a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-3"/></svg>',
    minusCircle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm5 11H7v-2h10z"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 15l-5-5L5 20"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3.5" y="3.5" width="7.2" height="7.2" rx="1.8"/><rect x="13.3" y="3.5" width="7.2" height="7.2" rx="1.8"/><rect x="3.5" y="13.3" width="7.2" height="7.2" rx="1.8"/><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="1.8"/></svg>',
    shirt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 4h7l4 3.5-2.5 3.5-2-1.5V20h-10V9.5L3 11 0.5 7.5 4.5 4h4z" transform="translate(2,0) scale(0.84)"/><path d="M9.5 4a2.5 2.5 0 0 0 5 0"/></svg>',
    badgeCheck: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.4l2.2 1.8 2.8-.2 1.1 2.6 2.5 1.3-.3 2.8 1.5 2.4-1.5 2.4.3 2.8-2.5 1.3-1.1 2.6-2.8-.2L12 21.6l-2.2-1.8-2.8.2-1.1-2.6-2.5-1.3.3-2.8L2.2 12l1.5-2.4-.3-2.8 2.5-1.3L7 2.9l2.8.2L12 2.4zm-1.1 12.6l5-5-1.3-1.3-3.7 3.7-1.7-1.7-1.3 1.3 3 3z"/></svg>',
    droplet: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8C12 2.8 5.5 10.2 5.5 14.8a6.5 6.5 0 1 0 13 0C18.5 10.2 12 2.8 12 2.8z"/></svg>',
    userCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="9.5" r="2.8"/><path d="M7.2 18.2c1.2-2.2 3-3.2 4.8-3.2s3.6 1 4.8 3.2"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.2 2L4.8 13.4h6l-1 8.6 9.4-11.4h-6l0-8.6z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 7V6a4 4 0 0 1 8 0v1h3a1.5 1.5 0 0 1 1.5 1.5v10A2.5 2.5 0 0 1 18 21H6a2.5 2.5 0 0 1-2.5-2.5v-10A1.5 1.5 0 0 1 5 7h3zm2 0h4V6a2 2 0 1 0-4 0v1z"/></svg>',
    pouch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="6" width="16" height="14" rx="3"/><path d="M4 10h16M9.5 6V4.5a2.5 2.5 0 0 1 5 0V6"/><circle cx="12" cy="14" r="1.2" fill="currentColor"/></svg>',
    fileText: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6V3z"/><path d="M14 3v4h4M9 12h6M9 16h4"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.5" r="3"/><path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="16.5" cy="10" r="2.2"/><path d="M15 15c2.2.3 4.5 1.8 4.5 4.5"/></svg>',
    waves: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 2-2"/><path d="M3 13c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 2-2"/><path d="M3 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 2-2"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V4h9l8.6 8.6a2 2 0 0 1 0 .8z"/><circle cx="7.5" cy="8.5" r="1.4" fill="currentColor"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="var(--surface)"/><circle cx="15" cy="17" r="2.2" fill="var(--surface)"/></svg>',
    chevronsUpDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9l5-5 5 5M7 15l5 5 5-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4.5 4.5L19 7"/></svg>',
    typeFont: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/></svg>',
  };

  function iconHtml(name, cls = '') {
    return `<span class="icon ${cls}" aria-hidden="true">${ICONS[name] || ICONS.ellipsis}</span>`;
  }

  function categoryIconName(cat) {
    const found = STOP_CATEGORIES.find((c) => c.key === cat);
    return found ? found.icon : 'ellipsis';
  }

  function dayColor(index) {
    const safe = Math.max(0, Number(index) || 0);
    return DAY_PALETTE[safe % DAY_PALETTE.length];
  }

  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ─── 相片裁切壓縮工具（節省 iPhone 本機空間） ───
  function compressImageDataUrl(src, targetW, targetH, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        const targetRatio = targetW / targetH;
        const srcRatio = img.width / img.height;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.fillStyle = '#F5F1E8';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('無法讀取圖片'));
      img.src = src;
    });
  }

  function compressImageFile(file, targetW, targetH, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        compressImageDataUrl(String(reader.result || ''), targetW, targetH, quality).then(resolve, reject);
      };
      reader.onerror = () => reject(new Error('檔案讀取失敗'));
      reader.readAsDataURL(file);
    });
  }

  // ─── 和紙莫蘭迪插畫風格國旗引擎 + 可選 Gemini AI 生成 ───
  const COUNTRY_ALIASES = {
    '日本': 'JP', 'japan': 'JP', 'jp': 'JP', '日': 'JP',
    '台灣': 'TW', '臺灣': 'TW', 'taiwan': 'TW', 'tw': 'TW', '台': 'TW',
    '韓國': 'KR', '南韓': 'KR', 'korea': 'KR', 'south korea': 'KR', 'kr': 'KR',
    '泰國': 'TH', 'thailand': 'TH', 'th': 'TH',
    '越南': 'VN', 'vietnam': 'VN', 'vn': 'VN',
    '新加坡': 'SG', 'singapore': 'SG', 'sg': 'SG',
    '香港': 'HK', 'hong kong': 'HK', 'hk': 'HK',
    '澳門': 'MO', 'macau': 'MO', 'macao': 'MO', 'mo': 'MO',
    '中國': 'CN', '大陸': 'CN', 'china': 'CN', 'cn': 'CN',
    '美國': 'US', 'usa': 'US', 'united states': 'US', 'us': 'US', 'america': 'US',
    '加拿大': 'CA', 'canada': 'CA', 'ca': 'CA',
    '英國': 'GB', 'uk': 'GB', 'united kingdom': 'GB', 'britain': 'GB', 'gb': 'GB',
    '法國': 'FR', 'france': 'FR', 'fr': 'FR',
    '義大利': 'IT', '意大利': 'IT', 'italy': 'IT', 'it': 'IT',
    '德國': 'DE', 'germany': 'DE', 'de': 'DE',
    '瑞士': 'CH', 'switzerland': 'CH', 'ch': 'CH',
    '西班牙': 'ES', 'spain': 'ES', 'es': 'ES',
    '荷蘭': 'NL', 'netherlands': 'NL', 'holland': 'NL', 'nl': 'NL',
    '奧地利': 'AT', 'austria': 'AT', 'at': 'AT',
    '捷克': 'CZ', 'czech': 'CZ', 'czechia': 'CZ', 'cz': 'CZ',
    '芬蘭': 'FI', 'finland': 'FI', 'fi': 'FI',
    '冰島': 'IS', 'iceland': 'IS', 'is': 'IS',
    '挪威': 'NO', 'norway': 'NO', 'no': 'NO',
    '瑞典': 'SE', 'sweden': 'SE', 'se': 'SE',
    '丹麥': 'DK', 'denmark': 'DK', 'dk': 'DK',
    '澳洲': 'AU', '澳大利亞': 'AU', 'australia': 'AU', 'au': 'AU',
    '紐西蘭': 'NZ', '新西蘭': 'NZ', 'new zealand': 'NZ', 'nz': 'NZ',
    '馬來西亞': 'MY', 'malaysia': 'MY', 'my': 'MY',
    '印尼': 'ID', '印度尼西亞': 'ID', 'indonesia': 'ID', 'id': 'ID',
    '菲律賓': 'PH', 'philippines': 'PH', 'ph': 'PH',
    '土耳其': 'TR', 'turkey': 'TR', 'türkiye': 'TR', 'tr': 'TR',
    '葡萄牙': 'PT', 'portugal': 'PT', 'pt': 'PT',
    '希臘': 'GR', 'greece': 'GR', 'gr': 'GR',
    '印度': 'IN', 'india': 'IN', 'in': 'IN',
    '墨西哥': 'MX', 'mexico': 'MX', 'mx': 'MX',
    '巴西': 'BR', 'brazil': 'BR', 'br': 'BR',
    '埃及': 'EG', 'egypt': 'EG', 'eg': 'EG',
  };

  function normalizeCountryKey(raw) {
    return String(raw || '').trim().toLowerCase();
  }

  function resolveCountryCode(country) {
    const key = normalizeCountryKey(country);
    if (!key) return '';
    if (COUNTRY_ALIASES[key]) return COUNTRY_ALIASES[key];
    for (const [alias, code] of Object.entries(COUNTRY_ALIASES)) {
      if (alias.length >= 2 && key.includes(alias)) return code;
    }
    return '';
  }

  function buildWashiFlagSvg(country) {
    const code = resolveCountryCode(country);
    // 低飽和度日韓系療癒莫蘭迪扁平 2D 色彩（3:2 標準國旗比例 96x64）
    const W = '#FAF5EA'; // 柔和奶油白
    const R = '#BE5C52'; // 低飽和茜紅
    const B = '#445E75'; // 低飽和霧紺藍
    const S = '#5D8199'; // 低飽和粉藍
    const G = '#567A5F'; // 低飽和鼠尾草綠
    const T = '#497A72'; // 低飽和青綠
    const Y = '#D6B463'; // 低飽和暖芥末
    const O = '#CC8456'; // 低飽和陶土橘
    const K = '#383532'; // 低飽和暖炭灰

    let art = '';
    switch (code) {
      case 'JP':
        art = `<rect width="96" height="64" fill="${W}"/><circle cx="48" cy="32" r="17.5" fill="${R}"/>`;
        break;
      case 'TW':
        art = `<rect width="96" height="64" fill="${R}"/><rect width="48" height="32" fill="${B}"/><circle cx="24" cy="16" r="6" fill="${W}"/><g stroke="${W}" stroke-width="1.8" stroke-linecap="round"><line x1="24" y1="5.5" x2="24" y2="8.5"/><line x1="24" y1="23.5" x2="24" y2="26.5"/><line x1="13.5" y1="16" x2="16.5" y2="16"/><line x1="31.5" y1="16" x2="34.5" y2="16"/><line x1="16.6" y1="8.6" x2="18.7" y2="10.7"/><line x1="29.3" y1="21.3" x2="31.4" y2="23.4"/><line x1="31.4" y1="8.6" x2="29.3" y2="10.7"/><line x1="18.7" y1="21.3" x2="16.6" y2="23.4"/></g>`;
        break;
      case 'KR':
        art = `<rect width="96" height="64" fill="${W}"/><circle cx="48" cy="32" r="14.5" fill="${B}"/><path d="M33.5 32a14.5 14.5 0 0 1 29 0a7.25 7.25 0 0 1-14.5 0a7.25 7.25 0 0 0-14.5 0z" fill="${R}"/><g stroke="${K}" stroke-width="2.4" stroke-linecap="round"><line x1="19" y1="20" x2="27" y2="12"/><line x1="22.5" y1="23.5" x2="30.5" y2="15.5"/><line x1="69" y1="12" x2="77" y2="20"/><line x1="65.5" y1="15.5" x2="73.5" y2="23.5"/><line x1="19" y1="44" x2="27" y2="52"/><line x1="22.5" y1="40.5" x2="30.5" y2="48.5"/><line x1="69" y1="52" x2="77" y2="44"/><line x1="65.5" y1="48.5" x2="73.5" y2="40.5"/></g>`;
        break;
      case 'TH':
        art = `<rect width="96" height="64" fill="${W}"/><rect y="0" width="96" height="10.5" fill="${R}"/><rect y="53.5" width="96" height="10.5" fill="${R}"/><rect y="21" width="96" height="22" fill="${B}"/>`;
        break;
      case 'VN':
        art = `<rect width="96" height="64" fill="${R}"/><polygon points="48,14 52.8,28 67.5,28 55.6,36.5 60,50 48,41.6 36,50 40.4,36.5 28.5,28 43.2,28" fill="${Y}"/>`;
        break;
      case 'SG':
        art = `<rect width="96" height="32" fill="${R}"/><rect y="32" width="96" height="32" fill="${W}"/><circle cx="22" cy="16" r="9" fill="${W}"/><circle cx="26" cy="16" r="7.8" fill="${R}"/><circle cx="32" cy="11.5" r="1.7" fill="${W}"/><circle cx="36.5" cy="15" r="1.7" fill="${W}"/><circle cx="34.8" cy="20.5" r="1.7" fill="${W}"/><circle cx="29.2" cy="20.5" r="1.7" fill="${W}"/><circle cx="27.5" cy="15" r="1.7" fill="${W}"/>`;
        break;
      case 'HK':
        art = `<rect width="96" height="64" fill="${R}"/><g fill="${W}" transform="translate(48,32)"><ellipse cy="-11" rx="4.6" ry="8.8"/><ellipse cy="-11" rx="4.6" ry="8.8" transform="rotate(72)"/><ellipse cy="-11" rx="4.6" ry="8.8" transform="rotate(144)"/><ellipse cy="-11" rx="4.6" ry="8.8" transform="rotate(216)"/><ellipse cy="-11" rx="4.6" ry="8.8" transform="rotate(288)"/><circle r="3.2" fill="${R}"/></g>`;
        break;
      case 'MO':
        art = `<rect width="96" height="64" fill="${T}"/><path d="M31 44c8 4.5 26 4.5 34 0c-3.5-9-11.5-13.5-17-20c-5.5 6.5-13.5 11-17 20z" fill="${W}"/><circle cx="48" cy="14.5" r="3" fill="${Y}"/><circle cx="37" cy="19.5" r="2" fill="${Y}"/><circle cx="59" cy="19.5" r="2" fill="${Y}"/>`;
        break;
      case 'CN':
        art = `<rect width="96" height="64" fill="${R}"/><polygon points="20,12 22.8,20 31,20 24.4,24.8 26.8,32.5 20,27.8 13.2,32.5 15.6,24.8 9,20 17.2,20" fill="${Y}"/><circle cx="36" cy="10.5" r="2.2" fill="${Y}"/><circle cx="41" cy="17" r="2.2" fill="${Y}"/><circle cx="40.5" cy="25" r="2.2" fill="${Y}"/><circle cx="35" cy="31" r="2.2" fill="${Y}"/>`;
        break;
      case 'US':
        art = `<rect width="96" height="64" fill="${W}"/><rect y="0" width="96" height="8" fill="${R}"/><rect y="16" width="96" height="8" fill="${R}"/><rect y="32" width="96" height="8" fill="${R}"/><rect y="48" width="96" height="8" fill="${R}"/><rect y="60" width="96" height="4" fill="${R}"/><rect width="42" height="34" fill="${B}"/><g fill="${W}"><circle cx="9" cy="8" r="1.9"/><circle cx="18" cy="8" r="1.9"/><circle cx="27" cy="8" r="1.9"/><circle cx="35" cy="8" r="1.9"/><circle cx="13.5" cy="17" r="1.9"/><circle cx="22.5" cy="17" r="1.9"/><circle cx="31.5" cy="17" r="1.9"/><circle cx="9" cy="26" r="1.9"/><circle cx="18" cy="26" r="1.9"/><circle cx="27" cy="26" r="1.9"/><circle cx="35" cy="26" r="1.9"/></g>`;
        break;
      case 'CA':
        art = `<rect width="96" height="64" fill="${W}"/><rect width="24" height="64" fill="${R}"/><rect x="72" width="24" height="64" fill="${R}"/><path d="M48 15l4 10l8-3l-3 8.5l6.5 3.2l-11 4.5l1.2 5.8h-7.4l1.2-5.8l-11-4.5l6.5-3.2l-3-8.5l8 3z" fill="${R}"/>`;
        break;
      case 'GB':
        art = `<rect width="96" height="64" fill="${B}"/><path d="M0 0L96 64M96 0L0 64" stroke="${W}" stroke-width="12"/><path d="M0 0L96 64M96 0L0 64" stroke="${R}" stroke-width="5.5"/><path d="M48 0V64M0 32H96" stroke="${W}" stroke-width="15"/><path d="M48 0V64M0 32H96" stroke="${R}" stroke-width="8.5"/>`;
        break;
      case 'FR':
        art = `<rect width="32" height="64" fill="${B}"/><rect x="32" width="32" height="64" fill="${W}"/><rect x="64" width="32" height="64" fill="${R}"/>`;
        break;
      case 'IT':
        art = `<rect width="32" height="64" fill="${G}"/><rect x="32" width="32" height="64" fill="${W}"/><rect x="64" width="32" height="64" fill="${R}"/>`;
        break;
      case 'DE':
        art = `<rect width="96" height="21.5" fill="${K}"/><rect y="21.5" width="96" height="21" fill="${R}"/><rect y="42.5" width="96" height="21.5" fill="${Y}"/>`;
        break;
      case 'CH':
        art = `<rect width="96" height="64" fill="${R}"/><rect x="42" y="14" width="12" height="36" rx="2.5" fill="${W}"/><rect x="30" y="26" width="36" height="12" rx="2.5" fill="${W}"/>`;
        break;
      case 'ES':
        art = `<rect width="96" height="16" fill="${R}"/><rect y="16" width="96" height="32" fill="${Y}"/><rect y="48" width="96" height="16" fill="${R}"/><rect x="24" y="24" width="11" height="15" rx="4.5" fill="${R}" opacity="0.88"/>`;
        break;
      case 'NL':
        art = `<rect width="96" height="21.5" fill="${R}"/><rect y="21.5" width="96" height="21" fill="${W}"/><rect y="42.5" width="96" height="21.5" fill="${B}"/>`;
        break;
      case 'AT':
        art = `<rect width="96" height="21.5" fill="${R}"/><rect y="21.5" width="96" height="21" fill="${W}"/><rect y="42.5" width="96" height="21.5" fill="${R}"/>`;
        break;
      case 'CZ':
        art = `<rect width="96" height="32" fill="${W}"/><rect y="32" width="96" height="32" fill="${R}"/><polygon points="0,0 44,32 0,64" fill="${B}"/>`;
        break;
      case 'FI':
        art = `<rect width="96" height="64" fill="${W}"/><rect x="26" width="13" height="64" fill="${B}"/><rect y="25.5" width="96" height="13" fill="${B}"/>`;
        break;
      case 'IS':
        art = `<rect width="96" height="64" fill="${B}"/><rect x="24" width="17" height="64" fill="${W}"/><rect y="23.5" width="96" height="17" fill="${W}"/><rect x="28.5" width="8" height="64" fill="${R}"/><rect y="28" width="96" height="8" fill="${R}"/>`;
        break;
      case 'NO':
        art = `<rect width="96" height="64" fill="${R}"/><rect x="24" width="17" height="64" fill="${W}"/><rect y="23.5" width="96" height="17" fill="${W}"/><rect x="28.5" width="8" height="64" fill="${B}"/><rect y="28" width="96" height="8" fill="${B}"/>`;
        break;
      case 'SE':
        art = `<rect width="96" height="64" fill="${S}"/><rect x="26" width="12" height="64" fill="${Y}"/><rect y="26" width="96" height="12" fill="${Y}"/>`;
        break;
      case 'DK':
        art = `<rect width="96" height="64" fill="${R}"/><rect x="26" width="11" height="64" fill="${W}"/><rect y="26.5" width="96" height="11" fill="${W}"/>`;
        break;
      case 'AU':
        art = `<rect width="96" height="64" fill="${B}"/><path d="M0 0L42 28M42 0L0 28" stroke="${W}" stroke-width="5"/><path d="M21 0V28M0 14H42" stroke="${W}" stroke-width="7.5"/><path d="M21 0V28M0 14H42" stroke="${R}" stroke-width="3.8"/><circle cx="21" cy="46" r="5" fill="${W}"/><circle cx="72" cy="17" r="3" fill="${W}"/><circle cx="62" cy="32" r="2.8" fill="${W}"/><circle cx="80" cy="30" r="2.6" fill="${W}"/><circle cx="71" cy="48" r="3.4" fill="${W}"/>`;
        break;
      case 'NZ':
        art = `<rect width="96" height="64" fill="${B}"/><path d="M0 0L42 28M42 0L0 28" stroke="${W}" stroke-width="5"/><path d="M21 0V28M0 14H42" stroke="${W}" stroke-width="7.5"/><path d="M21 0V28M0 14H42" stroke="${R}" stroke-width="3.8"/><circle cx="72" cy="16" r="3.2" fill="${R}" stroke="${W}" stroke-width="1.4"/><circle cx="62" cy="31" r="2.8" fill="${R}" stroke="${W}" stroke-width="1.4"/><circle cx="81" cy="29" r="2.8" fill="${R}" stroke="${W}" stroke-width="1.4"/><circle cx="71" cy="48" r="3.4" fill="${R}" stroke="${W}" stroke-width="1.4"/>`;
        break;
      case 'MY':
        art = `<rect width="96" height="64" fill="${W}"/><rect y="0" width="96" height="8" fill="${R}"/><rect y="16" width="96" height="8" fill="${R}"/><rect y="32" width="96" height="8" fill="${R}"/><rect y="48" width="96" height="8" fill="${R}"/><rect width="46" height="34" fill="${B}"/><circle cx="19" cy="17" r="8.5" fill="${Y}"/><circle cx="22.5" cy="17" r="7" fill="${B}"/><circle cx="30" cy="17" r="3.8" fill="${Y}"/>`;
        break;
      case 'ID':
        art = `<rect width="96" height="32" fill="${R}"/><rect y="32" width="96" height="32" fill="${W}"/>`;
        break;
      case 'PH':
        art = `<rect width="96" height="32" fill="${B}"/><rect y="32" width="96" height="32" fill="${R}"/><polygon points="0,0 44,32 0,64" fill="${W}"/><circle cx="16" cy="32" r="6" fill="${Y}"/>`;
        break;
      case 'TR':
        art = `<rect width="96" height="64" fill="${R}"/><circle cx="40" cy="32" r="13.5" fill="${W}"/><circle cx="44.5" cy="32" r="10.8" fill="${R}"/><polygon points="61,25 63,30.2 68.5,30.2 64,33.5 65.6,38.8 61,35.6 56.4,38.8 58,33.5 53.5,30.2 59,30.2" fill="${W}"/>`;
        break;
      case 'PT':
        art = `<rect width="38" height="64" fill="${G}"/><rect x="38" width="58" height="64" fill="${R}"/><circle cx="38" cy="32" r="11" fill="${Y}"/><circle cx="38" cy="32" r="6.5" fill="${R}" stroke="${W}" stroke-width="1.8"/>`;
        break;
      case 'GR':
        art = `<rect width="96" height="64" fill="${W}"/><rect y="0" width="96" height="8" fill="${S}"/><rect y="16" width="96" height="8" fill="${S}"/><rect y="32" width="96" height="8" fill="${S}"/><rect y="48" width="96" height="8" fill="${S}"/><rect width="36" height="34" fill="${S}"/><rect x="14.5" width="7" height="34" fill="${W}"/><rect y="13.5" width="36" height="7" fill="${W}"/>`;
        break;
      case 'IN':
        art = `<rect width="96" height="21.5" fill="${O}"/><rect y="21.5" width="96" height="21" fill="${W}"/><rect y="42.5" width="96" height="21.5" fill="${G}"/><circle cx="48" cy="32" r="7" fill="none" stroke="${B}" stroke-width="2.2"/><circle cx="48" cy="32" r="2.2" fill="${B}"/>`;
        break;
      case 'MX':
        art = `<rect width="32" height="64" fill="${G}"/><rect x="32" width="32" height="64" fill="${W}"/><rect x="64" width="32" height="64" fill="${R}"/><circle cx="48" cy="32" r="6" fill="${Y}"/>`;
        break;
      case 'BR':
        art = `<rect width="96" height="64" fill="${G}"/><polygon points="48,8 84,32 48,56 12,32" fill="${Y}"/><circle cx="48" cy="32" r="12" fill="${B}"/><path d="M36.5 30q11.5 5 23 2" fill="none" stroke="${W}" stroke-width="2.5" stroke-linecap="round"/>`;
        break;
      case 'EG':
        art = `<rect width="96" height="21.5" fill="${R}"/><rect y="21.5" width="96" height="21" fill="${W}"/><rect y="42.5" width="96" height="21.5" fill="${K}"/><polygon points="48,24 53,38 43,38" fill="${Y}"/>`;
        break;
      default: {
        const label = (country || '').trim().slice(0, 2) || '旅';
        art = `<rect width="96" height="64" fill="${W}"/><circle cx="48" cy="32" r="22" fill="none" stroke="${B}" stroke-width="2.2" stroke-dasharray="4 3"/><text x="48" y="37.5" text-anchor="middle" font-size="16" font-weight="700" fill="${B}" font-family="-apple-system,sans-serif">${escapeHtml(label)}</text>`;
      }
    }

    // 純扁平 2D 日韓療癒風（無漸層、無 3D 立體與寫實陰影），3:2 標準國旗比例
    return `<svg viewBox="0 0 96 64" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(country || '旅程')} 國旗插畫">${art}</svg>`;
  }

  function sanitizeSvgMarkup(rawSvg) {
    const match = String(rawSvg || '').match(/<svg[\s\S]*?<\/svg>/i);
    if (!match) return null;
    const parser = new DOMParser();
    const doc = parser.parseFromString(match[0], 'image/svg+xml');
    if (doc.querySelector('parsererror')) return null;
    const svg = doc.querySelector('svg');
    if (!svg) return null;
    svg.querySelectorAll('script,foreignObject,iframe,object,embed,link,style').forEach((n) => n.remove());
    svg.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const name = attr.name.toLowerCase();
        const val = attr.value.toLowerCase();
        if (name.startsWith('on') || val.includes('javascript:') || (name === 'href' && !val.startsWith('#'))) {
          el.removeAttribute(attr.name);
        }
      });
    });
    if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', '0 0 96 64');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    return svg.outerHTML;
  }

  function getGeminiApiKey() {
    try {
      return (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
    } catch (_) {
      return '';
    }
  }

  function setGeminiApiKey(key) {
    try {
      const clean = (key || '').trim();
      if (clean) localStorage.setItem(GEMINI_KEY_STORAGE, clean);
      else localStorage.removeItem(GEMINI_KEY_STORAGE);
      sessionStorage.removeItem('transittrip_skip_image_models');
      sessionStorage.removeItem('transittrip_working_text_model');
    } catch (_) {}
  }

  function getCountryFlagHtml(country) {
    const key = normalizeCountryKey(country);
    const cached = key && state.countryFlags && state.countryFlags[key];
    if (cached) {
      if (cached.type === 'image' && cached.data) {
        return `<img src="${cached.data}" alt="${escapeHtml(country)} AI 插畫國旗" />`;
      }
      if (cached.type === 'svg' && cached.data) {
        return cached.data;
      }
    }
    return buildWashiFlagSvg(country);
  }

  function parseModelVersionScore(name) {
    const id = String(name || '').toLowerCase();
    const m = id.match(/gemini-(\d+)(?:\.(\d+))?/);
    const major = m ? parseInt(m[1], 10) : 0;
    const minor = m && m[2] ? parseInt(m[2], 10) : 0;
    let bonus = 0;
    if (id.includes('flash')) bonus += 0.4;
    if (id.includes('lite')) bonus -= 0.1;
    if (id.includes('exp') || id.includes('preview')) bonus -= 0.05;
    return major * 100 + minor + bonus;
  }

  // 優先挑選 Free Tier 免費層有額度的穩定版 Flash / Flash-Lite 模型，避開 limit: 0 的高階／付費模型
  function rankTextModelForFreeTier(name) {
    const id = String(name || '').toLowerCase().replace(/^models\//, '');
    const preferredOrder = [
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-flash-latest',
      'gemini-flash-lite-latest',
      'gemini-2.0-flash',
      'gemini-2.0-flash-lite',
    ];
    const exactIdx = preferredOrder.indexOf(id);
    if (exactIdx !== -1) return 2000 - exactIdx * 10;

    const isFlash = id.includes('flash');
    const isUnstable = id.includes('preview') || id.includes('exp') || id.includes('thinking');
    const isPaidTier = id.includes('neon') || id.includes('pro') || id.includes('ultra');

    if (isFlash && !isUnstable) return 1500 + parseModelVersionScore(id) * 0.1;
    if (isFlash) return 1000 + parseModelVersionScore(id) * 0.1;
    if (!isPaidTier) return 500 + parseModelVersionScore(id) * 0.1;
    return parseModelVersionScore(id) * 0.1;
  }

  async function discoverGeminiModels(apiKey) {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', {
      method: 'GET',
      headers: { 'x-goog-api-key': apiKey },
    });
    if (!res.ok) {
      let detail = '';
      try {
        const j = await res.json();
        detail = j?.error?.message || '';
      } catch (_) {}
      const err = new Error(detail || `無法取得模型清單 (${res.status})`);
      err.status = res.status;
      throw err;
    }
    const json = await res.json();
    const models = Array.isArray(json.models) ? json.models : [];
    const usable = models.filter((m) =>
      Array.isArray(m.supportedGenerationMethods) &&
      m.supportedGenerationMethods.includes('generateContent') &&
      typeof m.name === 'string' &&
      m.name.toLowerCase().includes('gemini')
    );

    const imageModels = usable
      .filter((m) => m.name.toLowerCase().includes('image'))
      .sort((a, b) => parseModelVersionScore(b.name) - parseModelVersionScore(a.name))
      .map((m) => m.name.replace(/^models\//, ''));

    const textModels = usable
      .filter((m) => {
        const n = m.name.toLowerCase();
        return (
          !n.includes('image') &&
          !n.includes('tts') &&
          !n.includes('audio') &&
          !n.includes('embedding') &&
          !n.includes('vision') &&
          !n.includes('robotics') &&
          !n.includes('computer-use') &&
          !n.includes('deep-research')
        );
      })
      .sort((a, b) => rankTextModelForFreeTier(b.name) - rankTextModelForFreeTier(a.name))
      .map((m) => m.name.replace(/^models\//, ''));

    return { imageModels, textModels };
  }

  async function callGeminiEndpoint(baseUrl, modelId, apiKey, body, useQueryKey = false) {
    const cleanId = modelId.replace(/^models\//, '');
    const url = useQueryKey
      ? `${baseUrl}/${encodeURIComponent(cleanId)}:generateContent?key=${encodeURIComponent(apiKey)}`
      : `${baseUrl}/${encodeURIComponent(cleanId)}:generateContent`;
    const headers = { 'Content-Type': 'application/json' };
    if (!useQueryKey) headers['x-goog-api-key'] = apiKey;
    return fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  }

  async function generateAiIllustratedFlag(country) {
    const cleanCountry = String(country || '').trim();
    if (!cleanCountry) throw new Error('請先輸入國家名稱');
    const apiKey = getGeminiApiKey();
    if (!apiKey) throw new Error('請先至「個人」頁設定你的 Gemini API Key');

    const key = normalizeCountryKey(cleanCountry);
    const imgPrompt = `Create a horizontal 3:2 standard national flag illustration for "${cleanCountry}".
Strict style rules:
1. Use low-saturation muted Morandi pastel colors that harmonize with warm cream paper (#FAF5EA).
2. Japanese & Korean cozy healing-style flat 2D vector art (日韓系療癒風扁平2D向量) with clean, gentle geometric shapes.
3. Strictly flat 2D finish: NO 3D effects, NO realistic shadows, NO fabric ripples or waving folds, NO embossing, NO lighting gradients or glossy highlights.
4. Standard horizontal 3:2 flag proportion filling the entire canvas edge-to-edge, no flagpole, no outer margin or frame, no text, no watermark.`;
    const svgPrompt = `Draw the national flag of "${cleanCountry}" as a single clean <svg viewBox="0 0 96 64" xmlns="http://www.w3.org/2000/svg">...</svg> in standard horizontal 3:2 flag proportion.
Strict style rules:
1. Low-saturation muted Morandi pastel palette harmonized with #FAF5EA cream (e.g., muted red #BE5C52, slate blue #445E75, soft sage #567A5F, warm ochre #D6B463, soft charcoal #383532).
2. Japanese & Korean cozy healing-style flat 2D vector illustration with crisp, minimal shapes.
3. Strictly flat 2D: NO 3D effects, NO drop shadows, NO gradients, NO fabric waves, NO photorealistic shading.
4. Fill the entire 96x64 3:2 rectangle cleanly with no border margin or text. Output ONLY raw <svg>...</svg> markup with no markdown fences or explanation.`;

    const AI_STUDIO_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
    const VERTEX_EXPRESS_BASE = 'https://aiplatform.googleapis.com/v1/publishers/google/models';

    let imageModels = [];
    let textModels = [];
    let useVertexFallback = false;
    let lastError = '';

    try {
      const discovered = await discoverGeminiModels(apiKey);
      imageModels = discovered.imageModels;
      textModels = discovered.textModels;
    } catch (err) {
      lastError = err.message || '';
      if (apiKey.startsWith('AQ.')) {
        useVertexFallback = true;
      }
    }

    if (!imageModels.length) {
      imageModels = ['gemini-2.5-flash-image', 'gemini-3.1-flash-image-preview'];
    }
    const freeTierFallbacks = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'];
    const mergedTextModels = [];
    const rememberModel = (() => {
      try { return sessionStorage.getItem('transittrip_working_text_model') || ''; } catch (_) { return ''; }
    })();
    [rememberModel, ...textModels, ...freeTierFallbacks].forEach((m) => {
      if (m && !mergedTextModels.includes(m)) mergedTextModels.push(m);
    });

    const baseUrl = useVertexFallback ? VERTEX_EXPRESS_BASE : AI_STUDIO_BASE;
    const useQueryKey = useVertexFallback;

    // 1. 若金鑰支援生圖模型，先嘗試 1–2 個（若免費層回傳 limit: 0 則立即跳過，改走免費 Flash SVG）
    const skipImg = (() => {
      try { return sessionStorage.getItem('transittrip_skip_image_models') === '1'; } catch (_) { return false; }
    })();
    if (!skipImg) {
      for (const modelId of imageModels.slice(0, 2)) {
        try {
          const imgRes = await callGeminiEndpoint(baseUrl, modelId, apiKey, {
            contents: [{ role: 'user', parts: [{ text: imgPrompt }] }],
            generationConfig: { responseModalities: ['IMAGE', 'TEXT'] },
          }, useQueryKey);
          if (imgRes.ok) {
            const imgJson = await imgRes.json();
            const parts = imgJson?.candidates?.[0]?.content?.parts || [];
            const imgPart = parts.find((p) => p.inlineData && p.inlineData.data);
            if (imgPart) {
              const mime = imgPart.inlineData.mimeType || 'image/png';
              const compressed = await compressImageDataUrl(`data:${mime};base64,${imgPart.inlineData.data}`, 240, 160, 0.84);
              if (!state.countryFlags) state.countryFlags = {};
              state.countryFlags[key] = { type: 'image', data: compressed, model: modelId, updatedAt: new Date().toISOString() };
              saveState();
              return state.countryFlags[key];
            }
          } else {
            const j = await imgRes.json().catch(() => ({}));
            const msg = j?.error?.message || `HTTP ${imgRes.status}`;
            lastError = msg;
            if (imgRes.status === 429 && /limit:\s*0|free_tier/i.test(msg)) {
              try { sessionStorage.setItem('transittrip_skip_image_models', '1'); } catch (_) {}
              break;
            }
          }
        } catch (e) {
          lastError = e.message || lastError;
        }
      }
    }

    // 2. 優先使用 Free Tier 可用的穩定版 Flash / Flash-Lite 模型繪製專屬和紙插畫 SVG 國旗
    for (const modelId of mergedTextModels.slice(0, 10)) {
      try {
        const svgRes = await callGeminiEndpoint(baseUrl, modelId, apiKey, {
          contents: [{ role: 'user', parts: [{ text: svgPrompt }] }],
        }, useQueryKey);
        if (svgRes.ok) {
          const svgJson = await svgRes.json();
          const rawText = (svgJson?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n');
          const cleanSvg = sanitizeSvgMarkup(rawText);
          if (cleanSvg) {
            try { sessionStorage.setItem('transittrip_working_text_model', modelId); } catch (_) {}
            if (!state.countryFlags) state.countryFlags = {};
            state.countryFlags[key] = { type: 'svg', data: cleanSvg, model: modelId, updatedAt: new Date().toISOString() };
            saveState();
            return state.countryFlags[key];
          }
        } else {
          const j = await svgRes.json().catch(() => ({}));
          lastError = j?.error?.message || `HTTP ${svgRes.status}`;
        }
      } catch (e) {
        lastError = e.message || lastError;
      }
    }

    if (/quota|rate-limit|limit:\s*0|429/i.test(lastError)) {
      throw new Error('目前 Gemini 免費方案配額暫時受限或已達上限，請稍後再試（已自動使用內建和紙插畫國旗）');
    }
    throw new Error(`Gemini API 呼叫失敗：${lastError || '請確認 API Key 權限或配額'}`);
  }

  function renderAvatarContent(userName, avatarDataUrl) {
    if (avatarDataUrl) {
      return `<img class="avatar-img" src="${avatarDataUrl}" alt="${escapeHtml(userName || 'K')} 頭貼" />`;
    }
    const initial = (userName || 'K').trim().charAt(0).toUpperCase() || 'K';
    return escapeHtml(initial);
  }

  // ─── 日期與時間工具（以本地 YYYY-MM-DD 避免 UTC 時區偏移） ───
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toYMD(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function parseYMD(ymd) {
    if (!ymd) return new Date();
    const parts = String(ymd).slice(0, 10).split('-').map(Number);
    return new Date(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  }

  function addDaysYMD(ymd, offset) {
    const d = parseYMD(ymd);
    d.setDate(d.getDate() + offset);
    return toYMD(d);
  }

  function diffDaysYMD(startYmd, endYmd) {
    const s = parseYMD(startYmd);
    const e = parseYMD(endYmd);
    return Math.round((e - s) / 86400000);
  }

  function formatMD(ymd) {
    const d = parseYMD(ymd);
    return `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())}`;
  }

  function formatWeekday(ymd) {
    const weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
    const d = parseYMD(ymd);
    return `${formatMD(ymd)} (${weekdays[d.getDay()]})`;
  }

  function formatTodayLong() {
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const d = new Date();
    return `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`;
  }

  function formatDuration(mins) {
    const m = Math.max(0, Number(mins) || 0);
    const h = Math.floor(m / 60);
    const rem = m % 60;
    if (h > 0 && rem > 0) return `${h} 小時 ${rem} 分鐘`;
    if (h > 0) return `${h} 小時`;
    return `${rem} 分鐘`;
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return '早安';
    if (hour >= 12 && hour < 18) return '午安';
    return '晚安';
  }

  // ─── Trip 計算屬性 ───
  function getTripStatus(trip) {
    const today = toYMD(new Date());
    if (today < trip.startDate) return 'upcoming';
    if (today > trip.endDate) return 'past';
    return 'ongoing';
  }

  function getSortedDays(trip) {
    return [...(trip.days || [])].sort((a, b) => a.dayIndex - b.dayIndex);
  }

  function getSortedStops(day) {
    return [...(day.stops || [])].sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));
  }

  function getTripTotalStops(trip) {
    return (trip.days || []).reduce((acc, d) => acc + (d.stops ? d.stops.length : 0), 0);
  }

  function getTripCurrentDayIndex(trip) {
    const today = toYMD(new Date());
    const diff = diffDaysYMD(trip.startDate, today);
    const total = Math.max(1, (trip.days || []).length);
    return Math.min(Math.max(diff, 0), total - 1);
  }

  function getTripProgressRatio(trip) {
    const status = getTripStatus(trip);
    if (status === 'upcoming') return 0;
    if (status === 'past') return 1;
    const total = Math.max(1, (trip.days || []).length);
    if (total <= 1) return 0.5;
    return getTripCurrentDayIndex(trip) / (total - 1);
  }

  function buildDaysRange(startDate, endDate) {
    const safeEnd = endDate >= startDate ? endDate : startDate;
    const count = Math.max(1, diffDaysYMD(startDate, safeEnd) + 1);
    const days = [];
    for (let i = 0; i < count; i++) {
      days.push({
        id: uid(),
        dayIndex: i,
        date: addDaysYMD(startDate, i),
        stops: [],
      });
    }
    return days;
  }

  // ─── 內建預設 97 項完整出國行李清單範本 ───
  const DEFAULT_PACKING_TEMPLATE_ITEMS = [
    // 重要物品 (15)
    ['不便險', '重要物品', '證件/文件', false],
    ['台幣', '重要物品', '隨身包', false],
    ['交通憑證', '重要物品', '證件/文件', false],
    ['行程憑證', '重要物品', '證件/文件', false],
    ['身分證', '重要物品', '證件/文件', false],
    ['信用卡', '重要物品', '隨身包', false],
    ['訂房憑證', '重要物品', '證件/文件', false],
    ['旅平險', '重要物品', '證件/文件', true],
    ['健保卡', '重要物品', '證件/文件', false],
    ['國際駕照', '重要物品', '證件/文件', true],
    ['票券', '重要物品', '證件/文件', false],
    ['當地貨幣', '重要物品', '隨身包', true],
    ['簽證', '重要物品', '證件/文件', true],
    ['護照', '重要物品', '證件/文件', true],
    ['鑰匙', '重要物品', '隨身包', false],

    // 衣物 (19)
    ['內衣', '衣物', '行李袋', false],
    ['內褲', '衣物', '行李袋', false],
    ['正式服裝', '衣物', '行李袋', false],
    ['防水手套', '衣物', '行李袋', false],
    ['長袖', '衣物', '行李袋', false],
    ['保暖內層', '衣物', '行李袋', false],
    ['保暖襪', '衣物', '行李袋', false],
    ['厚外套', '衣物', '行李袋', false],
    ['室內拖鞋', '衣物', '行李袋', false],
    ['洋裝', '衣物', '行李袋', false],
    ['短袖', '衣物', '行李袋', false],
    ['滑雪外套', '衣物', '行李袋', false],
    ['滑雪褲', '衣物', '行李袋', false],
    ['睡衣', '衣物', '行李袋', false],
    ['裙子', '衣物', '行李袋', false],
    ['鞋子', '衣物', '行李袋', false],
    ['褲子', '衣物', '行李袋', false],
    ['薄外套', '衣物', '行李袋', false],
    ['襪子', '衣物', '行李袋', false],

    // 盥洗/清潔 (16)
    ['毛巾', '盥洗/清潔', '盥洗包', false],
    ['牙刷', '盥洗/清潔', '盥洗包', false],
    ['牙膏', '盥洗/清潔', '盥洗包', false],
    ['牙線', '盥洗/清潔', '盥洗包', false],
    ['吹風機', '盥洗/清潔', '盥洗包', false],
    ['沐浴乳', '盥洗/清潔', '盥洗包', false],
    ['刮鬍刀', '盥洗/清潔', '盥洗包', false],
    ['卸妝用品', '盥洗/清潔', '盥洗包', false],
    ['洗面乳', '盥洗/清潔', '盥洗包', false],
    ['洗髮精', '盥洗/清潔', '盥洗包', false],
    ['浴巾', '盥洗/清潔', '盥洗包', false],
    ['棉花棒', '盥洗/清潔', '盥洗包', false],
    ['潤髮乳', '盥洗/清潔', '盥洗包', false],
    ['衛生紙', '盥洗/清潔', '隨身包', false],
    ['衛生棉', '盥洗/清潔', '盥洗包', false],
    ['濕紙巾', '盥洗/清潔', '隨身包', false],

    // 化妝/保養 (18)
    ['口紅', '化妝/保養', '化妝包', false],
    ['化妝水', '化妝/保養', '化妝包', false],
    ['化妝棉', '化妝/保養', '化妝包', false],
    ['止汗劑', '化妝/保養', '化妝包', false],
    ['身體乳', '化妝/保養', '化妝包', false],
    ['防曬乳', '化妝/保養', '化妝包', false],
    ['乳液', '化妝/保養', '化妝包', false],
    ['刷具', '化妝/保養', '化妝包', false],
    ['眉筆', '化妝/保養', '化妝包', false],
    ['香水', '化妝/保養', '化妝包', false],
    ['粉底', '化妝/保養', '化妝包', false],
    ['眼影', '化妝/保養', '化妝包', false],
    ['眼線筆', '化妝/保養', '化妝包', false],
    ['睫毛膏', '化妝/保養', '化妝包', false],
    ['腮紅', '化妝/保養', '化妝包', false],
    ['隔離霜', '化妝/保養', '化妝包', false],
    ['護唇膏', '化妝/保養', '化妝包', false],
    ['體香膏', '化妝/保養', '化妝包', false],

    // 個人用品 (20)
    ['口罩', '個人用品', '隨身包', false],
    ['水瓶', '個人用品', '隨身包', false],
    ['安全帽', '個人用品', '行李袋', false],
    ['汙衣袋', '個人用品', '行李袋', false],
    ['行李秤', '個人用品', '行李袋', true],
    ['防蚊液', '個人用品', '隨身包', false],
    ['雨具', '個人用品', '隨身包', false],
    ['保健食品', '個人用品', '隨身包', false],
    ['紙', '個人用品', '隨身包', false],
    ['酒精', '個人用品', '隨身包', false],
    ['乾洗手', '個人用品', '隨身包', false],
    ['常備藥品', '個人用品', '隨身包', false],
    ['雪鏡', '個人用品', '行李袋', false],
    ['筆', '個人用品', '隨身包', false],
    ['塑膠袋', '個人用品', '行李袋', false],
    ['暖暖包', '個人用品', '行李袋', false],
    ['飾品', '個人用品', '化妝包', false],
    ['隱形眼鏡', '個人用品', '化妝包', false],
    ['護唇膏', '個人用品', '隨身包', false],
    ['OK繃', '個人用品', '隨身包', false],

    // 3C用品 (9)
    ['充電器', '3C用品', '行李袋', false],
    ['耳機', '3C用品', '隨身包', false],
    ['行動電源', '3C用品', '隨身包', false],
    ['延長線', '3C用品', '行李袋', false],
    ['相機', '3C用品', '隨身包', false],
    ['記憶卡', '3C用品', '隨身包', false],
    ['轉接頭', '3C用品', '行李袋', true],
    ['eSIM', '3C用品', '隨身包', true],
    ['SIM卡', '3C用品', '隨身包', true],
  ];

  function createDefaultPackingItems() {
    return DEFAULT_PACKING_TEMPLATE_ITEMS.map(([name, category, location, isEssential], idx) => ({
      id: uid(),
      name,
      category,
      location,
      isEssential: Boolean(isEssential),
      quantity: 1,
      notes: '',
      isPacked: false,
      createdAt: idx + 1,
    }));
  }

  function createDefaultPackingList(name = '預設出國行李清單') {
    return {
      id: uid(),
      name,
      isPinned: false,
      createdAt: new Date().toISOString(),
      items: createDefaultPackingItems(),
    };
  }

  // ─── 範例初始資料（與原 iOS SeedData 一致，並附上座標讓地圖秒開） ───
  function createSeedState() {
    const today = toYMD(new Date());
    const end = addDaysYMD(today, 4);
    const days = buildDaysRange(today, end);

    days[0].stops = [
      { id: uid(), title: '桃園機場第一航廈(下客站)', category: '機場', startTime: '05:40', durationMinutes: 170, transitEstimate: '約 步行 15 分', address: '台灣桃園市大園區航站南路15號', notes: '', lat: 25.0815, lng: 121.2385 },
      { id: uid(), title: '成田機場第二航廈', category: '機場', startTime: '12:55', durationMinutes: 15, transitEstimate: '約 步行 15 分', address: 'Narita International Airport Terminal 2, Tokyo', notes: '', lat: 35.7730, lng: 140.3874 },
      { id: uid(), title: '澤村烘焙坊與餐廳', category: '餐廳', startTime: '15:15', durationMinutes: 40, transitEstimate: '約 捷運 15 分', address: 'Bakery & Restaurant Sawamura Shinjuku', notes: '', lat: 35.6886, lng: 139.6995 },
      { id: uid(), title: '明治神宮', category: '景點', startTime: '16:30', durationMinutes: 90, transitEstimate: '約 捷運 20 分', address: 'Meiji Jingu, Shibuya, Tokyo', notes: '', lat: 35.6764, lng: 139.6993 },
      { id: uid(), title: '創始 麵屋武藏', category: '餐廳', startTime: '18:20', durationMinutes: 60, transitEstimate: '約 捷運 15 分', address: 'Menya Musashi Shinjuku, Tokyo', notes: '', lat: 35.6946, lng: 139.6987 },
      { id: uid(), title: '原宿', category: '地點', startTime: '19:35', durationMinutes: 60, transitEstimate: '約 捷運 15 分', address: 'Harajuku, Shibuya, Tokyo', notes: '', lat: 35.6702, lng: 139.7027 },
      { id: uid(), title: '澀谷 SKY', category: '景點', startTime: '20:50', durationMinutes: 90, transitEstimate: '約 捷運 15 分', address: 'SHIBUYA SKY, Shibuya, Tokyo', notes: '', lat: 35.6585, lng: 139.7022 },
      { id: uid(), title: '居酒屋 魚真 下北澤店', category: '餐廳', startTime: '22:30', durationMinutes: 90, transitEstimate: '', address: 'Uoshin Shimokitazawa, Tokyo', notes: '', lat: 35.6617, lng: 139.6669 },
    ];

    days[1].stops = [
      { id: uid(), title: '麵包與濃縮咖啡', category: '餐廳', startTime: '09:00', durationMinutes: 60, transitEstimate: '約 捷運 20 分', address: 'Bread, Espresso & Omotesando', notes: '', lat: 35.6673, lng: 139.7107 },
      { id: uid(), title: '涮涮鍋溫野菜 新宿西口', category: '餐廳', startTime: '19:00', durationMinutes: 90, transitEstimate: '', address: 'Onyasai Shinjuku West', notes: '', lat: 35.6915, lng: 139.6980 },
    ];

    days[2].stops = [
      { id: uid(), title: '築地本願寺カフェ Tsumugi', category: '餐廳', startTime: '08:30', durationMinutes: 60, transitEstimate: '約 捷運 25 分', address: 'Tsukiji Hongwanji Cafe Tsumugi', notes: '', lat: 35.6667, lng: 139.7726 },
      { id: uid(), title: 'Ukai亭 表參道', category: '餐廳', startTime: '18:30', durationMinutes: 120, transitEstimate: '', address: 'Omotesando Ukai-tei', notes: '', lat: 35.6669, lng: 139.7082 },
    ];

    return {
      userName: 'K',
      userAvatar: '',
      appearance: 'system',
      fontFamily: 'system',
      dismissedPwaTip: false,
      countryFlags: {},
      trips: [
        {
          id: uid(),
          title: '東京 5 日',
          city: '東京',
          country: '日本',
          coverImage: '',
          startDate: today,
          endDate: end,
          isPinned: true,
          createdAt: new Date().toISOString(),
          days,
        },
      ],
      packingCategories: DEFAULT_PACKING_CATEGORIES.map((c) => ({ ...c })),
      packingLocations: DEFAULT_PACKING_LOCATIONS.map((l) => ({ ...l })),
      defaultPackingTemplateSeeded: true,
      packingTaxonomyV2Migrated: true,
      packingLists: [
        createDefaultPackingList('預設出國行李清單'),
      ],
    };
  }

  function normalizePackingState(target) {
    if (!Array.isArray(target.packingCategories) || target.packingCategories.length === 0) {
      target.packingCategories = DEFAULT_PACKING_CATEGORIES.map((c) => ({ ...c }));
    }
    if (!Array.isArray(target.packingLocations) || target.packingLocations.length === 0) {
      target.packingLocations = DEFAULT_PACKING_LOCATIONS.map((l) => ({ ...l }));
    }
    let migrated = false;

    // 升級至 v1.15 新預設分類（8項）與新預設存放位置（6項），並保留使用者自訂項目與平滑對應舊項目
    if (!target.packingTaxonomyV2Migrated) {
      const legacyCatNames = new Set(['衣物', '缺一不可', '盥洗/清潔', '化妝/保養', '個人用品/其他', '3C用品']);
      const legacyLocNames = new Set(['化妝包', '旅行袋', '隨身小包', '證件 / 文件', '3C / 充電袋', '盥洗包', '親子用品袋', '泳池 / 海邊袋']);
      const customCats = (target.packingCategories || []).filter(
        (c) => !legacyCatNames.has(c.name) && !DEFAULT_PACKING_CATEGORIES.some((d) => d.name === c.name)
      );
      const customLocs = (target.packingLocations || []).filter(
        (l) => !legacyLocNames.has(l.name) && !DEFAULT_PACKING_LOCATIONS.some((d) => d.name === l.name)
      );
      target.packingCategories = [...DEFAULT_PACKING_CATEGORIES.map((c) => ({ ...c })), ...customCats];
      target.packingLocations = [...DEFAULT_PACKING_LOCATIONS.map((l) => ({ ...l })), ...customLocs];

      const catRenameMap = { '缺一不可': '重要物品', '個人用品/其他': '個人用品' };
      const locRenameMap = {
        '隨身小包': '隨身包',
        '旅行袋': '行李袋',
        '證件 / 文件': '證件/文件',
        '3C / 充電袋': '隨身包',
        '親子用品袋': '行李袋',
        '泳池 / 海邊袋': '行李袋',
      };
      (target.packingLists || []).forEach((list) => {
        (list.items || []).forEach((item) => {
          if (catRenameMap[item.category]) item.category = catRenameMap[item.category];
          if (locRenameMap[item.location]) item.location = locRenameMap[item.location];
        });
      });
      target.packingTaxonomyV2Migrated = true;
      migrated = true;
    }

    // 舊版升級時自動補入完整 97 項預設行李清單（僅自動補入一次，不覆蓋既有清單）
    if (!target.defaultPackingTemplateSeeded) {
      const hasDefaultList = (target.packingLists || []).some((l) => l.name === '預設出國行李清單');
      if (!hasDefaultList) {
        target.packingLists = [createDefaultPackingList('預設出國行李清單'), ...(target.packingLists || [])];
      }
      target.defaultPackingTemplateSeeded = true;
      migrated = true;
    }
    const fallbackCat = target.packingCategories[target.packingCategories.length - 1]?.name || '其他';
    const fallbackLoc = target.packingLocations[0]?.name || '隨身包';
    (target.packingLists || []).forEach((list) => {
      list.isPinned = Boolean(list.isPinned);
      list.items = (list.items || []).map((item, idx) => ({
        id: item.id || uid(),
        name: item.name || '',
        category: item.category || fallbackCat,
        location: item.location || fallbackLoc,
        isEssential: Boolean(item.isEssential),
        quantity: Math.max(1, Number(item.quantity || 1)),
        notes: typeof item.notes === 'string' ? item.notes : '',
        isPacked: Boolean(item.isPacked),
        createdAt: item.createdAt || idx + 1,
      }));
    });
    if (migrated) saveState(target);
    return target;
  }

  // ─── 狀態管理與持久化 ───
  let loadedFromFreshSeed = false;
  let state = loadState();

  // UI 暫態（不需存入 localStorage）
  const ui = {
    activeTab: 'home',
    stack: [], // 子頁面導航堆疊
    navTransition: 'none', // 'push' | 'pop' | 'tab' | 'none'
    animateTimelineBody: false,
    animateSystemDay: null,
    animatePackingGroup: null,
    searchText: '',
    isSelecting: false,
    selectedTripIds: new Set(),
    isSelectingPacking: false,
    selectedPackingIds: new Set(),
    expandedDaysByTrip: new Map(), // tripId -> Set(dayIndex)
    packingExpandedByList: new Map(), // listId -> Set(groupName)
    mapController: null,
    mapSessionId: 0,
    toastTimer: null,
    backupMessage: '',
    tabBarMounted: false,
  };

  function isValidAppState(obj) {
    return Boolean(obj && typeof obj === 'object' && Array.isArray(obj.trips) && Array.isArray(obj.packingLists));
  }

  function hydrateLoadedState(parsed) {
    if (!parsed.countryFlags || typeof parsed.countryFlags !== 'object') parsed.countryFlags = {};
    if (typeof parsed.userAvatar !== 'string') parsed.userAvatar = '';
    if (!FONT_OPTIONS.some((f) => f.key === parsed.fontFamily)) parsed.fontFamily = 'system';
    return normalizePackingState(parsed);
  }

  function openStateIdb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('no idb'));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error('idb open error'));
    });
  }

  async function idbSetState(serialized) {
    try {
      const db = await openStateIdb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(serialized, IDB_STATE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch (_) {}
  }

  async function idbGetState() {
    try {
      const db = await openStateIdb();
      const val = await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(IDB_STATE_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      db.close();
      return typeof val === 'string' ? val : null;
    } catch (_) {
      return null;
    }
  }

  function loadState() {
    let rawPrimary = null;
    try {
      rawPrimary = localStorage.getItem(STORAGE_KEY);
      if (rawPrimary) {
        const parsed = JSON.parse(rawPrimary);
        if (isValidAppState(parsed)) {
          return hydrateLoadedState(parsed);
        }
      }
    } catch (err) {
      console.warn('主資料讀取異常，嘗試從自動備份還原', err);
    }

    // 主資料缺漏或損毀時，自動從滾動備份復原（絕不直接用範例資料覆蓋）
    try {
      const rawBackup = localStorage.getItem(STORAGE_BACKUP_KEY);
      if (rawBackup) {
        const parsedBackup = JSON.parse(rawBackup);
        if (isValidAppState(parsedBackup)) {
          const recovered = hydrateLoadedState(parsedBackup);
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(recovered)); } catch (_) {}
          return recovered;
        }
      }
    } catch (_) {}

    // 若原本有資料卻解析異常，保留原始內容至緊急鍵避免遺失
    if (rawPrimary) {
      try {
        localStorage.setItem(`${STORAGE_KEY}_corrupt_${Date.now()}`, rawPrimary);
      } catch (_) {}
      return normalizePackingState(createSeedState());
    }

    loadedFromFreshSeed = true;
    const seed = normalizePackingState(createSeedState());
    saveState(seed);
    return seed;
  }

  function saveState(next = state) {
    if (!isValidAppState(next)) return;
    try {
      const serialized = JSON.stringify(next);
      localStorage.setItem(STORAGE_KEY, serialized);
      try {
        localStorage.setItem(STORAGE_BACKUP_KEY, serialized);
      } catch (_) {}
      idbSetState(serialized);
    } catch (err) {
      console.error('儲存本機資料失敗', err);
      showToast('儲存失敗：瀏覽器空間不足');
    }
  }

  // 若 localStorage 為空但 IndexedDB 存有使用者資料（例如系統清理暫存後），自動無縫還原
  if (loadedFromFreshSeed) {
    idbGetState().then((rawIdb) => {
      if (!rawIdb) return;
      try {
        const parsed = JSON.parse(rawIdb);
        if (isValidAppState(parsed)) {
          state = hydrateLoadedState(parsed);
          try {
            const serialized = JSON.stringify(state);
            localStorage.setItem(STORAGE_KEY, serialized);
            localStorage.setItem(STORAGE_BACKUP_KEY, serialized);
          } catch (_) {}
          render();
        }
      } catch (_) {}
    });
  }

  // 確保切換背景或關閉前資料已同步，並清除任何殘留整頁捲動偏移
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveState();
  });
  window.addEventListener('pagehide', () => saveState());
  window.addEventListener('pageshow', () => window.scrollTo(0, 0));

  // ─── 主題外觀與字體同步（含 iOS 狀態列 theme-color） ───
  const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

  function isDarkThemeActive() {
    const mode = state.appearance || 'system';
    return mode === 'dark' || (mode === 'system' && darkMedia.matches);
  }

  function getFontOption(key) {
    return FONT_OPTIONS.find((f) => f.key === key) || FONT_OPTIONS[0];
  }

  function applyAppearance() {
    const mode = state.appearance || 'system';
    document.documentElement.setAttribute('data-theme', mode);
    const fontOpt = getFontOption(state.fontFamily);
    document.documentElement.setAttribute('data-font', fontOpt.key);
    const isDark = isDarkThemeActive();
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#1A1917' : '#F5F1E8');
    }
  }

  if (darkMedia.addEventListener) {
    darkMedia.addEventListener('change', applyAppearance);
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(ui.toastTimer);
    ui.toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // ─── 導航操作 ───
  function destroyMapIfAny() {
    ui.mapSessionId += 1;
    if (ui.mapController) {
      try {
        ui.mapController.destroy();
      } catch (_) {}
      ui.mapController = null;
    }
  }

  function scrollViewToTop() {
    const viewRoot = document.getElementById('view-root');
    if (viewRoot) viewRoot.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function switchTab(tabKey) {
    if (ui.activeTab === tabKey && ui.stack.length === 0) return;
    destroyMapIfAny();
    ui.activeTab = tabKey;
    ui.stack = [];
    ui.isSelecting = false;
    ui.selectedTripIds.clear();
    ui.isSelectingPacking = false;
    ui.selectedPackingIds.clear();
    ui.navTransition = 'tab';
    render();
    scrollViewToTop();
  }

  function pushView(viewObj) {
    destroyMapIfAny();
    ui.stack.push(viewObj);
    ui.navTransition = 'push';
    render();
    scrollViewToTop();
  }

  function popView() {
    destroyMapIfAny();
    ui.stack.pop();
    ui.navTransition = 'pop';
    render();
    scrollViewToTop();
  }

  function currentView() {
    return ui.stack.length > 0 ? ui.stack[ui.stack.length - 1] : null;
  }

  function findTrip(tripId) {
    return state.trips.find((t) => t.id === tripId) || null;
  }

  function findPackingList(listId) {
    return state.packingLists.find((l) => l.id === listId) || null;
  }

  function isStandalonePWA() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  // ─── 導航連結工具（Apple Maps / Google Maps） ───
  function mapQueryForStop(stop, city) {
    return encodeURIComponent(stop.address || `${stop.title} ${city || ''}`.trim());
  }

  function googleMapsUrl(stop, city) {
    return `https://www.google.com/maps/search/?api=1&query=${mapQueryForStop(stop, city)}`;
  }

  function appleMapsUrl(stop, city) {
    return `https://maps.apple.com/?q=${mapQueryForStop(stop, city)}`;
  }

  // ─── 主渲染入口 ───
  function render() {
    applyAppearance();
    renderTabBar();

    const root = document.getElementById('view-root');
    const sub = currentView();
    const transition = ui.navTransition;
    ui.navTransition = 'none';

    if (!sub) {
      if (ui.activeTab === 'home') renderHome(root);
      else if (ui.activeTab === 'trips') renderTrips(root);
      else if (ui.activeTab === 'packing') renderPacking(root);
      else if (ui.activeTab === 'profile') renderProfile(root);
    } else if (sub.view === 'overview') {
      renderTripOverview(root, sub);
    } else if (sub.view === 'systemMap') {
      renderSystemMap(root, sub);
    } else if (sub.view === 'timeline') {
      renderDailyTimeline(root, sub);
    } else if (sub.view === 'map') {
      renderTripMap(root, sub);
    } else if (sub.view === 'packingDetail') {
      renderPackingDetail(root, sub);
    }

    if (transition !== 'none' && root.firstElementChild) {
      const animClass =
        transition === 'push' ? 'anim-push' :
        transition === 'pop' ? 'anim-pop' : 'anim-tab';
      root.firstElementChild.classList.add(animClass);
    }
  }

  function renderTabBar() {
    const bar = document.getElementById('tabbar');
    if (!ui.tabBarMounted) {
      bar.innerHTML = `
        <div class="tabbar-pill" id="tabbar-pill" aria-hidden="true"></div>
        ${TABS.map((t) => `
          <button type="button" class="tab-btn" data-tab="${t.key}" aria-label="${t.label}">
            ${iconHtml(t.icon)}
            <span class="tab-label">${t.label}</span>
          </button>
        `).join('')}
      `;
      bar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });
      ui.tabBarMounted = true;
    }

    const activeIdx = Math.max(0, TABS.findIndex((t) => t.key === ui.activeTab));
    const pill = document.getElementById('tabbar-pill');
    if (pill) {
      pill.style.transform = `translate3d(${activeIdx * 100}%, 0, 0)`;
    }
    bar.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === ui.activeTab);
    });
  }

  // ─── 1. 首頁 (HomeView) ───
  function renderHome(root) {
    const ongoing = [...state.trips]
      .sort((a, b) => a.startDate.localeCompare(b.startDate))
      .find((t) => getTripStatus(t) === 'ongoing');

    const showTip = !isStandalonePWA() && !state.dismissedPwaTip;

    root.innerHTML = `
      <div class="page-pad">
        <header class="home-greeting">
          <div class="avatar-sm">${renderAvatarContent(state.userName, state.userAvatar)}</div>
          <div>
            <div class="caption">${getGreeting()}</div>
            <div class="greeting-name">${escapeHtml(state.userName || 'K')}</div>
          </div>
        </header>

        ${ongoing ? `
          <section class="ongoing-block">
            ${ongoing.coverImage ? `
              <div class="trip-cover-banner">
                <img src="${ongoing.coverImage}" alt="${escapeHtml(ongoing.title)} 封面" />
              </div>
            ` : ''}
            <div class="caption">進行中的行程</div>
            <h1 class="ongoing-title">${escapeHtml(ongoing.title)}</h1>
            <div class="subhead">${formatTodayLong()}</div>
            <div class="divider" style="margin: 6px 0;"></div>
            <button type="button" class="primary-btn" id="home-open-ongoing">查看行程</button>
          </section>
        ` : `
          <section class="empty-card">
            <h2 class="empty-card-title">目前沒有進行中的行程</h2>
            <div class="subhead">前往「行程」分頁規劃下一趟旅程。</div>
            <button type="button" class="primary-btn" id="home-go-trips" style="margin-top:6px;">前往我的行程</button>
          </section>
        `}

        ${showTip ? `
          <aside class="pwa-tip" id="pwa-tip-box">
            <strong>iPhone 加入主畫面：</strong>在 Safari 點選底部「分享」按鈕 →「加入主畫面」，即可全螢幕離線使用本 App。
            <button type="button" class="text-btn" id="dismiss-pwa-tip" style="font-size:12px;margin-left:8px;text-decoration:underline;">知道了</button>
          </aside>
        ` : ''}
      </div>
    `;

    const openBtn = document.getElementById('home-open-ongoing');
    if (openBtn && ongoing) {
      openBtn.addEventListener('click', () => pushView({ view: 'overview', tripId: ongoing.id }));
    }
    const goTrips = document.getElementById('home-go-trips');
    if (goTrips) {
      goTrips.addEventListener('click', () => switchTab('trips'));
    }
    const dismissBtn = document.getElementById('dismiss-pwa-tip');
    if (dismissBtn) {
      dismissBtn.addEventListener('click', () => {
        state.dismissedPwaTip = true;
        saveState();
        render();
      });
    }
  }

  // ─── 2. 我的行程 (TripsView) ───
  function renderTripsSectionsHtml() {
    const q = ui.searchText.trim().toLowerCase();
    const filtered = state.trips
      .filter((t) => {
        if (!q) return true;
        return (
          (t.title || '').toLowerCase().includes(q) ||
          (t.city || '').toLowerCase().includes(q) ||
          (t.country || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
        return b.startDate.localeCompare(a.startDate);
      });

    const ongoing = filtered.filter((t) => getTripStatus(t) === 'ongoing');
    const upcoming = filtered.filter((t) => getTripStatus(t) === 'upcoming');
    const past = filtered.filter((t) => getTripStatus(t) === 'past');

    function renderSection(title, items, badge) {
      if (!items.length) return '';
      return `
        <section class="trip-section">
          <div class="section-label">${title}</div>
          ${items.map((trip) => {
            const checked = ui.selectedTripIds.has(trip.id);
            const totalDays = Math.max(1, (trip.days || []).length);
            const place = trip.city || trip.country || '';
            return `
              <button type="button" class="trip-card" data-trip-id="${trip.id}">
                ${ui.isSelecting ? iconHtml(checked ? 'checkCircle' : 'circle', 'trip-check') : ''}
                <div class="trip-flag-box">
                  <div class="trip-flag-inner">${getCountryFlagHtml(trip.country || trip.city)}</div>
                  ${trip.isPinned ? `<span class="trip-pin-dot" aria-label="已釘選">${iconHtml('pin')}</span>` : ''}
                </div>
                <div class="trip-info">
                  <div class="trip-card-title">${escapeHtml(trip.title)}</div>
                  <div class="trip-card-meta">${formatMD(trip.startDate)}–${formatMD(trip.endDate)}&nbsp;&nbsp;${totalDays}天${place ? `&nbsp;&nbsp;${escapeHtml(place)}` : ''}</div>
                </div>
                <span class="trip-badge">${badge}</span>
              </button>
            `;
          }).join('')}
        </section>
      `;
    }

    return `
      ${renderSection('進行中的行程', ongoing, '進行中')}
      ${renderSection('未來行程', upcoming, '即將出發')}
      ${renderSection('已過去的行程', past, '已完成')}
      ${filtered.length === 0 ? '<div class="empty-state-center">尚無符合條件的行程，點選右上角「新增」建立。</div>' : ''}
    `;
  }

  function bindTripCardClicks(container) {
    container.querySelectorAll('.trip-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.tripId;
        if (ui.isSelecting) {
          if (ui.selectedTripIds.has(id)) ui.selectedTripIds.delete(id);
          else ui.selectedTripIds.add(id);
          render();
        } else {
          pushView({ view: 'overview', tripId: id });
        }
      });
    });
  }

  function renderTrips(root) {
    const selDisabled = ui.selectedTripIds.size === 0 ? 'disabled' : '';

    root.innerHTML = `
      <div>
        <header class="page-header">
          <h1 class="page-title">我的行程</h1>
          <div class="header-actions">
            ${!ui.isSelecting ? '<button type="button" class="text-btn" id="btn-add-trip">新增</button>' : ''}
            <button type="button" class="text-btn" id="btn-toggle-select">${ui.isSelecting ? '完成' : '選取'}</button>
          </div>
        </header>

        <div class="search-wrap">
          <div class="search-box">
            ${iconHtml('search')}
            <input type="search" id="trip-search-input" placeholder="搜尋行程..." value="${escapeHtml(ui.searchText)}" />
          </div>
        </div>

        ${ui.isSelecting ? `
          <div class="select-bar">
            <button type="button" class="select-action" id="btn-pin-selected" ${selDisabled}>${iconHtml('pin')}<span>釘選</span></button>
            <button type="button" class="select-action" id="btn-dup-selected" ${selDisabled}>${iconHtml('copy')}<span>複製</span></button>
            <button type="button" class="select-action danger" id="btn-del-selected" ${selDisabled}>${iconHtml('trash')}<span>刪除</span></button>
          </div>
        ` : ''}

        <div class="trip-sections" id="trip-sections-container">
          ${renderTripsSectionsHtml()}
        </div>
      </div>
    `;

    const addBtn = document.getElementById('btn-add-trip');
    if (addBtn) addBtn.addEventListener('click', openAddTripModal);

    document.getElementById('btn-toggle-select').addEventListener('click', () => {
      ui.isSelecting = !ui.isSelecting;
      ui.selectedTripIds.clear();
      render();
    });

    const sectionsContainer = document.getElementById('trip-sections-container');
    bindTripCardClicks(sectionsContainer);

    const searchInput = document.getElementById('trip-search-input');
    searchInput.addEventListener('input', (e) => {
      ui.searchText = e.target.value;
      sectionsContainer.innerHTML = renderTripsSectionsHtml();
      bindTripCardClicks(sectionsContainer);
    });

    if (ui.isSelecting) {
      document.getElementById('btn-pin-selected').addEventListener('click', () => {
        state.trips.forEach((t) => {
          if (ui.selectedTripIds.has(t.id)) t.isPinned = !t.isPinned;
        });
        saveState();
        ui.selectedTripIds.clear();
        ui.isSelecting = false;
        showToast('已更新釘選狀態');
        render();
      });

      document.getElementById('btn-dup-selected').addEventListener('click', () => {
        const copies = [];
        state.trips.forEach((t) => {
          if (!ui.selectedTripIds.has(t.id)) return;
          const copy = JSON.parse(JSON.stringify(t));
          copy.id = uid();
          copy.title = `${t.title}（副本）`;
          copy.isPinned = false;
          copy.createdAt = new Date().toISOString();
          copy.days = (copy.days || []).map((d) => ({
            ...d,
            id: uid(),
            stops: (d.stops || []).map((s) => ({ ...s, id: uid() })),
          }));
          copies.push(copy);
        });
        state.trips.unshift(...copies);
        saveState();
        ui.selectedTripIds.clear();
        ui.isSelecting = false;
        showToast(`已複製 ${copies.length} 筆行程`);
        render();
      });

      document.getElementById('btn-del-selected').addEventListener('click', () => {
        const count = ui.selectedTripIds.size;
        if (!confirm(`確定要刪除選取的 ${count} 筆行程嗎？`)) return;
        state.trips = state.trips.filter((t) => !ui.selectedTripIds.has(t.id));
        saveState();
        ui.selectedTripIds.clear();
        ui.isSelecting = false;
        showToast(`已刪除 ${count} 筆行程`);
        render();
      });
    }
  }

  function openAddTripModal() {
    openTripModal(null);
  }

  function openTripModal(existingTrip) {
    const isEdit = Boolean(existingTrip);
    const today = toYMD(new Date());
    const initStart = isEdit ? existingTrip.startDate : today;
    const initEnd = isEdit ? existingTrip.endDate : addDaysYMD(today, 4);
    const oldDays = isEdit ? getSortedDays(existingTrip) : [];
    let draftCover = isEdit ? (existingTrip.coverImage || '') : '';
    const hasAiKey = Boolean(getGeminiApiKey());

    openModal({
      title: isEdit ? '編輯行程' : '新增行程',
      confirmText: isEdit ? '儲存' : '建立',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">行程封面相片（選填）</label>
          <div class="cover-picker">
            <div class="cover-preview-box ${draftCover ? 'has-img' : ''}" id="f-cover-preview">
              ${draftCover
                ? `<img src="${draftCover}" alt="行程封面預覽" />`
                : `${iconHtml('image')}<span>點擊下方按鈕選擇封面相片</span>`}
            </div>
            <div class="cover-actions">
              <button type="button" class="pill-action-btn" id="btn-pick-cover">${iconHtml('image')}<span>${draftCover ? '更換封面' : '選擇封面'}</span></button>
              <button type="button" class="pill-action-btn danger" id="btn-remove-cover" ${draftCover ? '' : 'hidden'}><span>移除封面</span></button>
              <input type="file" id="f-cover-input" accept="image/*" hidden />
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-trip-title">行程名稱</label>
          <input class="form-input" id="f-trip-title" placeholder="例：京都 5 日" value="${escapeHtml(isEdit ? existingTrip.title : '')}" required />
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-trip-country">國家（顯示插畫國旗）</label>
            <input class="form-input" id="f-trip-country" placeholder="例：日本" value="${escapeHtml(isEdit ? existingTrip.country : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-trip-city">城市（選填）</label>
            <input class="form-input" id="f-trip-city" placeholder="例：京都" value="${escapeHtml(isEdit ? existingTrip.city : '')}" />
          </div>
        </div>

        <div class="flag-preview-row">
          <div class="trip-flag-box">
            <div class="trip-flag-inner" id="f-flag-preview">${getCountryFlagHtml(isEdit ? existingTrip.country : '')}</div>
          </div>
          <div class="flag-preview-meta">
            <span style="font-size:13px;font-weight:600;">插畫國旗預覽（3:2）</span>
            <span class="caption" id="f-flag-hint">${hasAiKey ? '已連結 Gemini Key，可生成日韓療癒扁平風國旗' : '內建低飽和扁平國旗（個人頁設定 AI Key 可由 AI 生成）'}</span>
          </div>
          <button type="button" class="pill-action-btn primary" id="btn-ai-flag">${iconHtml('sparkles')}<span>AI 生成</span></button>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-trip-start">起始日</label>
            <input class="form-input" type="date" id="f-trip-start" value="${initStart}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-trip-end">結束日</label>
            <input class="form-input" type="date" id="f-trip-end" value="${initEnd}" min="${initStart}" />
          </div>
        </div>
        <div class="caption" id="f-trip-days-hint"></div>
        <div class="form-hint-warn" id="f-trip-trim-warn" hidden></div>
      `,
      onMount(el) {
        const startEl = el.querySelector('#f-trip-start');
        const endEl = el.querySelector('#f-trip-end');
        const daysHint = el.querySelector('#f-trip-days-hint');
        const trimWarn = el.querySelector('#f-trip-trim-warn');
        const countryEl = el.querySelector('#f-trip-country');
        const flagPreview = el.querySelector('#f-flag-preview');
        const flagHint = el.querySelector('#f-flag-hint');
        const aiFlagBtn = el.querySelector('#btn-ai-flag');

        const coverPreview = el.querySelector('#f-cover-preview');
        const coverInput = el.querySelector('#f-cover-input');
        const pickCoverBtn = el.querySelector('#btn-pick-cover');
        const removeCoverBtn = el.querySelector('#btn-remove-cover');

        const refreshCoverUI = () => {
          if (draftCover) {
            coverPreview.classList.add('has-img');
            coverPreview.innerHTML = `<img src="${draftCover}" alt="行程封面預覽" />`;
            pickCoverBtn.querySelector('span:last-child').textContent = '更換封面';
            removeCoverBtn.hidden = false;
          } else {
            coverPreview.classList.remove('has-img');
            coverPreview.innerHTML = `${iconHtml('image')}<span>點擊下方按鈕選擇封面相片</span>`;
            pickCoverBtn.querySelector('span:last-child').textContent = '選擇封面';
            removeCoverBtn.hidden = true;
          }
        };

        pickCoverBtn.addEventListener('click', () => {
          coverInput.value = '';
          coverInput.click();
        });
        coverPreview.addEventListener('click', () => {
          coverInput.value = '';
          coverInput.click();
        });
        removeCoverBtn.addEventListener('click', () => {
          draftCover = '';
          refreshCoverUI();
        });
        coverInput.addEventListener('change', async (e) => {
          const file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            showToast('正在處理封面相片...');
            draftCover = await compressImageFile(file, 960, 540, 0.78);
            refreshCoverUI();
            showToast('封面相片已載入');
          } catch (err) {
            showToast(err.message || '圖片處理失敗');
          }
        });

        countryEl.addEventListener('input', () => {
          flagPreview.innerHTML = getCountryFlagHtml(countryEl.value);
        });

        aiFlagBtn.addEventListener('click', async () => {
          const c = countryEl.value.trim();
          if (!c) {
            showToast('請先輸入國家名稱');
            countryEl.focus();
            return;
          }
          if (!getGeminiApiKey()) {
            showToast('請先到「個人」頁填入你的 Gemini API Key');
            return;
          }
          aiFlagBtn.disabled = true;
          flagHint.textContent = `AI 正在為「${c}」繪製插畫國旗...`;
          try {
            await generateAiIllustratedFlag(c);
            flagPreview.innerHTML = getCountryFlagHtml(c);
            flagHint.textContent = `已完成「${c}」AI 插畫國旗並儲存在本機！`;
            showToast(`已生成「${c}」AI 插畫國旗`);
          } catch (err) {
            flagHint.textContent = err.message || 'AI 生成失敗';
            showToast(err.message || 'AI 生成失敗');
          } finally {
            aiFlagBtn.disabled = false;
          }
        });

        const refreshHint = () => {
          const s = startEl.value || initStart;
          endEl.min = s;
          if (endEl.value < s) endEl.value = s;
          const e = endEl.value || s;
          const newCount = Math.max(1, diffDaysYMD(s, e) + 1);
          daysHint.textContent = `行程天數：共 ${newCount} 天（${formatMD(s)}–${formatMD(e)}）`;

          if (isEdit && newCount < oldDays.length) {
            const removedStops = oldDays.slice(newCount).reduce((acc, d) => acc + (d.stops ? d.stops.length : 0), 0);
            if (removedStops > 0) {
              trimWarn.hidden = false;
              trimWarn.textContent = `注意：縮短為 ${newCount} 天將會移除 D${newCount + 1}–D${oldDays.length} 內的 ${removedStops} 個景點站點；前 ${newCount} 天的站點會自動保留並更新日期。`;
              return;
            }
          }
          trimWarn.hidden = true;
        };

        startEl.addEventListener('change', refreshHint);
        endEl.addEventListener('change', refreshHint);
        refreshHint();
      },
      onConfirm(el) {
        const title = el.querySelector('#f-trip-title').value.trim();
        if (!title) {
          showToast('請輸入行程名稱');
          return false;
        }
        const country = el.querySelector('#f-trip-country').value.trim();
        const city = el.querySelector('#f-trip-city').value.trim();
        const startDate = el.querySelector('#f-trip-start').value || initStart;
        const rawEnd = el.querySelector('#f-trip-end').value || startDate;
        const endDate = rawEnd >= startDate ? rawEnd : startDate;

        const maybeAutoGenerateFlag = () => {
          const cKey = normalizeCountryKey(country);
          if (cKey && getGeminiApiKey() && !(state.countryFlags && state.countryFlags[cKey])) {
            generateAiIllustratedFlag(country)
              .then(() => {
                showToast(`已自動生成「${country}」AI 插畫國旗`);
                render();
              })
              .catch(() => {});
          }
        };

        if (isEdit) {
          const newCount = Math.max(1, diffDaysYMD(startDate, endDate) + 1);
          const removedStops = oldDays.slice(newCount).reduce((acc, d) => acc + (d.stops ? d.stops.length : 0), 0);
          if (removedStops > 0 && !confirm(`縮短天數會移除最後幾天內的 ${removedStops} 個景點站點，確定要儲存嗎？`)) {
            return false;
          }

          existingTrip.title = title;
          existingTrip.country = country;
          existingTrip.city = city;
          existingTrip.coverImage = draftCover;
          existingTrip.startDate = startDate;
          existingTrip.endDate = endDate;

          const nextDays = [];
          for (let i = 0; i < newCount; i++) {
            const prev = oldDays[i];
            nextDays.push({
              id: prev ? prev.id : uid(),
              dayIndex: i,
              date: addDaysYMD(startDate, i),
              stops: prev && Array.isArray(prev.stops) ? prev.stops : [],
            });
          }
          existingTrip.days = nextDays;
          saveState();
          showToast(`已更新「${title}」`);
          render();
          maybeAutoGenerateFlag();
          return true;
        }

        const trip = {
          id: uid(),
          title,
          city,
          country,
          coverImage: draftCover,
          startDate,
          endDate,
          isPinned: false,
          createdAt: new Date().toISOString(),
          days: buildDaysRange(startDate, endDate),
        };
        state.trips.unshift(trip);
        saveState();
        showToast(`已建立「${title}」`);
        render();
        maybeAutoGenerateFlag();
        return true;
      },
    });
  }

  // ─── 3. 行程總覽頁 (TripOverviewView) ───
  function renderTripOverview(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }

    const totalDays = Math.max(1, (trip.days || []).length);
    const totalStops = getTripTotalStops(trip);
    const ratio = getTripProgressRatio(trip);
    const pct = Math.max(0, Math.min(100, ratio * 100));
    const subPlace = [trip.city, trip.country].filter(Boolean).join(' · ');

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title"></div>
          <button type="button" class="sub-nav-action" id="btn-edit-trip">編輯</button>
        </header>

        <div class="page-pad">
          <div class="overview-hero">
            ${trip.coverImage ? `
              <div class="trip-cover-banner">
                <img src="${trip.coverImage}" alt="${escapeHtml(trip.title)} 封面" />
              </div>
            ` : ''}
            <div class="overview-meta">
              <h1 class="overview-title">${escapeHtml(trip.title)}</h1>
              ${subPlace ? `<div class="subhead">${escapeHtml(subPlace)}</div>` : ''}
              <div class="caption">${formatMD(trip.startDate)}–${formatMD(trip.endDate)} · ${totalDays} 天 · ${totalStops} 站</div>
            </div>

            <div class="progress-block">
              <div class="progress-city">${escapeHtml(trip.city || trip.title)}</div>
              <div class="transit-progress">
                <div class="transit-progress-track"></div>
                <div class="transit-progress-fill" style="width:${pct}%;"></div>
                <div class="transit-progress-dot" style="left:${pct}%;"></div>
              </div>
              <div class="caption">D1–${totalDays}</div>
            </div>
          </div>

          <div class="overview-links-card">
            <button type="button" class="overview-link" id="go-today">
              <div class="overview-link-body">
                <div class="overview-link-title">今天 →</div>
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>

            <button type="button" class="overview-link" id="go-sysmap">
              ${iconHtml('systemMap', 'overview-link-icon')}
              <div class="overview-link-body">
                <div class="overview-link-title">系統圖</div>
                <div class="overview-link-sub">${totalDays} 天 · ${totalStops} 站</div>
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>

            <button type="button" class="overview-link" id="go-map">
              ${iconHtml('map', 'overview-link-icon')}
              <div class="overview-link-body">
                <div class="overview-link-title">地圖</div>
                <div class="overview-link-sub">${escapeHtml(trip.city || '檢視景點位置')}</div>
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-edit-trip').addEventListener('click', () => openTripModal(trip));
    document.getElementById('go-today').addEventListener('click', () => {
      pushView({ view: 'timeline', tripId: trip.id, dayIndex: getTripCurrentDayIndex(trip), isEditing: false });
    });
    document.getElementById('go-sysmap').addEventListener('click', () => {
      pushView({ view: 'systemMap', tripId: trip.id });
    });
    document.getElementById('go-map').addEventListener('click', () => {
      pushView({ view: 'map', tripId: trip.id, filterDayIndex: null });
    });
  }

  // ─── 4. 全行程系統圖 (SystemMapView) ───
  function renderSystemMap(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }

    if (!ui.expandedDaysByTrip.has(trip.id)) {
      ui.expandedDaysByTrip.set(trip.id, new Set([0]));
    }
    const expanded = ui.expandedDaysByTrip.get(trip.id);
    const days = getSortedDays(trip);
    const totalDays = Math.max(1, days.length);

    function verticalStationsHtml(stops, color) {
      if (!stops.length) {
        return `<div class="caption" style="padding:4px 0;">尚未安排站點（點擊進入新增）</div>`;
      }
      return `
        <div class="v-stations">
          ${stops.map((stop, idx) => {
            const isEndpoint = idx === 0 || idx === stops.length - 1;
            const hasNext = idx < stops.length - 1;
            return `
              <div class="v-station-row">
                <div class="v-station-track">
                  ${hasNext ? `<span class="v-station-line" style="background:${color};"></span>` : ''}
                  ${isEndpoint
                    ? `<span class="v-station-ring" style="color:${color};"></span>`
                    : `<span class="v-station-tick" style="background:${color};"></span>`}
                </div>
                <span class="v-station-name">${escapeHtml(stop.title)}</span>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    function horizontalStationsHtml(stops, color) {
      if (!stops.length) {
        return `<div class="caption">尚無站點</div>`;
      }
      const middleCount = Math.max(0, stops.length - 2);
      let middleHtml = '';
      for (let i = 0; i < middleCount; i++) {
        middleHtml += `<span class="h-seg" style="background:${color};"></span><span class="h-tick" style="background:${color};"></span>`;
      }
      return `
        <div class="h-stations">
          <div class="h-line-bar">
            <span class="h-ring" style="color:${color};"></span>
            ${middleHtml}
            <span class="h-seg" style="background:${color};"></span>
            ${stops.length > 1 ? `<span class="h-ring" style="color:${color};"></span>` : ''}
          </div>
          <div class="h-endpoints">
            <span>${escapeHtml(stops[0].title)}</span>
            ${stops.length > 1 ? `<span>${escapeHtml(stops[stops.length - 1].title)}</span>` : ''}
          </div>
        </div>
      `;
    }

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(trip.title)}</div>
          <div class="sub-nav-action"></div>
        </header>

        <div class="sysmap-header">
          ${iconHtml('infinity')}
          <div class="sysmap-header-title">${escapeHtml(trip.city || trip.title)}</div>
          <span class="caption">1–${totalDays} 日</span>
        </div>

        <div class="sysmap-list">
          ${days.map((day) => {
            const color = dayColor(day.dayIndex);
            const isExp = expanded.has(day.dayIndex);
            const stops = getSortedStops(day);
            const isLastDay = day.dayIndex >= totalDays - 1;
            return `
              <div class="sysmap-day">
                <div class="sysmap-trunk">
                  <div class="day-badge" style="background:${color};">D${day.dayIndex + 1}</div>
                  ${!isLastDay ? '<div class="trunk-line"></div>' : ''}
                </div>
                <div class="sysmap-content">
                  <div class="sysmap-day-head">
                    <button type="button" class="sysmap-day-link" data-open-day="${day.dayIndex}">
                      <div class="sysmap-day-row">
                        <span class="sysmap-day-title">第${day.dayIndex + 1}天</span>
                        <span class="caption">${formatWeekday(day.date)}</span>
                      </div>
                      <div class="caption" style="margin-top:2px;">${stops.length} 站</div>
                    </button>
                    <button type="button" class="sysmap-toggle ${isExp ? 'expanded' : ''}" data-toggle-day="${day.dayIndex}" aria-label="展開或收合">
                      ${iconHtml('chevronDown')}
                    </button>
                  </div>
                  <button type="button" class="${ui.animateSystemDay === day.dayIndex ? 'anim-soft' : ''}" style="width:100%;text-align:left;" data-open-day="${day.dayIndex}">
                    ${isExp ? verticalStationsHtml(stops, color) : horizontalStationsHtml(stops, color)}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
    ui.animateSystemDay = null;

    document.getElementById('nav-back').addEventListener('click', popView);

    root.querySelectorAll('[data-toggle-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.toggleDay);
        if (expanded.has(idx)) expanded.delete(idx);
        else expanded.add(idx);
        ui.animateSystemDay = idx;
        render();
      });
    });

    root.querySelectorAll('[data-open-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.openDay);
        pushView({ view: 'timeline', tripId: trip.id, dayIndex: idx, isEditing: false });
      });
    });
  }

  // ─── 5. 每日詳細時間軸 (DailyTimelineView) ───
  function renderDailyTimeline(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }

    const days = getSortedDays(trip);
    const currentDay = days.find((d) => d.dayIndex === sub.dayIndex) || days[0];
    if (!currentDay) {
      popView();
      return;
    }
    sub.dayIndex = currentDay.dayIndex;
    const color = dayColor(currentDay.dayIndex);
    const stops = getSortedStops(currentDay);

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(trip.title)}</div>
          <button type="button" class="sub-nav-action" id="btn-toggle-edit">${sub.isEditing ? '完成' : '編輯'}</button>
        </header>

        <div class="day-tabs-scroll" id="day-tabs">
          ${days.map((d) => {
            const isSel = d.dayIndex === currentDay.dayIndex;
            const c = dayColor(d.dayIndex);
            return `
              <button type="button" class="day-tab ${isSel ? 'active' : ''}" data-day-tab="${d.dayIndex}">
                <span class="day-tab-box" style="${isSel ? `background:${c};border-color:${c};` : ''}">D${d.dayIndex + 1}</span>
                <span class="day-tab-bar" style="${isSel ? `background:${c};` : ''}"></span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="${ui.animateTimelineBody ? 'anim-soft' : ''}">
          <div class="day-header">
            <div class="day-badge-lg" style="background:${color};">D${currentDay.dayIndex + 1}</div>
            <div class="day-header-text">
              <div class="day-header-title">第${currentDay.dayIndex + 1}天</div>
              <div class="caption">${formatWeekday(currentDay.date)} · ${stops.length} 站</div>
            </div>
            ${sub.isEditing ? `
              <button type="button" class="add-stop-btn" id="btn-add-stop" style="background:${color};">
                ${iconHtml('plus')}<span>新增景點</span>
              </button>
            ` : ''}
          </div>

          <div class="timeline-list">
            ${stops.length === 0 ? `
              <div class="empty-state-center">
                <div>這一天還沒有安排景點</div>
                ${!sub.isEditing ? `<button type="button" class="text-btn" id="btn-start-edit" style="color:${color};margin-top:10px;">點此開始編輯</button>` : ''}
              </div>
            ` : stops.map((stop, idx) => {
              const isLast = idx === stops.length - 1;
              const addrUrl = googleMapsUrl(stop, trip.city);
              return `
                <div class="timeline-row">
                  <div class="timeline-time">${escapeHtml(stop.startTime || '09:00')}</div>
                  <div class="timeline-rail">
                    <div class="timeline-node" style="color:${color};">
                      ${iconHtml(categoryIconName(stop.category))}
                    </div>
                    ${!isLast ? `<div class="timeline-connector" style="background:${color};"></div>` : ''}
                  </div>
                  <div class="timeline-body">
                    <div class="timeline-head">
                      <div style="min-width:0;flex:1;">
                        <div class="timeline-stop-title">${escapeHtml(stop.title)}</div>
                        ${Number(stop.durationMinutes) > 0 ? `<div class="timeline-duration">${formatDuration(stop.durationMinutes)}</div>` : ''}
                        ${stop.address ? `<a class="timeline-address" href="${addrUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(stop.address)}</a>` : ''}
                        ${stop.notes ? `<div class="timeline-notes">${escapeHtml(stop.notes)}</div>` : ''}
                      </div>
                      ${sub.isEditing ? `
                        <div class="stop-edit-actions">
                          <button type="button" class="icon-btn-edit" data-edit-stop="${stop.id}" aria-label="編輯景點">${iconHtml('pencil')}</button>
                          <button type="button" class="icon-btn-delete" data-del-stop="${stop.id}" aria-label="刪除景點">${iconHtml('minusCircle')}</button>
                        </div>
                      ` : ''}
                    </div>
                    ${!isLast ? `<div class="timeline-transit">${escapeHtml(stop.transitEstimate || '前往下一站')}</div>` : '<div style="height:20px;"></div>'}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
    ui.animateTimelineBody = false;

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-toggle-edit').addEventListener('click', () => {
      sub.isEditing = !sub.isEditing;
      render();
    });

    root.querySelectorAll('[data-day-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIdx = Number(btn.dataset.dayTab);
        if (nextIdx === sub.dayIndex) return;
        sub.dayIndex = nextIdx;
        ui.animateTimelineBody = true;
        render();
      });
    });

    const addBtn = document.getElementById('btn-add-stop');
    if (addBtn) addBtn.addEventListener('click', () => openStopModal(trip, currentDay, null));

    const startEdit = document.getElementById('btn-start-edit');
    if (startEdit) {
      startEdit.addEventListener('click', () => {
        sub.isEditing = true;
        render();
      });
    }

    root.querySelectorAll('[data-edit-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stop = currentDay.stops.find((s) => s.id === btn.dataset.editStop);
        if (stop) openStopModal(trip, currentDay, stop);
      });
    });

    root.querySelectorAll('[data-del-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.delStop;
        currentDay.stops = currentDay.stops.filter((s) => s.id !== sid);
        saveState();
        showToast('已移除景點');
        render();
      });
    });
  }

  function getTripBiasCoords(trip) {
    if (!trip || !Array.isArray(trip.days)) return null;
    let sumLat = 0;
    let sumLng = 0;
    let count = 0;
    trip.days.forEach((d) => {
      (d.stops || []).forEach((s) => {
        if (typeof s.lat === 'number' && typeof s.lng === 'number' && !Number.isNaN(s.lat) && !Number.isNaN(s.lng)) {
          sumLat += s.lat;
          sumLng += s.lng;
          count += 1;
        }
      });
    });
    return count > 0 ? { lat: sumLat / count, lng: sumLng / count } : null;
  }

  function formatPhotonResult(feature) {
    const props = (feature && feature.properties) || {};
    const coords = (feature && feature.geometry && feature.geometry.coordinates) || [];
    const lng = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    const title = String(props.name || props.street || props.district || props.city || '').trim();
    const parts = [];
    [props.country, props.state, props.city, props.county, props.district, props.locality, props.street, props.housenumber].forEach((p) => {
      const s = String(p || '').trim();
      if (s && !parts.includes(s)) parts.push(s);
    });
    const subtitle = parts.join(' ');
    if (!title && !subtitle) return null;
    return {
      title: title || subtitle,
      subtitle: subtitle && subtitle !== title ? subtitle : '',
      address: subtitle || title,
      lat,
      lng,
      source: 'photon',
    };
  }

  function formatNominatimResult(item) {
    const lat = parseFloat(item && item.lat);
    const lng = parseFloat(item && item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    const rawDisplay = String(item.display_name || '').trim();
    const segments = rawDisplay.split(',').map((s) => s.trim()).filter(Boolean);
    const title = String(item.name || segments[0] || '').trim();
    const rest = segments.filter((s, idx) => !(idx === 0 && s === title));
    const subtitle = rest.join(', ');
    if (!title && !rawDisplay) return null;
    return {
      title: title || rawDisplay,
      subtitle,
      address: rawDisplay || title,
      lat,
      lng,
      source: 'nominatim',
    };
  }

  async function fetchPhotonSuggestions(query, bias, signal) {
    try {
      let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6`;
      if (bias) url += `&lat=${bias.lat.toFixed(4)}&lon=${bias.lng.toFixed(4)}`;
      const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
      if (!res.ok) return [];
      const data = await res.json();
      return (data && Array.isArray(data.features) ? data.features : [])
        .map(formatPhotonResult)
        .filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  async function fetchNominatimSuggestions(query, signal) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&accept-language=zh-TW,zh,ja,en&limit=6&q=${encodeURIComponent(query)}`;
      const res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
      if (!res.ok) return [];
      const data = await res.json();
      return (Array.isArray(data) ? data : [])
        .map(formatNominatimResult)
        .filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  async function fetchMapboxSuggestions(query, token, bias, signal) {
    try {
      let url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${encodeURIComponent(token)}&autocomplete=true&limit=6&language=zh-Hant,ja,en`;
      if (bias) url += `&proximity=${bias.lng.toFixed(4)},${bias.lat.toFixed(4)}`;
      const res = await fetch(url, { signal });
      if (!res.ok) return [];
      const data = await res.json();
      return (data && Array.isArray(data.features) ? data.features : []).map((f) => {
        const coords = f.center || [];
        const lng = Number(coords[0]);
        const lat = Number(coords[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        const title = String(f.text || f.place_name || '').trim();
        const full = String(f.place_name || title).trim();
        return {
          title,
          subtitle: full !== title ? full : '',
          address: full,
          lat,
          lng,
          source: 'mapbox',
        };
      }).filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  async function fetchGooglePlacesSuggestions(query, apiKey, bias) {
    try {
      if (!(window.google && window.google.maps && window.google.maps.places)) {
        const gUrl = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places&language=zh-TW`;
        await loadExternalScript(gUrl);
      }
      if (!(window.google && window.google.maps && window.google.maps.places && window.google.maps.places.AutocompleteService)) {
        return [];
      }
      const service = new window.google.maps.places.AutocompleteService();
      const req = { input: query };
      if (bias && window.google.maps.LatLng) {
        req.location = new window.google.maps.LatLng(bias.lat, bias.lng);
        req.radius = 50000;
      }
      const predictions = await new Promise((resolve) => {
        service.getPlacePredictions(req, (preds, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK && Array.isArray(preds)) {
            resolve(preds.slice(0, 6));
          } else {
            resolve([]);
          }
        });
      });
      return predictions.map((p) => ({
        title: (p.structured_formatting && p.structured_formatting.main_text) || p.description || '',
        subtitle: (p.structured_formatting && p.structured_formatting.secondary_text) || '',
        address: p.description || '',
        placeId: p.place_id,
        lat: null,
        lng: null,
        source: 'google',
      }));
    } catch (_) {
      return [];
    }
  }

  async function resolveGooglePlaceCoords(placeId) {
    if (!placeId || !(window.google && window.google.maps && window.google.maps.Geocoder)) return null;
    try {
      const geocoder = new window.google.maps.Geocoder();
      return await new Promise((resolve) => {
        geocoder.geocode({ placeId }, (results, status) => {
          if (status === 'OK' && results && results[0]) {
            const loc = results[0].geometry.location;
            resolve({
              lat: loc.lat(),
              lng: loc.lng(),
              address: results[0].formatted_address || '',
            });
          } else {
            resolve(null);
          }
        });
      });
    } catch (_) {
      return null;
    }
  }

  async function searchPlacesAutocomplete(rawQuery, trip, signal) {
    const query = String(rawQuery || '').trim();
    if (query.length < 2) return [];
    const bias = getTripBiasCoords(trip);
    const cfg = getMapConfig();

    // 1. 若使用者設定 Google Maps API Key，優先嘗試 Google Places Autocomplete
    if (cfg.provider === 'google' && cfg.googleApiKey) {
      const gList = await fetchGooglePlacesSuggestions(query, cfg.googleApiKey, bias);
      if (gList.length > 0) return gList;
    }

    // 2. 若使用者設定 Mapbox Token，優先用 Mapbox Geocoding
    if (cfg.provider === 'mapbox' && cfg.mapboxToken) {
      const mbList = await fetchMapboxSuggestions(query, cfg.mapboxToken, bias, signal);
      if (mbList.length > 0) return mbList;
    }

    // 3. 預設免費免 Key：並行查詢 OpenStreetMap Nominatim + Photon（支援中文店名、日本景點與全球地址）
    const hasCjk = /[\u3040-\u30ff\u3400-\u9fff]/.test(query);
    const runFreeSearch = async (q) => {
      const [nom, pho] = await Promise.all([
        fetchNominatimSuggestions(q, signal),
        fetchPhotonSuggestions(q, bias, signal),
      ]);
      const combined = hasCjk ? [...nom, ...pho] : [...pho, ...nom];
      const deduped = [];
      combined.forEach((item) => {
        const dup = deduped.some((existing) => {
          const sameName = existing.title.toLowerCase() === item.title.toLowerCase();
          const near = Math.abs(existing.lat - item.lat) < 0.0008 && Math.abs(existing.lng - item.lng) < 0.0008;
          return (sameName && near) || (existing.address === item.address);
        });
        if (!dup) deduped.push(item);
      });

      // 若旅程有城市或座標，優先把同區域結果往前排
      const hintCity = String((trip && (trip.city || trip.country)) || '').trim().toLowerCase();
      if (bias || hintCity) {
        deduped.sort((a, b) => {
          const score = (x) => {
            let s = 0;
            if (hintCity && `${x.title} ${x.subtitle} ${x.address}`.toLowerCase().includes(hintCity)) s += 2;
            if (bias) {
              const dist = Math.hypot(x.lat - bias.lat, x.lng - bias.lng);
              if (dist < 0.5) s += 3;
              else if (dist < 2.0) s += 1.5;
            }
            return s;
          };
          return score(b) - score(a);
        });
      }
      return deduped.slice(0, 6);
    };

    let results = await runFreeSearch(query);
    if (results.length === 0 && trip && trip.city && !query.includes(trip.city)) {
      results = await runFreeSearch(`${query} ${trip.city}`);
    }
    return results;
  }

  function openStopModal(trip, day, existingStop) {
    const isEdit = Boolean(existingStop);
    let selectedCat = existingStop ? existingStop.category : '景點';
    const rawInitDur = existingStop ? Number(existingStop.durationMinutes) : NaN;
    let duration = Number.isFinite(rawInitDur) && rawInitDur > 0 ? Math.round(rawInitDur) : null;
    let selectedLat = existingStop && typeof existingStop.lat === 'number' ? existingStop.lat : null;
    let selectedLng = existingStop && typeof existingStop.lng === 'number' ? existingStop.lng : null;
    let searchTimer = null;
    let searchController = null;
    let searchSeq = 0;

    openModal({
      title: isEdit ? `編輯景點（D${day.dayIndex + 1}）` : `新增景點（D${day.dayIndex + 1}）`,
      confirmText: isEdit ? '儲存' : '加入',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="f-stop-title">景點標題</label>
          <input class="form-input" id="f-stop-title" placeholder="例：淺草寺" value="${escapeHtml(existingStop ? existingStop.title : '')}" />
        </div>

        <div class="form-group">
          <label class="form-label">景點類型</label>
          <div class="cat-grid" id="f-cat-grid">
            ${STOP_CATEGORIES.map((c) => `
              <button type="button" class="cat-option ${c.key === selectedCat ? 'active' : ''}" data-cat="${c.key}">
                ${iconHtml(c.icon)}
                <span>${c.key}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-stop-time">開始時間</label>
          <input class="form-input" type="time" id="f-stop-time" value="${escapeHtml(existingStop ? existingStop.startTime : '10:00')}" />
        </div>

        <div class="form-group">
          <label class="form-label" for="f-stop-duration">停留時間（選填，留空則不顯示）</label>
          <div class="duration-input-row">
            <input class="duration-num-input" type="number" inputmode="numeric" min="0" max="1440" step="5" id="f-stop-duration" placeholder="不填（分鐘）" value="${duration ? duration : ''}" />
            <span class="duration-preview-pill" id="f-duration-label">${duration ? formatDuration(duration) : '不顯示'}</span>
            <button type="button" class="duration-clear-btn" id="btn-dur-clear" ${duration ? '' : 'hidden'}>清除</button>
            <div class="stepper-controls">
              <button type="button" class="stepper-btn" id="btn-dur-minus" aria-label="減少 15 分鐘">−</button>
              <button type="button" class="stepper-btn" id="btn-dur-plus" aria-label="增加 15 分鐘">＋</button>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-stop-addr">詳細地點 / 地址</label>
          <div class="place-search-wrap">
            <div class="place-input-box">
              ${iconHtml('search', 'place-input-icon')}
              <input class="place-search-input" id="f-stop-addr" autocomplete="off" placeholder="輸入店名、景點或地址關鍵字搜尋..." value="${escapeHtml(existingStop ? existingStop.address : '')}" />
              <button type="button" class="place-input-clear" id="btn-addr-clear" aria-label="清除地址" ${existingStop && existingStop.address ? '' : 'hidden'}>×</button>
              <button type="button" class="place-search-btn" id="btn-addr-search">搜尋</button>
            </div>
            <div class="place-coord-bar" id="place-coord-bar">
              ${typeof selectedLat === 'number' && typeof selectedLng === 'number'
                ? `<span class="place-coord-badge">${iconHtml('checkCircle')}<span>已鎖定地圖座標</span></span><button type="button" class="text-btn" id="btn-clear-coord" style="font-size:11.5px;">清除定位</button>`
                : '<span>輸入關鍵字會自動在地圖搜尋候選地點，點選即可帶入地址與座標</span>'}
            </div>
            <div class="place-suggestions" id="place-suggestions" hidden></div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-stop-transit">交通預估（選填）</label>
          <input class="form-input" id="f-stop-transit" placeholder="例：約 捷運 15 分" value="${escapeHtml(existingStop ? existingStop.transitEstimate : '')}" />
        </div>

        <div class="form-group">
          <label class="form-label" for="f-stop-notes">備註</label>
          <textarea class="form-textarea" id="f-stop-notes" placeholder="訂位代號、門票資訊、想吃的餐點...">${escapeHtml(existingStop ? existingStop.notes : '')}</textarea>
        </div>
      `,
      onMount(el) {
        el.querySelectorAll('[data-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedCat = btn.dataset.cat;
            el.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('active', b === btn));
          });
        });

        const durInput = el.querySelector('#f-stop-duration');
        const durLabel = el.querySelector('#f-duration-label');
        const durClear = el.querySelector('#btn-dur-clear');
        const syncDurUi = (syncInput = true) => {
          if (syncInput) durInput.value = duration ? String(duration) : '';
          durLabel.textContent = duration ? formatDuration(duration) : '不顯示';
          durClear.hidden = !duration;
        };
        durInput.addEventListener('input', () => {
          const raw = durInput.value.trim();
          const n = Number(raw);
          duration = raw !== '' && Number.isFinite(n) && n > 0 ? Math.min(1440, Math.round(n)) : null;
          syncDurUi(false);
        });
        durClear.addEventListener('click', () => {
          duration = null;
          syncDurUi(true);
        });
        el.querySelector('#btn-dur-minus').addEventListener('click', () => {
          if (!duration || duration <= 15) {
            duration = null;
          } else {
            duration = Math.max(15, duration - 15);
          }
          syncDurUi(true);
        });
        el.querySelector('#btn-dur-plus').addEventListener('click', () => {
          duration = !duration ? 30 : Math.min(1440, duration + 15);
          syncDurUi(true);
        });

        // 地點關鍵字即時搜尋
        const titleInput = el.querySelector('#f-stop-title');
        const addrInput = el.querySelector('#f-stop-addr');
        const addrClear = el.querySelector('#btn-addr-clear');
        const addrSearchBtn = el.querySelector('#btn-addr-search');
        const coordBar = el.querySelector('#place-coord-bar');
        const sugBox = el.querySelector('#place-suggestions');

        const renderCoordBar = () => {
          if (typeof selectedLat === 'number' && typeof selectedLng === 'number') {
            coordBar.innerHTML = `<span class="place-coord-badge">${iconHtml('checkCircle')}<span>已鎖定地圖座標（${selectedLat.toFixed(4)}, ${selectedLng.toFixed(4)}）</span></span><button type="button" class="text-btn" id="btn-clear-coord" style="font-size:11.5px;">清除定位</button>`;
            const clearCoordBtn = coordBar.querySelector('#btn-clear-coord');
            if (clearCoordBtn) {
              clearCoordBtn.addEventListener('click', () => {
                selectedLat = null;
                selectedLng = null;
                renderCoordBar();
              });
            }
          } else {
            coordBar.innerHTML = '<span>輸入關鍵字會自動在地圖搜尋候選地點，點選即可帶入地址與座標</span>';
          }
        };
        renderCoordBar();

        const runPlaceSearch = async (immediate = false) => {
          const q = addrInput.value.trim();
          if (q.length < 2) {
            if (immediate) showToast('請輸入至少 2 個字的地點關鍵字');
            sugBox.hidden = true;
            sugBox.innerHTML = '';
            return;
          }
          if (searchController) {
            try { searchController.abort(); } catch (_) {}
          }
          searchController = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const seq = ++searchSeq;

          sugBox.hidden = false;
          sugBox.innerHTML = '<div class="place-sug-status">正在搜尋地圖地點...</div>';

          const list = await searchPlacesAutocomplete(q, trip, searchController ? searchController.signal : undefined);
          if (seq !== searchSeq) return;

          if (!list.length) {
            sugBox.innerHTML = '<div class="place-sug-status">找不到相符地點，可加上城市名重試，或直接保留手動輸入的地址</div>';
            return;
          }

          sugBox.innerHTML = list.map((item, idx) => `
            <button type="button" class="place-sug-item" data-place-idx="${idx}">
              <span class="place-sug-icon">${iconHtml('mappin')}</span>
              <span class="place-sug-text">
                <span class="place-sug-title">${escapeHtml(item.title)}</span>
                ${item.subtitle ? `<span class="place-sug-sub">${escapeHtml(item.subtitle)}</span>` : ''}
              </span>
            </button>
          `).join('');

          sugBox.querySelectorAll('[data-place-idx]').forEach((btn) => {
            btn.addEventListener('click', async () => {
              const picked = list[Number(btn.dataset.placeIdx)];
              if (!picked) return;
              if (!titleInput.value.trim() && picked.title) {
                titleInput.value = picked.title;
              }
              addrInput.value = picked.address || picked.title;
              addrClear.hidden = !addrInput.value.trim();
              sugBox.hidden = true;
              sugBox.innerHTML = '';

              if (typeof picked.lat === 'number' && typeof picked.lng === 'number') {
                selectedLat = picked.lat;
                selectedLng = picked.lng;
                renderCoordBar();
                showToast(`已選取「${picked.title}」並鎖定座標`);
              } else if (picked.placeId) {
                const resolved = await resolveGooglePlaceCoords(picked.placeId);
                if (resolved) {
                  selectedLat = resolved.lat;
                  selectedLng = resolved.lng;
                  if (resolved.address) addrInput.value = resolved.address;
                  renderCoordBar();
                  showToast(`已選取「${picked.title}」並鎖定座標`);
                }
              }
            });
          });
        };

        addrInput.addEventListener('input', () => {
          const val = addrInput.value.trim();
          addrClear.hidden = !val;
          // 手動改寫地址時，解除舊的座標鎖定，避免座標與新地址不一致
          selectedLat = null;
          selectedLng = null;
          renderCoordBar();
          clearTimeout(searchTimer);
          if (val.length < 2) {
            sugBox.hidden = true;
            sugBox.innerHTML = '';
            return;
          }
          searchTimer = setTimeout(() => runPlaceSearch(false), 380);
        });

        addrInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            clearTimeout(searchTimer);
            runPlaceSearch(true);
          }
        });

        addrSearchBtn.addEventListener('click', () => {
          clearTimeout(searchTimer);
          runPlaceSearch(true);
        });

        addrClear.addEventListener('click', () => {
          addrInput.value = '';
          addrClear.hidden = true;
          selectedLat = null;
          selectedLng = null;
          renderCoordBar();
          sugBox.hidden = true;
          sugBox.innerHTML = '';
          addrInput.focus();
        });
      },
      onConfirm(el) {
        clearTimeout(searchTimer);
        if (searchController) {
          try { searchController.abort(); } catch (_) {}
        }
        const title = el.querySelector('#f-stop-title').value.trim();
        if (!title) {
          showToast('請輸入景點標題');
          return false;
        }
        const startTime = el.querySelector('#f-stop-time').value || '10:00';
        const address = el.querySelector('#f-stop-addr').value.trim();
        const transitEstimate = el.querySelector('#f-stop-transit').value.trim();
        const notes = el.querySelector('#f-stop-notes').value.trim();
        const rawDur = el.querySelector('#f-stop-duration').value.trim();
        const parsedDur = rawDur !== '' ? Number(rawDur) : NaN;
        const finalDuration = Number.isFinite(parsedDur) && parsedDur > 0 ? Math.min(1440, Math.round(parsedDur)) : null;

        if (isEdit) {
          const addrChanged = existingStop.address !== address || existingStop.title !== title;
          existingStop.title = title;
          existingStop.category = selectedCat;
          existingStop.startTime = startTime;
          existingStop.durationMinutes = finalDuration;
          existingStop.address = address;
          existingStop.transitEstimate = transitEstimate;
          existingStop.notes = notes;
          if (typeof selectedLat === 'number' && typeof selectedLng === 'number') {
            existingStop.lat = selectedLat;
            existingStop.lng = selectedLng;
          } else if (addrChanged) {
            delete existingStop.lat;
            delete existingStop.lng;
          }
          showToast('已更新景點');
        } else {
          const nextStop = {
            id: uid(),
            title,
            category: selectedCat,
            startTime,
            durationMinutes: finalDuration,
            transitEstimate,
            address,
            notes,
          };
          if (typeof selectedLat === 'number' && typeof selectedLng === 'number') {
            nextStop.lat = selectedLat;
            nextStop.lng = selectedLng;
          }
          day.stops.push(nextStop);
          showToast(`已加入「${title}」`);
        }
        saveState();
        render();
        return true;
      },
    });
  }

  // ─── 6. 行程地圖頁 (多引擎：預設 MapLibre GL 向量極簡風 / 可選 Mapbox GL / Google Maps) ───
  function getMapConfig() {
    try {
      const raw = localStorage.getItem(MAP_CONFIG_STORAGE);
      if (raw) {
        const parsed = JSON.parse(raw);
        const provider = ['maplibre', 'mapbox', 'google'].includes(parsed.provider) ? parsed.provider : 'maplibre';
        return {
          provider,
          mapboxToken: String(parsed.mapboxToken || '').trim(),
          googleApiKey: String(parsed.googleApiKey || '').trim(),
        };
      }
    } catch (_) {}
    return { provider: 'maplibre', mapboxToken: '', googleApiKey: '' };
  }

  function setMapConfig(next) {
    try {
      localStorage.setItem(MAP_CONFIG_STORAGE, JSON.stringify({
        provider: ['maplibre', 'mapbox', 'google'].includes(next.provider) ? next.provider : 'maplibre',
        mapboxToken: String(next.mapboxToken || '').trim(),
        googleApiKey: String(next.googleApiKey || '').trim(),
      }));
    } catch (_) {}
  }

  function getMapProviderLabel(provider) {
    if (provider === 'mapbox') return 'Mapbox GL';
    if (provider === 'google') return 'Google Maps';
    return 'MapLibre';
  }

  const externalAssetPromises = new Map();

  function loadExternalCss(href) {
    if (document.querySelector(`link[href="${href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  function loadExternalScript(src) {
    if (externalAssetPromises.has(src)) return externalAssetPromises.get(src);
    const p = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing && existing.dataset.loaded === '1') {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => {
        s.dataset.loaded = '1';
        resolve();
      };
      s.onerror = () => {
        externalAssetPromises.delete(src);
        reject(new Error('無法載入地圖函式庫'));
      };
      document.head.appendChild(s);
    });
    externalAssetPromises.set(src, p);
    return p;
  }

  function loadGeoCache() {
    try {
      return JSON.parse(localStorage.getItem(GEOCACHE_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function saveGeoCache(cache) {
    try {
      localStorage.setItem(GEOCACHE_KEY, JSON.stringify(cache));
    } catch (_) {}
  }

  async function geocodeQuery(query, preferGoogle = false) {
    const cache = loadGeoCache();
    if (cache[query]) return cache[query];

    // 若啟用 Google Maps，優先用 Google Geocoder（台灣／日本中文店名最精準）
    if (preferGoogle && window.google && window.google.maps && window.google.maps.Geocoder) {
      try {
        const geocoder = new window.google.maps.Geocoder();
        const pt = await new Promise((resolve) => {
          geocoder.geocode({ address: query }, (results, status) => {
            if (status === 'OK' && results && results[0]) {
              const loc = results[0].geometry.location;
              resolve({ lat: loc.lat(), lng: loc.lng() });
            } else {
              resolve(null);
            }
          });
        });
        if (pt) {
          cache[query] = pt;
          saveGeoCache(cache);
          return pt;
        }
      } catch (_) {}
    }

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const pt = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        if (!Number.isNaN(pt.lat) && !Number.isNaN(pt.lng)) {
          cache[query] = pt;
          saveGeoCache(cache);
          return pt;
        }
      }
    } catch (_) {}
    return null;
  }

  function buildMapPopupHtml(entry, city) {
    const { day, stop, seq } = entry;
    return `
      <div class="map-popup-card">
        <div class="map-popup-title">D${day.dayIndex + 1} · #${seq} ${escapeHtml(stop.title)}</div>
        <div class="map-popup-sub">${escapeHtml(stop.startTime)} · ${escapeHtml(stop.category)}${Number(stop.durationMinutes) > 0 ? ` · ${formatDuration(stop.durationMinutes)}` : ''}</div>
        <div class="map-popup-links">
          <a class="mini-link-btn" href="${appleMapsUrl(stop, city)}" target="_blank" rel="noopener noreferrer">Apple 地圖</a>
          <a class="mini-link-btn" href="${googleMapsUrl(stop, city)}" target="_blank" rel="noopener noreferrer">Google 地圖</a>
        </div>
      </div>
    `;
  }

  function buildGooglePinDataUri(seq, color) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="${color}" stroke="#FAF7F2" stroke-width="2.6"/><text x="16" y="20.5" text-anchor="middle" font-size="12" font-weight="700" fill="#FFFFFF" font-family="-apple-system,sans-serif">${seq}</text></svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  const GOOGLE_WASHI_LIGHT_STYLE = [
    { elementType: 'geometry', stylers: [{ color: '#f5f1e8' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#5c574f' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#faf7f2' }] },
    { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
    { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#e4e8dc' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#eae2d0' }] },
    { featureType: 'transit.line', elementType: 'geometry', stylers: [{ color: '#dfd7c8' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#d7e2e7' }] },
  ];

  const GOOGLE_WASHI_DARK_STYLE = [
    { elementType: 'geometry', stylers: [{ color: '#1f1e1c' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#a8a39a' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1917' }] },
    { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
    { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#242b24' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2d2b28' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#3b3732' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#233038' }] },
  ];

  function buildCartoRasterFallbackStyle(isDark) {
    const tiles = isDark
      ? ['https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png', 'https://b.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png']
      : ['https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png', 'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png'];
    return {
      version: 8,
      sources: {
        carto: { type: 'raster', tiles, tileSize: 256, attribution: '&copy; OpenStreetMap &copy; CARTO' },
      },
      layers: [{ id: 'carto-layer', type: 'raster', source: 'carto' }],
    };
  }

  function highlightActiveMapStopCard(stopId) {
    document.querySelectorAll('.map-stop-item').forEach((el) => {
      el.classList.toggle('active', el.dataset.mapStopId === stopId);
    });
  }

  function renderTripMap(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }

    const days = getSortedDays(trip);
    const activeDayFilter = sub.filterDayIndex; // null = 全部
    const mapCfg = getMapConfig();

    const visibleEntries = [];
    days.forEach((day) => {
      if (activeDayFilter !== null && day.dayIndex !== activeDayFilter) return;
      getSortedStops(day).forEach((stop, idx) => {
        visibleEntries.push({ day, stop, seq: idx + 1, color: dayColor(day.dayIndex) });
      });
    });

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(trip.title)} 地圖</div>
          <div class="packing-sub-actions">
            <button type="button" class="nav-icon-btn" id="btn-map-settings" aria-label="地圖引擎設定">${iconHtml('sliders')}</button>
          </div>
        </header>

        <div class="map-filter-bar">
          <button type="button" class="map-chip ${activeDayFilter === null ? 'active' : ''}" data-map-day="all" style="${activeDayFilter === null ? 'background:var(--btn-bg);color:var(--btn-text);border-color:var(--btn-bg);' : ''}">全部</button>
          ${days.map((d) => {
            const isSel = activeDayFilter === d.dayIndex;
            const c = dayColor(d.dayIndex);
            return `<button type="button" class="map-chip ${isSel ? 'active' : ''}" data-map-day="${d.dayIndex}" style="${isSel ? `background:${c};border-color:${c};` : ''}">D${d.dayIndex + 1}</button>`;
          }).join('')}
        </div>

        <div class="map-canvas-wrap">
          <div id="trip-map-canvas"></div>
          <div class="map-overlay-top">
            <span class="map-engine-pill" id="map-engine-badge">${escapeHtml(getMapProviderLabel(mapCfg.provider))}</span>
            <button type="button" class="map-fit-btn" id="btn-map-fit-all" hidden>全部視野</button>
          </div>
          <div class="map-status-pill" id="map-status-pill">正在載入極簡向量地圖與站點...</div>
        </div>

        <div class="map-stop-list">
          ${visibleEntries.length === 0 ? '<div class="empty-state-center">此篩選條件下尚無景點。</div>' : visibleEntries.map(({ day, stop, seq, color }) => `
            <div class="map-stop-item" data-map-stop-id="${stop.id}">
              <button type="button" class="map-stop-focus" data-focus-stop="${stop.id}">
                <div class="map-stop-badge" style="background:${color};">D${day.dayIndex + 1}·${seq}</div>
                <div class="map-stop-info">
                  <div class="map-stop-title">${escapeHtml(stop.title)}</div>
                  <div class="map-stop-sub">${escapeHtml(stop.startTime)} · ${escapeHtml(stop.address || stop.category)}</div>
                </div>
              </button>
              <div class="map-nav-links">
                <a class="mini-link-btn" href="${appleMapsUrl(stop, trip.city)}" target="_blank" rel="noopener noreferrer">Apple</a>
                <a class="mini-link-btn" href="${googleMapsUrl(stop, trip.city)}" target="_blank" rel="noopener noreferrer">Google</a>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-map-settings').addEventListener('click', openMapConfigModal);
    document.getElementById('btn-map-fit-all').addEventListener('click', () => {
      if (ui.mapController && ui.mapController.fitAll) ui.mapController.fitAll();
    });

    root.querySelectorAll('[data-map-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sub.filterDayIndex = btn.dataset.mapDay === 'all' ? null : Number(btn.dataset.mapDay);
        destroyMapIfAny();
        render();
      });
    });

    root.querySelectorAll('[data-focus-stop]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stopId = btn.dataset.focusStop;
        if (ui.mapController && ui.mapController.focusStop) {
          const ok = ui.mapController.focusStop(stopId);
          if (!ok) showToast('此景點尚無座標，可直接點右側 Apple / Google 導航');
        }
      });
    });

    initTripMap(trip, visibleEntries);
  }

  async function resolveEntriesCoords(trip, entries, sessionId, preferGoogle) {
    const resolved = [];
    let uncachedCount = 0;
    for (const item of entries) {
      if (ui.mapSessionId !== sessionId) return null;
      let lat = item.stop.lat;
      let lng = item.stop.lng;
      if (typeof lat !== 'number' || typeof lng !== 'number') {
        const query = item.stop.address ? item.stop.address : `${item.stop.title} ${trip.city || ''}`.trim();
        if (uncachedCount > 0 && !preferGoogle) {
          await new Promise((r) => setTimeout(r, 650));
        }
        const pt = await geocodeQuery(query, preferGoogle);
        uncachedCount++;
        if (pt) {
          lat = pt.lat;
          lng = pt.lng;
          item.stop.lat = lat;
          item.stop.lng = lng;
          saveState();
        }
      }
      if (typeof lat === 'number' && typeof lng === 'number') {
        resolved.push({ ...item, lat, lng });
      }
    }
    return resolved;
  }

  async function initTripMap(trip, entries) {
    destroyMapIfAny();
    const sessionId = ui.mapSessionId;
    const statusEl = document.getElementById('map-status-pill');
    const container = document.getElementById('trip-map-canvas');
    const engineBadge = document.getElementById('map-engine-badge');
    const fitBtn = document.getElementById('btn-map-fit-all');
    if (!container) return;

    const cfg = getMapConfig();
    const isDark = isDarkThemeActive();
    let provider = cfg.provider;

    // 1. 嘗試 Mapbox GL（若使用者選用且已填 Token）
    if (provider === 'mapbox') {
      if (!cfg.mapboxToken) {
        showToast('尚未設定 Mapbox Token，自動切換回 MapLibre');
        provider = 'maplibre';
      } else {
        try {
          loadExternalCss('https://api.mapbox.com/mapbox-gl-js/v3.7.0/mapbox-gl.css');
          await loadExternalScript('https://api.mapbox.com/mapbox-gl-js/v3.7.0/mapbox-gl.js');
          if (ui.mapSessionId !== sessionId) return;
          if (!window.mapboxgl) throw new Error('Mapbox GL 載入失敗');
          if (engineBadge) engineBadge.textContent = 'Mapbox GL';
          await mountVectorGlMap(window.mapboxgl, {
            provider: 'mapbox',
            container,
            style: isDark ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/light-v11',
            accessToken: cfg.mapboxToken,
            trip,
            entries,
            sessionId,
            statusEl,
            fitBtn,
            isDark,
          });
          return;
        } catch (err) {
          showToast('Mapbox 載入失敗，已自動切回 MapLibre 免費地圖');
          provider = 'maplibre';
        }
      }
    }

    // 2. 嘗試 Google Maps JS API（若使用者選用且已填 API Key）
    if (provider === 'google') {
      if (!cfg.googleApiKey) {
        showToast('尚未設定 Google Maps API Key，自動切換回 MapLibre');
        provider = 'maplibre';
      } else {
        try {
          const gUrl = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(cfg.googleApiKey)}&libraries=places&language=zh-TW`;
          await loadExternalScript(gUrl);
          if (ui.mapSessionId !== sessionId) return;
          if (!(window.google && window.google.maps)) throw new Error('Google Maps 載入失敗');
          if (engineBadge) engineBadge.textContent = 'Google Maps';
          await mountGoogleMap({ container, trip, entries, sessionId, statusEl, fitBtn, isDark });
          return;
        } catch (_) {
          showToast('Google Maps 載入失敗，已自動切回 MapLibre 免費地圖');
          provider = 'maplibre';
        }
      }
    }

    // 3. 預設引擎：MapLibre GL JS ＋ CARTO 極簡淺／深向量風格（免費免 Key）
    if (engineBadge) engineBadge.textContent = 'MapLibre';
    if (typeof window.maplibregl === 'undefined') {
      try {
        loadExternalCss('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css');
        await loadExternalScript('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js');
      } catch (_) {}
    }
    if (ui.mapSessionId !== sessionId) return;

    if (typeof window.maplibregl === 'undefined') {
      if (statusEl) statusEl.textContent = '目前離線中：可直接點下方清單開啟 Apple / Google 導航';
      return;
    }

    const vectorStyleUrl = isDark
      ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
      : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';

    await mountVectorGlMap(window.maplibregl, {
      provider: 'maplibre',
      container,
      style: vectorStyleUrl,
      trip,
      entries,
      sessionId,
      statusEl,
      fitBtn,
      isDark,
    });
  }

  async function mountVectorGlMap(glLib, opts) {
    const { provider, container, style, accessToken, trip, entries, sessionId, statusEl, fitBtn, isDark } = opts;
    if (provider === 'mapbox' && accessToken) {
      glLib.accessToken = accessToken;
    }

    const map = new glLib.Map({
      container,
      style,
      center: [139.7022, 35.6764],
      zoom: 11,
      attributionControl: true,
    });
    map.addControl(new glLib.NavigationControl({ showCompass: false }), 'bottom-right');

    // 若向量風格因網路限制載入失敗，自動無縫切換至 CARTO 極簡高解析圖磚
    let fellBackToRaster = false;
    map.on('error', () => {
      if (!fellBackToRaster && provider === 'maplibre') {
        fellBackToRaster = true;
        try { map.setStyle(buildCartoRasterFallbackStyle(isDark)); } catch (_) {}
      }
    });

    const markersByStopId = new Map();
    const activePinEls = new Map();
    let currentPopup = null;
    let resolvedBounds = null;

    const controller = {
      engine: provider,
      map,
      fitAll() {
        if (!resolvedBounds) return;
        map.fitBounds(resolvedBounds, { padding: { top: 56, right: 44, bottom: 48, left: 44 }, maxZoom: 15, duration: 550 });
      },
      focusStop(stopId) {
        const rec = markersByStopId.get(stopId);
        if (!rec) return false;
        activePinEls.forEach((el, id) => el.classList.toggle('active', id === stopId));
        highlightActiveMapStopCard(stopId);
        if (currentPopup) {
          try { currentPopup.remove(); } catch (_) {}
        }
        currentPopup = new glLib.Popup({ offset: 18, closeButton: true, maxWidth: '250px' })
          .setLngLat([rec.lng, rec.lat])
          .setHTML(buildMapPopupHtml(rec.entry, trip.city))
          .addTo(map);
        map.flyTo({ center: [rec.lng, rec.lat], zoom: Math.max(map.getZoom(), 15), duration: 600, essential: true });
        return true;
      },
      destroy() {
        if (currentPopup) {
          try { currentPopup.remove(); } catch (_) {}
        }
        try { map.remove(); } catch (_) {}
      },
    };
    ui.mapController = controller;

    const styleReady = new Promise((resolve) => {
      if (map.isStyleLoaded()) resolve();
      else map.once('load', resolve);
      setTimeout(resolve, 2500);
    });

    const [resolved] = await Promise.all([
      resolveEntriesCoords(trip, entries, sessionId, false),
      styleReady,
    ]);
    if (!resolved || ui.mapSessionId !== sessionId) return;

    const linesByDay = new Map();
    const bounds = new glLib.LngLatBounds();

    resolved.forEach((item) => {
      bounds.extend([item.lng, item.lat]);
      if (!linesByDay.has(item.day.dayIndex)) {
        linesByDay.set(item.day.dayIndex, { color: item.color, coords: [] });
      }
      linesByDay.get(item.day.dayIndex).coords.push([item.lng, item.lat]);

      const pinEl = document.createElement('div');
      pinEl.className = 'transit-pin';
      pinEl.style.background = item.color;
      pinEl.textContent = String(item.seq);
      pinEl.title = `D${item.day.dayIndex + 1} ${item.stop.title}`;
      pinEl.addEventListener('click', (e) => {
        e.stopPropagation();
        controller.focusStop(item.stop.id);
        const card = document.querySelector(`.map-stop-item[data-map-stop-id="${item.stop.id}"]`);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });

      new glLib.Marker({ element: pinEl, anchor: 'center' })
        .setLngLat([item.lng, item.lat])
        .addTo(map);

      markersByStopId.set(item.stop.id, { lat: item.lat, lng: item.lng, entry: item });
      activePinEls.set(item.stop.id, pinEl);
    });

    const drawRoutes = () => {
      linesByDay.forEach(({ color, coords }, dayIdx) => {
        if (coords.length < 2) return;
        const srcId = `trip-route-src-${dayIdx}`;
        const layerId = `trip-route-layer-${dayIdx}`;
        try {
          if (map.getLayer(layerId)) map.removeLayer(layerId);
          if (map.getSource(srcId)) map.removeSource(srcId);
          map.addSource(srcId, {
            type: 'geojson',
            data: { type: 'Feature', geometry: { type: 'LineString', coordinates: coords } },
          });
          map.addLayer({
            id: layerId,
            type: 'line',
            source: srcId,
            layout: { 'line-join': 'round', 'line-cap': 'round' },
            paint: { 'line-color': color, 'line-width': 3, 'line-opacity': 0.78, 'line-dasharray': [2, 1.8] },
          });
        } catch (_) {}
      });
    };

    if (map.isStyleLoaded()) drawRoutes();
    else map.once('styledata', drawRoutes);

    if (resolved.length > 0) {
      resolvedBounds = bounds;
      map.fitBounds(bounds, { padding: { top: 56, right: 44, bottom: 48, left: 44 }, maxZoom: 15, duration: 0 });
      if (fitBtn) fitBtn.hidden = false;
      if (statusEl) statusEl.style.display = 'none';
    } else if (statusEl) {
      statusEl.textContent = entries.length === 0 ? '尚無可顯示的景點' : '尚未解析出座標，請填寫完整地址或直接點下方導航';
    }
  }

  async function mountGoogleMap({ container, trip, entries, sessionId, statusEl, fitBtn, isDark }) {
    const gmaps = window.google.maps;
    const map = new gmaps.Map(container, {
      center: { lat: 35.6764, lng: 139.7022 },
      zoom: 12,
      disableDefaultUI: true,
      zoomControl: true,
      styles: isDark ? GOOGLE_WASHI_DARK_STYLE : GOOGLE_WASHI_LIGHT_STYLE,
    });

    const infoWindow = new gmaps.InfoWindow();
    const markersByStopId = new Map();
    let resolvedBounds = null;

    const controller = {
      engine: 'google',
      map,
      fitAll() {
        if (resolvedBounds) map.fitBounds(resolvedBounds, 48);
      },
      focusStop(stopId) {
        const rec = markersByStopId.get(stopId);
        if (!rec) return false;
        highlightActiveMapStopCard(stopId);
        infoWindow.setContent(buildMapPopupHtml(rec.entry, trip.city));
        infoWindow.open(map, rec.marker);
        map.panTo({ lat: rec.lat, lng: rec.lng });
        if ((map.getZoom() || 12) < 15) map.setZoom(15);
        return true;
      },
      destroy() {
        infoWindow.close();
        markersByStopId.forEach((r) => r.marker.setMap(null));
      },
    };
    ui.mapController = controller;

    const resolved = await resolveEntriesCoords(trip, entries, sessionId, true);
    if (!resolved || ui.mapSessionId !== sessionId) return;

    const bounds = new gmaps.LatLngBounds();
    const linesByDay = new Map();

    resolved.forEach((item) => {
      const pos = { lat: item.lat, lng: item.lng };
      bounds.extend(pos);
      if (!linesByDay.has(item.day.dayIndex)) {
        linesByDay.set(item.day.dayIndex, { color: item.color, path: [] });
      }
      linesByDay.get(item.day.dayIndex).path.push(pos);

      const marker = new gmaps.Marker({
        position: pos,
        map,
        title: `D${item.day.dayIndex + 1} ${item.stop.title}`,
        icon: {
          url: buildGooglePinDataUri(item.seq, item.color),
          scaledSize: new gmaps.Size(30, 30),
          anchor: new gmaps.Point(15, 15),
        },
      });
      marker.addListener('click', () => {
        controller.focusStop(item.stop.id);
        const card = document.querySelector(`.map-stop-item[data-map-stop-id="${item.stop.id}"]`);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      markersByStopId.set(item.stop.id, { lat: item.lat, lng: item.lng, marker, entry: item });
    });

    linesByDay.forEach(({ color, path }) => {
      if (path.length < 2) return;
      new gmaps.Polyline({
        path,
        geodesic: true,
        strokeColor: color,
        strokeOpacity: 0.78,
        strokeWeight: 3,
        map,
      });
    });

    if (resolved.length > 0) {
      resolvedBounds = bounds;
      map.fitBounds(bounds, 48);
      if (fitBtn) fitBtn.hidden = false;
      if (statusEl) statusEl.style.display = 'none';
    } else if (statusEl) {
      statusEl.textContent = entries.length === 0 ? '尚無可顯示的景點' : '尚未解析出座標，請填寫完整地址或直接點下方導航';
    }
  }

  function openMapConfigModal() {
    const cfg = getMapConfig();
    let draftProvider = cfg.provider;

    openModal({
      title: '地圖引擎設定',
      confirmText: '儲存',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">選擇地圖引擎</label>
          <div class="segmented" role="radiogroup" aria-label="地圖引擎">
            <button type="button" class="seg-btn ${draftProvider === 'maplibre' ? 'active' : ''}" data-map-provider="maplibre">MapLibre</button>
            <button type="button" class="seg-btn ${draftProvider === 'mapbox' ? 'active' : ''}" data-map-provider="mapbox">Mapbox GL</button>
            <button type="button" class="seg-btn ${draftProvider === 'google' ? 'active' : ''}" data-map-provider="google">Google Maps</button>
          </div>
        </div>

        <div class="caption" id="f-map-provider-desc" style="line-height:1.6;"></div>

        <div class="form-group" id="f-mapbox-group" ${draftProvider === 'mapbox' ? '' : 'hidden'}>
          <label class="form-label" for="f-mapbox-token">Mapbox Public Token（僅存本機）</label>
          <input class="form-input" type="password" id="f-mapbox-token" placeholder="貼上 pk.eyJ1... 開頭的 Token" value="${escapeHtml(cfg.mapboxToken)}" autocomplete="off" />
        </div>

        <div class="form-group" id="f-google-map-group" ${draftProvider === 'google' ? '' : 'hidden'}>
          <label class="form-label" for="f-google-map-key">Google Maps API Key（僅存本機）</label>
          <input class="form-input" type="password" id="f-google-map-key" placeholder="貼上 AIza... 開頭的 API Key" value="${escapeHtml(cfg.googleApiKey)}" autocomplete="off" />
        </div>

        <div class="caption" style="line-height:1.55;">
          所有金鑰僅保存在你的裝置本機，不會上傳 GitHub，也不會匯出到 JSON 備份檔。若外部引擎載入失敗，會自動無縫退回免費的 MapLibre。
        </div>
      `,
      onMount(el) {
        const descEl = el.querySelector('#f-map-provider-desc');
        const mapboxGroup = el.querySelector('#f-mapbox-group');
        const googleGroup = el.querySelector('#f-google-map-group');

        const syncProviderUi = () => {
          el.querySelectorAll('[data-map-provider]').forEach((b) => {
            b.classList.toggle('active', b.dataset.mapProvider === draftProvider);
          });
          mapboxGroup.hidden = draftProvider !== 'mapbox';
          googleGroup.hidden = draftProvider !== 'google';
          if (draftProvider === 'maplibre') {
            descEl.textContent = '預設推薦：完全免費、免申請 API Key。採用 MapLibre GL 向量引擎搭配 CARTO 極簡淺／深雙色風格，自動跟隨外觀模式。';
          } else if (draftProvider === 'mapbox') {
            descEl.textContent = 'Mapbox GL JS（Light / Dark v11）：極致向量質感與建築細節，每月免費 5 萬次載入，需自備 Mapbox Public Token。';
          } else {
            descEl.textContent = 'Google Maps JS API：套用專屬和紙淺／深極簡配色，並自動優先使用 Google Geocoder 精準定位日本／台灣中文店名，需自備 API Key。';
          }
        };

        el.querySelectorAll('[data-map-provider]').forEach((btn) => {
          btn.addEventListener('click', () => {
            draftProvider = btn.dataset.mapProvider;
            syncProviderUi();
          });
        });
        syncProviderUi();
      },
      onConfirm(el) {
        const mapboxToken = el.querySelector('#f-mapbox-token').value.trim();
        const googleApiKey = el.querySelector('#f-google-map-key').value.trim();
        if (draftProvider === 'mapbox' && !mapboxToken) {
          showToast('請先填入 Mapbox Public Token，或改選 MapLibre');
          return false;
        }
        if (draftProvider === 'google' && !googleApiKey) {
          showToast('請先填入 Google Maps API Key，或改選 MapLibre');
          return false;
        }
        setMapConfig({ provider: draftProvider, mapboxToken, googleApiKey });
        showToast(`地圖引擎已設為 ${getMapProviderLabel(draftProvider)}`);
        destroyMapIfAny();
        render();
        return true;
      },
    });
  }

  // ─── 7. 行李清單 (PackingView & 分類手風琴 PackingDetailView) ───
  function getPackingCategoryIcon(name) {
    const found = (state.packingCategories || []).find((c) => c.name === name);
    return found ? found.icon : 'tag';
  }

  function getPackingLocationIcon(name) {
    const found = (state.packingLocations || []).find((l) => l.name === name);
    return found ? found.icon : 'bag';
  }

  function renderPacking(root) {
    const lists = [...state.packingLists].sort((a, b) => {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
    const selDisabled = ui.selectedPackingIds.size === 0 ? 'disabled' : '';

    root.innerHTML = `
      <div>
        <header class="page-header">
          <h1 class="page-title">行李清單</h1>
          <div class="header-actions">
            ${!ui.isSelectingPacking ? '<button type="button" class="text-btn" id="btn-manage-taxonomy">分類管理</button>' : ''}
            ${!ui.isSelectingPacking ? '<button type="button" class="text-btn" id="btn-add-packing">新增</button>' : ''}
            <button type="button" class="text-btn" id="btn-toggle-select-packing">${ui.isSelectingPacking ? '完成' : '選取'}</button>
          </div>
        </header>

        ${ui.isSelectingPacking ? `
          <div class="select-bar">
            <button type="button" class="select-action" id="btn-pin-packing" ${selDisabled}>${iconHtml('pin')}<span>釘選</span></button>
            <button type="button" class="select-action" id="btn-dup-packing" ${selDisabled}>${iconHtml('copy')}<span>複製</span></button>
            <button type="button" class="select-action danger" id="btn-del-packing-sel" ${selDisabled}>${iconHtml('trash')}<span>刪除</span></button>
          </div>
        ` : ''}

        ${lists.length === 0 ? `
          <div class="empty-state-center">尚無行李清單，點選右上角「新增」建立。</div>
        ` : `
          <div class="packing-list-wrap">
            ${lists.map((list) => {
              const items = list.items || [];
              const total = items.length;
              const packed = items.filter((i) => i.isPacked).length;
              const essentialUnpacked = items.filter((i) => i.isEssential && !i.isPacked).length;
              const checked = ui.selectedPackingIds.has(list.id);
              return `
                <button type="button" class="packing-list-card" data-packing-id="${list.id}">
                  ${ui.isSelectingPacking ? iconHtml(checked ? 'checkCircle' : 'circle', 'trip-check') : ''}
                  <div class="packing-list-icon-box">
                    ${iconHtml('checklist')}
                    ${list.isPinned ? `<span class="trip-pin-dot" aria-label="已釘選">${iconHtml('pin')}</span>` : ''}
                  </div>
                  <div class="packing-list-main">
                    <div class="packing-list-name">${escapeHtml(list.name)}</div>
                    <div class="caption">已準備 ${packed} / ${total} 項${essentialUnpacked > 0 ? ` · 必要未備 ${essentialUnpacked} 項` : ''}</div>
                  </div>
                  ${!ui.isSelectingPacking ? iconHtml('chevronRight', 'chevron') : ''}
                </button>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    const taxBtn = document.getElementById('btn-manage-taxonomy');
    if (taxBtn) taxBtn.addEventListener('click', () => openPackingTaxonomyModal('category'));

    document.getElementById('btn-toggle-select-packing').addEventListener('click', () => {
      ui.isSelectingPacking = !ui.isSelectingPacking;
      ui.selectedPackingIds.clear();
      render();
    });

    const addBtn = document.getElementById('btn-add-packing');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        let useTemplate = true;
        openModal({
          title: '新增行李清單',
          confirmText: '建立',
          bodyHtml: `
            <div class="ios-form-card">
              <div class="ios-form-row">
                <input class="ios-bare-input" id="f-pack-name" placeholder="輸入清單名稱（例：202610 東京）" />
              </div>
              <div class="ios-form-row">
                <span class="ios-row-label">套用預設 97 項出國清單</span>
                <button type="button" class="ios-switch on" id="btn-pack-use-template" role="switch" aria-checked="true" aria-label="套用預設 97 項出國清單">
                  <span class="ios-switch-knob"></span>
                </button>
              </div>
            </div>
            <div class="caption" style="padding:0 4px;line-height:1.5;">
              開啟後會直接載入完整 6 大分類、97 項預設用品（含國外必要標記）；關閉則建立空白清單。
            </div>
          `,
          onMount(el) {
            const sw = el.querySelector('#btn-pack-use-template');
            sw.addEventListener('click', () => {
              useTemplate = !useTemplate;
              sw.classList.toggle('on', useTemplate);
              sw.setAttribute('aria-checked', String(useTemplate));
            });
          },
          onConfirm(el) {
            const name = el.querySelector('#f-pack-name').value.trim();
            if (!name) {
              showToast('請輸入清單名稱');
              return false;
            }
            state.packingLists.unshift({
              id: uid(),
              name,
              isPinned: false,
              createdAt: new Date().toISOString(),
              items: useTemplate ? createDefaultPackingItems() : [],
            });
            saveState();
            showToast(useTemplate ? `已套用預設 97 項建立「${name}」` : `已建立「${name}」`);
            render();
            return true;
          },
        });
      });
    }

    if (ui.isSelectingPacking) {
      document.getElementById('btn-pin-packing').addEventListener('click', () => {
        state.packingLists.forEach((l) => {
          if (ui.selectedPackingIds.has(l.id)) l.isPinned = !l.isPinned;
        });
        saveState();
        ui.selectedPackingIds.clear();
        ui.isSelectingPacking = false;
        showToast('已更新釘選狀態');
        render();
      });

      document.getElementById('btn-dup-packing').addEventListener('click', () => {
        const copies = [];
        state.packingLists.forEach((l) => {
          if (!ui.selectedPackingIds.has(l.id)) return;
          const copy = JSON.parse(JSON.stringify(l));
          copy.id = uid();
          copy.name = `${l.name}（副本）`;
          copy.isPinned = false;
          copy.createdAt = new Date().toISOString();
          copy.items = (copy.items || []).map((item) => ({ ...item, id: uid() }));
          copies.push(copy);
        });
        state.packingLists.unshift(...copies);
        saveState();
        ui.selectedPackingIds.clear();
        ui.isSelectingPacking = false;
        showToast(`已複製 ${copies.length} 份行李清單`);
        render();
      });

      document.getElementById('btn-del-packing-sel').addEventListener('click', () => {
        const count = ui.selectedPackingIds.size;
        if (!confirm(`確定要刪除選取的 ${count} 份行李清單嗎？`)) return;
        state.packingLists = state.packingLists.filter((l) => !ui.selectedPackingIds.has(l.id));
        saveState();
        ui.selectedPackingIds.clear();
        ui.isSelectingPacking = false;
        showToast(`已刪除 ${count} 份行李清單`);
        render();
      });
    }

    root.querySelectorAll('.packing-list-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.packingId;
        if (ui.isSelectingPacking) {
          if (ui.selectedPackingIds.has(id)) ui.selectedPackingIds.delete(id);
          else ui.selectedPackingIds.add(id);
          render();
        } else {
          pushView({
            view: 'packingDetail',
            listId: id,
            groupBy: 'category',
            filterKey: 'all',
            onlyEssential: false,
          });
        }
      });
    });
  }

  function renderPackingDetail(root, sub) {
    const list = findPackingList(sub.listId);
    if (!list) {
      popView();
      return;
    }

    const groupBy = sub.groupBy || 'category';
    const filterKey = sub.filterKey || 'all';
    const onlyEssential = Boolean(sub.onlyEssential);

    const allItems = list.items || [];
    const scopedItems = onlyEssential ? allItems.filter((i) => i.isEssential) : allItems;

    // 整理所有分類或存放位置（確保預設清單順序＋任何自訂或既有項目中的分類都會出現）
    const baseDefs = groupBy === 'location' ? (state.packingLocations || []) : (state.packingCategories || []);
    const groupOrder = [];
    const seen = new Set();
    baseDefs.forEach((def) => {
      if (!seen.has(def.name)) {
        seen.add(def.name);
        groupOrder.push({ name: def.name, icon: def.icon });
      }
    });
    scopedItems.forEach((item) => {
      const k = (groupBy === 'location' ? item.location : item.category) || '其他';
      if (!seen.has(k)) {
        seen.add(k);
        groupOrder.push({ name: k, icon: groupBy === 'location' ? 'bag' : 'tag' });
      }
    });

    const itemsByGroup = new Map();
    groupOrder.forEach((g) => itemsByGroup.set(g.name, []));
    scopedItems.forEach((item) => {
      const k = (groupBy === 'location' ? item.location : item.category) || '其他';
      if (!itemsByGroup.has(k)) itemsByGroup.set(k, []);
      itemsByGroup.get(k).push(item);
    });

    // 排序：未準備優先，其次必要項目優先，再依建立順序
    itemsByGroup.forEach((arr) => {
      arr.sort((a, b) => {
        if (Boolean(a.isPacked) !== Boolean(b.isPacked)) return a.isPacked ? 1 : -1;
        if (Boolean(a.isEssential) !== Boolean(b.isEssential)) return a.isEssential ? -1 : 1;
        return (a.createdAt || 0) - (b.createdAt || 0);
      });
    });

    const totalCount = scopedItems.length;
    const packedCount = scopedItems.filter((i) => i.isPacked).length;

    const expandMapKey = `${list.id}:${groupBy}`;
    if (!ui.packingExpandedByList.has(expandMapKey)) {
      const initialSet = new Set();
      const firstNonEmpty = groupOrder.find((g) => (itemsByGroup.get(g.name) || []).length > 0);
      if (firstNonEmpty) initialSet.add(firstNonEmpty.name);
      ui.packingExpandedByList.set(expandMapKey, initialSet);
    }
    const expandedSet = ui.packingExpandedByList.get(expandMapKey);

    const visibleGroups = filterKey === 'all'
      ? groupOrder.filter((g) => (itemsByGroup.get(g.name) || []).length > 0)
      : groupOrder.filter((g) => g.name === filterKey);

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(list.name)}</div>
          <div class="packing-sub-actions">
            <button type="button" class="nav-icon-btn" id="btn-detail-taxonomy" aria-label="管理分類與位置">${iconHtml('sliders')}</button>
            <button type="button" class="nav-icon-btn accent" id="btn-detail-add-item" aria-label="新增用品">${iconHtml('plus')}</button>
          </div>
        </header>

        <div class="pack-toolbar">
          <span class="pack-toolbar-label">${groupBy === 'location' ? '依存放位置' : '依用途分類'}</span>
          <div class="pack-mode-pills">
            <button type="button" class="pack-mini-pill ${groupBy === 'category' ? 'active' : ''}" data-group-by="category">依用途</button>
            <button type="button" class="pack-mini-pill ${groupBy === 'location' ? 'active' : ''}" data-group-by="location">依位置</button>
            <button type="button" class="pack-mini-pill ${onlyEssential ? 'essential-on' : ''}" id="btn-toggle-essential">必要</button>
          </div>
        </div>

        <div class="pack-chips-scroll">
          <button type="button" class="pack-cat-chip ${filterKey === 'all' ? 'active' : ''}" data-pack-filter="all">
            <span class="pack-cat-chip-top">${iconHtml('grid')}<span>全部</span></span>
            <span class="pack-cat-chip-count">${packedCount}/${totalCount}</span>
          </button>
          ${groupOrder.map((g) => {
            const arr = itemsByGroup.get(g.name) || [];
            const gPacked = arr.filter((i) => i.isPacked).length;
            const isSel = filterKey === g.name;
            return `
              <button type="button" class="pack-cat-chip ${isSel ? 'active' : ''}" data-pack-filter="${escapeHtml(g.name)}">
                <span class="pack-cat-chip-top">${iconHtml(g.icon)}<span>${escapeHtml(g.name)}</span></span>
                <span class="pack-cat-chip-count">${gPacked}/${arr.length}</span>
              </button>
            `;
          }).join('')}
        </div>

        <div class="pack-groups-wrap">
          ${visibleGroups.length === 0 ? `
            <div class="empty-card" style="text-align:center;align-items:center;">
              <div class="empty-card-title">${allItems.length === 0 ? '這份行李清單還沒有用品' : '此篩選條件下尚無用品'}</div>
              <div class="subhead">點擊右上角「＋」或下方按鈕新增用品，並自由設定用途分類與存放位置。</div>
              <button type="button" class="primary-btn" id="btn-empty-add-item" style="margin-top:6px;">新增用品</button>
            </div>
          ` : visibleGroups.map((g) => {
            const arr = itemsByGroup.get(g.name) || [];
            const gPacked = arr.filter((i) => i.isPacked).length;
            const gUnpacked = arr.length - gPacked;
            const isExp = filterKey !== 'all' || expandedSet.has(g.name);
            const animCls = ui.animatePackingGroup === g.name ? 'anim-soft' : '';
            return `
              <section class="pack-group-block">
                <button type="button" class="pack-group-header ${isExp ? 'expanded' : ''}" data-toggle-group="${escapeHtml(g.name)}">
                  <span class="pack-group-left">
                    ${iconHtml(g.icon)}
                    <span class="pack-group-title">${escapeHtml(g.name)}</span>
                  </span>
                  <span class="pack-group-right">
                    <span class="pack-group-counts">
                      <span class="pack-unpacked-text ${gUnpacked === 0 && arr.length > 0 ? 'done' : ''}">
                        ${arr.length === 0 ? '尚無項目' : (gUnpacked === 0 ? '已全部準備' : `未準備 ${gUnpacked} 件`)}
                      </span>
                      <span class="pack-ratio-text">${gPacked}/${arr.length}</span>
                    </span>
                    ${iconHtml('chevronDown', 'pack-group-chevron')}
                  </span>
                </button>

                ${isExp && arr.length > 0 ? `
                  <div class="pack-items-card ${animCls}">
                    ${arr.map((item) => {
                      const secondaryInfo = groupBy === 'location'
                        ? `分類：${item.category}`
                        : `存放：${item.location}`;
                      const metaParts = [secondaryInfo, item.notes].filter(Boolean).join(' · ');
                      return `
                        <div class="pack-item-line">
                          <button type="button" class="packing-item-toggle" data-toggle-item="${item.id}">
                            <span style="color:${item.isPacked ? DAY_PALETTE[2] : 'var(--border)'};display:inline-flex;">
                              ${iconHtml(item.isPacked ? 'checkCircle' : 'circle')}
                            </span>
                            <span class="pack-item-body">
                              <span class="pack-item-title-row">
                                <span class="packing-item-text ${item.isPacked ? 'packed' : ''}">${escapeHtml(item.name)}</span>
                                ${item.isEssential ? '<span class="pack-badge-essential">必要</span>' : ''}
                                ${item.quantity > 1 ? `<span class="pack-badge-qty">×${item.quantity}</span>` : ''}
                              </span>
                              ${metaParts ? `<span class="pack-item-meta">${escapeHtml(metaParts)}</span>` : ''}
                            </span>
                          </button>
                          <button type="button" class="pack-item-more" data-edit-item="${item.id}" aria-label="編輯用品">
                            ${iconHtml('ellipsis')}
                          </button>
                        </div>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </section>
            `;
          }).join('')}
        </div>
      </div>
    `;
    ui.animatePackingGroup = null;

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-detail-taxonomy').addEventListener('click', () => openPackingTaxonomyModal(groupBy));
    document.getElementById('btn-detail-add-item').addEventListener('click', () => {
      const preset = {};
      if (filterKey !== 'all') {
        if (groupBy === 'category') preset.category = filterKey;
        else preset.location = filterKey;
      }
      openPackingItemModal(list, null, preset);
    });

    const emptyAddBtn = document.getElementById('btn-empty-add-item');
    if (emptyAddBtn) {
      emptyAddBtn.addEventListener('click', () => {
        const preset = {};
        if (filterKey !== 'all') {
          if (groupBy === 'category') preset.category = filterKey;
          else preset.location = filterKey;
        }
        openPackingItemModal(list, null, preset);
      });
    }

    root.querySelectorAll('[data-group-by]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (sub.groupBy === btn.dataset.groupBy) return;
        sub.groupBy = btn.dataset.groupBy;
        sub.filterKey = 'all';
        render();
      });
    });

    document.getElementById('btn-toggle-essential').addEventListener('click', () => {
      sub.onlyEssential = !sub.onlyEssential;
      render();
    });

    root.querySelectorAll('[data-pack-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sub.filterKey = btn.dataset.packFilter;
        if (sub.filterKey !== 'all') {
          expandedSet.add(sub.filterKey);
          ui.animatePackingGroup = sub.filterKey;
        }
        render();
      });
    });

    root.querySelectorAll('[data-toggle-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gName = btn.dataset.toggleGroup;
        if (sub.filterKey !== 'all') {
          sub.filterKey = 'all';
          expandedSet.add(gName);
        } else if (expandedSet.has(gName)) {
          expandedSet.delete(gName);
        } else {
          expandedSet.add(gName);
          ui.animatePackingGroup = gName;
        }
        render();
      });
    });

    root.querySelectorAll('[data-toggle-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = list.items.find((i) => i.id === btn.dataset.toggleItem);
        if (item) {
          item.isPacked = !item.isPacked;
          saveState();
          render();
        }
      });
    });

    root.querySelectorAll('[data-edit-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = list.items.find((i) => i.id === btn.dataset.editItem);
        if (item) openPackingItemModal(list, item);
      });
    });
  }

  function openPackingItemModal(list, existingItem, preset = {}) {
    const isEdit = Boolean(existingItem);
    const defaultCat = (state.packingCategories[0] && state.packingCategories[0].name) || '重要物品';
    const defaultLoc = (state.packingLocations[0] && state.packingLocations[0].name) || '隨身包';

    let selectedCat = existingItem ? existingItem.category : (preset.category || defaultCat);
    let selectedLoc = existingItem ? existingItem.location : (preset.location || defaultLoc);
    let isEssential = existingItem ? Boolean(existingItem.isEssential) : false;
    let quantity = existingItem ? Math.max(1, Number(existingItem.quantity || 1)) : 1;
    let openDrawer = null; // 'cat' | 'loc' | null

    openModal({
      title: isEdit ? '編輯用品' : '新增用品',
      confirmText: '儲存',
      bodyHtml: `
        <div class="ios-section-label">用品</div>
        <div class="ios-form-card">
          <div class="ios-form-row">
            <input class="ios-bare-input" id="f-item-name" placeholder="例如：行動電源" value="${escapeHtml(existingItem ? existingItem.name : '')}" />
          </div>

          <div class="ios-form-row">
            <span class="ios-row-label">用途分類</span>
            <button type="button" class="ios-picker-trigger" id="btn-pick-cat">
              <span id="f-cat-icon">${iconHtml(getPackingCategoryIcon(selectedCat))}</span>
              <span class="picker-val" id="f-cat-val">${escapeHtml(selectedCat)}</span>
              ${iconHtml('chevronsUpDown')}
            </button>
          </div>
          <div id="f-cat-drawer" class="ios-picker-drawer" hidden></div>
          <div class="ios-row-hint">例如：行動電源的用途是「3C用品」，點上方可選擇或自訂分類</div>

          <div class="ios-form-row">
            <span class="ios-row-label">存放位置</span>
            <button type="button" class="ios-picker-trigger" id="btn-pick-loc">
              <span id="f-loc-icon">${iconHtml(getPackingLocationIcon(selectedLoc))}</span>
              <span class="picker-val" id="f-loc-val">${escapeHtml(selectedLoc)}</span>
              ${iconHtml('chevronsUpDown')}
            </button>
          </div>
          <div id="f-loc-drawer" class="ios-picker-drawer" hidden></div>
          <div class="ios-row-hint">例如：這件用品實際收在「行李袋」，點上方可選擇或自訂位置</div>

          <div class="ios-form-row">
            <span class="ios-row-label">必要項目</span>
            <button type="button" class="ios-switch ${isEssential ? 'on' : ''}" id="btn-item-essential" role="switch" aria-checked="${isEssential}" aria-label="是否是必要項目">
              <span class="ios-switch-knob"></span>
            </button>
          </div>

          <div class="ios-form-row">
            <span class="ios-row-label" id="f-qty-label">數量：${quantity}</span>
            <div class="ios-qty-pill">
              <button type="button" class="ios-qty-btn" id="btn-qty-minus" aria-label="減少數量">−</button>
              <span class="ios-qty-divider"></span>
              <button type="button" class="ios-qty-btn" id="btn-qty-plus" aria-label="增加數量">＋</button>
            </div>
          </div>
        </div>

        <div class="ios-section-label">備註</div>
        <div class="ios-form-card">
          <textarea class="ios-bare-textarea" id="f-item-notes" placeholder="尺寸、顏色、旅行組或拋棄式提醒（選填）">${escapeHtml(existingItem ? existingItem.notes : '')}</textarea>
        </div>

        ${isEdit ? '<button type="button" class="pill-action-btn danger" id="btn-delete-item" style="width:100%;padding:12px;">刪除此用品</button>' : ''}
      `,
      onMount(el) {
        const catDrawer = el.querySelector('#f-cat-drawer');
        const locDrawer = el.querySelector('#f-loc-drawer');
        const catIconEl = el.querySelector('#f-cat-icon');
        const catValEl = el.querySelector('#f-cat-val');
        const locIconEl = el.querySelector('#f-loc-icon');
        const locValEl = el.querySelector('#f-loc-val');

        const renderDrawer = (type) => {
          const isCat = type === 'cat';
          const drawer = isCat ? catDrawer : locDrawer;
          const items = isCat ? state.packingCategories : state.packingLocations;
          const currentVal = isCat ? selectedCat : selectedLoc;

          drawer.innerHTML = `
            ${items.map((opt) => `
              <div class="ios-picker-opt ${opt.name === currentVal ? 'selected' : ''}">
                <button type="button" class="ios-picker-opt-main" data-pick-val="${escapeHtml(opt.name)}">
                  <span class="ios-picker-check">${opt.name === currentVal ? iconHtml('check') : ''}</span>
                  ${iconHtml(opt.icon)}
                  <span>${escapeHtml(opt.name)}</span>
                </button>
                ${items.length > 1 ? `<button type="button" class="ios-picker-del" data-del-opt="${escapeHtml(opt.name)}" aria-label="刪除${escapeHtml(opt.name)}">${iconHtml('trash')}</button>` : ''}
              </div>
            `).join('')}
            <div class="ios-picker-add-row">
              <input class="ios-picker-add-input" data-add-input placeholder="${isCat ? '新增自訂分類...' : '新增存放位置...'}" />
              <button type="button" class="ios-picker-add-btn" data-add-btn>新增</button>
            </div>
          `;

          drawer.querySelectorAll('[data-pick-val]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const v = btn.dataset.pickVal;
              if (isCat) {
                selectedCat = v;
                catValEl.textContent = v;
                catIconEl.innerHTML = iconHtml(getPackingCategoryIcon(v));
              } else {
                selectedLoc = v;
                locValEl.textContent = v;
                locIconEl.innerHTML = iconHtml(getPackingLocationIcon(v));
              }
              openDrawer = null;
              syncDrawers();
            });
          });

          drawer.querySelectorAll('[data-del-opt]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const targetName = btn.dataset.delOpt;
              if (items.length <= 1) {
                showToast('至少需保留 1 個選項');
                return;
              }
              if (isCat) {
                state.packingCategories = state.packingCategories.filter((c) => c.name !== targetName);
                if (selectedCat === targetName) {
                  selectedCat = state.packingCategories[0].name;
                  catValEl.textContent = selectedCat;
                  catIconEl.innerHTML = iconHtml(getPackingCategoryIcon(selectedCat));
                }
              } else {
                state.packingLocations = state.packingLocations.filter((l) => l.name !== targetName);
                if (selectedLoc === targetName) {
                  selectedLoc = state.packingLocations[0].name;
                  locValEl.textContent = selectedLoc;
                  locIconEl.innerHTML = iconHtml(getPackingLocationIcon(selectedLoc));
                }
              }
              saveState();
              showToast(`已刪除「${targetName}」`);
              renderDrawer(type);
            });
          });

          const addInput = drawer.querySelector('[data-add-input]');
          const addCustom = () => {
            const name = addInput.value.trim();
            if (!name) return;
            if (items.some((x) => x.name === name)) {
              showToast('此名稱已存在');
              return;
            }
            const icon = isCat ? 'tag' : 'bag';
            items.push({ name, icon });
            saveState();
            if (isCat) {
              selectedCat = name;
              catValEl.textContent = name;
              catIconEl.innerHTML = iconHtml(icon);
            } else {
              selectedLoc = name;
              locValEl.textContent = name;
              locIconEl.innerHTML = iconHtml(icon);
            }
            showToast(`已新增「${name}」`);
            renderDrawer(type);
          };
          drawer.querySelector('[data-add-btn]').addEventListener('click', addCustom);
          addInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addCustom();
            }
          });
        };

        const syncDrawers = () => {
          catDrawer.hidden = openDrawer !== 'cat';
          locDrawer.hidden = openDrawer !== 'loc';
          if (openDrawer === 'cat') renderDrawer('cat');
          if (openDrawer === 'loc') renderDrawer('loc');
        };

        el.querySelector('#btn-pick-cat').addEventListener('click', () => {
          openDrawer = openDrawer === 'cat' ? null : 'cat';
          syncDrawers();
        });

        el.querySelector('#btn-pick-loc').addEventListener('click', () => {
          openDrawer = openDrawer === 'loc' ? null : 'loc';
          syncDrawers();
        });

        const sw = el.querySelector('#btn-item-essential');
        sw.addEventListener('click', () => {
          isEssential = !isEssential;
          sw.classList.toggle('on', isEssential);
          sw.setAttribute('aria-checked', String(isEssential));
        });

        const qtyLabel = el.querySelector('#f-qty-label');
        const updateQty = () => {
          qtyLabel.textContent = `數量：${quantity}`;
        };
        el.querySelector('#btn-qty-minus').addEventListener('click', () => {
          quantity = Math.max(1, quantity - 1);
          updateQty();
        });
        el.querySelector('#btn-qty-plus').addEventListener('click', () => {
          quantity = Math.min(99, quantity + 1);
          updateQty();
        });

        const delBtn = el.querySelector('#btn-delete-item');
        if (delBtn && isEdit) {
          delBtn.addEventListener('click', () => {
            if (!confirm(`確定要刪除「${existingItem.name}」嗎？`)) return;
            list.items = list.items.filter((i) => i.id !== existingItem.id);
            saveState();
            showToast('已刪除用品');
            el.querySelector('#modal-cancel').click();
            render();
          });
        }
      },
      onConfirm(el) {
        const name = el.querySelector('#f-item-name').value.trim();
        if (!name) {
          showToast('請輸入用品名稱');
          return false;
        }
        const notes = el.querySelector('#f-item-notes').value.trim();

        if (isEdit) {
          existingItem.name = name;
          existingItem.category = selectedCat;
          existingItem.location = selectedLoc;
          existingItem.isEssential = isEssential;
          existingItem.quantity = quantity;
          existingItem.notes = notes;
          showToast('已更新用品');
        } else {
          list.items.push({
            id: uid(),
            name,
            category: selectedCat,
            location: selectedLoc,
            isEssential,
            quantity,
            notes,
            isPacked: false,
            createdAt: Date.now(),
          });
          // 自動展開新加入的分類讓使用者立刻看到
          const catMapKey = `${list.id}:category`;
          if (!ui.packingExpandedByList.has(catMapKey)) ui.packingExpandedByList.set(catMapKey, new Set());
          ui.packingExpandedByList.get(catMapKey).add(selectedCat);
          const locMapKey = `${list.id}:location`;
          if (!ui.packingExpandedByList.has(locMapKey)) ui.packingExpandedByList.set(locMapKey, new Set());
          ui.packingExpandedByList.get(locMapKey).add(selectedLoc);
          showToast(`已加入「${name}」`);
        }

        saveState();
        render();
        return true;
      },
    });
  }

  function openPackingTaxonomyModal(initialTab = 'category') {
    let tab = initialTab === 'location' ? 'location' : 'category';

    openModal({
      title: '管理分類與存放位置',
      confirmText: '完成',
      bodyHtml: `
        <div class="segmented" role="tablist">
          <button type="button" class="seg-btn ${tab === 'category' ? 'active' : ''}" data-tax-tab="category">用途分類</button>
          <button type="button" class="seg-btn ${tab === 'location' ? 'active' : ''}" data-tax-tab="location">存放位置</button>
        </div>
        <div class="ios-picker-add-row">
          <input class="ios-picker-add-input" id="f-tax-input" placeholder="" />
          <button type="button" class="ios-picker-add-btn" id="btn-tax-add">新增</button>
        </div>
        <div class="taxonomy-list" id="f-tax-list"></div>
      `,
      onMount(el) {
        const input = el.querySelector('#f-tax-input');
        const listEl = el.querySelector('#f-tax-list');

        const draw = () => {
          const isCat = tab === 'category';
          const arr = isCat ? state.packingCategories : state.packingLocations;
          input.placeholder = isCat ? '輸入新用途分類名稱...' : '輸入新存放位置名稱...';
          el.querySelectorAll('[data-tax-tab]').forEach((b) => {
            b.classList.toggle('active', b.dataset.taxTab === tab);
          });
          listEl.innerHTML = arr.map((opt, idx) => `
            <div class="taxonomy-row">
              ${iconHtml(opt.icon)}
              <span class="taxonomy-name">${escapeHtml(opt.name)}</span>
              <div class="taxonomy-actions">
                <button type="button" class="taxonomy-move-btn" data-tax-move="${idx}" data-tax-dir="-1" aria-label="上移 ${escapeHtml(opt.name)}" ${idx === 0 ? 'disabled' : ''}>${iconHtml('chevronUp')}</button>
                <button type="button" class="taxonomy-move-btn" data-tax-move="${idx}" data-tax-dir="1" aria-label="下移 ${escapeHtml(opt.name)}" ${idx === arr.length - 1 ? 'disabled' : ''}>${iconHtml('chevronDown')}</button>
                ${arr.length > 1 ? `<button type="button" class="ios-picker-del" data-tax-del="${escapeHtml(opt.name)}" aria-label="刪除 ${escapeHtml(opt.name)}">${iconHtml('trash')}</button>` : ''}
              </div>
            </div>
          `).join('');

          listEl.querySelectorAll('[data-tax-move]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const fromIdx = Number(btn.dataset.taxMove);
              const dir = Number(btn.dataset.taxDir);
              const toIdx = fromIdx + dir;
              const targetArr = isCat ? state.packingCategories : state.packingLocations;
              if (toIdx < 0 || toIdx >= targetArr.length) return;
              const [moved] = targetArr.splice(fromIdx, 1);
              targetArr.splice(toIdx, 0, moved);
              saveState();
              draw();
              render();
            });
          });

          listEl.querySelectorAll('[data-tax-del]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const target = btn.dataset.taxDel;
              if (arr.length <= 1) {
                showToast('至少需保留 1 個項目');
                return;
              }
              if (isCat) state.packingCategories = state.packingCategories.filter((c) => c.name !== target);
              else state.packingLocations = state.packingLocations.filter((l) => l.name !== target);
              saveState();
              showToast(`已刪除「${target}」`);
              draw();
              render();
            });
          });
        };

        const addItem = () => {
          const name = input.value.trim();
          if (!name) return;
          const isCat = tab === 'category';
          const arr = isCat ? state.packingCategories : state.packingLocations;
          if (arr.some((x) => x.name === name)) {
            showToast('此名稱已存在');
            return;
          }
          arr.push({ name, icon: isCat ? 'tag' : 'bag' });
          saveState();
          input.value = '';
          showToast(`已新增「${name}」`);
          draw();
          render();
        };

        el.querySelectorAll('[data-tax-tab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            tab = btn.dataset.taxTab;
            draw();
          });
        });
        el.querySelector('#btn-tax-add').addEventListener('click', addItem);
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addItem();
          }
        });
        draw();
      },
      onConfirm() {
        render();
        return true;
      },
    });
  }

  // ─── 8. 個人頁 (ProfileView) ───
  function renderProfile(root) {
    const uniqueCountries = new Set(
      state.trips.map((t) => (t.country || '').trim()).filter(Boolean)
    ).size;
    const hasAiKey = Boolean(getGeminiApiKey());

    root.innerHTML = `
      <div class="page-pad">
        <div class="profile-head">
          <button type="button" class="avatar-edit-wrap" id="btn-change-avatar" aria-label="更換個人頭貼">
            <div class="avatar-lg">${renderAvatarContent(state.userName, state.userAvatar)}</div>
            <span class="avatar-cam-badge">${iconHtml('camera')}</span>
          </button>
          <div class="profile-name-col">
            <div class="profile-name">${escapeHtml(state.userName || 'K')}</div>
            ${state.userAvatar ? '<button type="button" class="avatar-reset-btn" id="btn-reset-avatar">恢復預設文字頭貼</button>' : '<div class="caption">點擊頭貼更換相片</div>'}
          </div>
          <button type="button" class="profile-edit-btn" id="btn-edit-name" aria-label="修改名稱">
            ${iconHtml('pencil')}
          </button>
        </div>

        <div class="transit-decor" aria-hidden="true">
          <div class="transit-decor-solid"></div>
          <div class="transit-decor-node"><div class="transit-decor-dot"></div></div>
          <div class="transit-decor-dashed"></div>
        </div>

        <div class="stats-card">
          <div class="stat-col">
            <div class="stat-num">${uniqueCountries}</div>
            <div class="caption">國家總數</div>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-col">
            <div class="stat-num">${state.trips.length}</div>
            <div class="caption">旅程總數</div>
          </div>
        </div>

        <div class="settings-card">
          <div class="settings-block">
            <div class="settings-label">
              ${iconHtml('appearance')}
              <span>外觀</span>
            </div>
            <div class="segmented" role="radiogroup" aria-label="外觀設定">
              ${APPEARANCES.map((m) => `
                <button type="button" class="seg-btn ${state.appearance === m.key ? 'active' : ''}" data-appearance="${m.key}">${m.label}</button>
              `).join('')}
            </div>
          </div>

          <button type="button" class="settings-row-btn" id="btn-font-picker">
            <span class="settings-row-left">${iconHtml('typeFont')}<span>字體設定</span></span>
            <span class="api-key-row">
              <span class="api-badge ${state.fontFamily && state.fontFamily !== 'system' ? 'active' : ''}">${escapeHtml(getFontOption(state.fontFamily).label)}</span>
              ${iconHtml('chevronRight', 'chevron')}
            </span>
          </button>

          <button type="button" class="settings-row-btn" id="btn-ai-key">
            <span class="settings-row-left">${iconHtml('sparkles')}<span>AI 功能設定（Gemini Key）</span></span>
            <span class="api-key-row">
              <span class="api-badge ${hasAiKey ? 'active' : ''}">${hasAiKey ? '已設定' : '未設定'}</span>
              ${iconHtml('chevronRight', 'chevron')}
            </span>
          </button>

          <button type="button" class="settings-row-btn" id="btn-profile-map-config">
            <span class="settings-row-left">${iconHtml('map')}<span>地圖引擎設定</span></span>
            <span class="api-key-row">
              <span class="api-badge active">${escapeHtml(getMapProviderLabel(getMapConfig().provider))}</span>
              ${iconHtml('chevronRight', 'chevron')}
            </span>
          </button>

          <button type="button" class="settings-row-btn" id="btn-export-json">
            <span class="settings-row-left">${iconHtml('upload')}<span>備份資料（匯出 JSON）</span></span>
            ${iconHtml('chevronRight', 'chevron')}
          </button>

          <button type="button" class="settings-row-btn" id="btn-import-json">
            <span class="settings-row-left">${iconHtml('download')}<span>還原資料（匯入 JSON）</span></span>
            ${iconHtml('chevronRight', 'chevron')}
          </button>
        </div>

        ${ui.backupMessage ? `<div class="caption" style="text-align:center;margin-top:14px;">${escapeHtml(ui.backupMessage)}</div>` : ''}

        <footer class="version-footer">
          <div class="version-meta">
            <div>TransitTrip PWA · ${APP_VERSION}</div>
            <div>版本更新時間：${APP_BUILD_TIME}</div>
          </div>
          <button type="button" class="version-check-btn" id="btn-check-update">檢查更新</button>
        </footer>
      </div>
    `;

    document.getElementById('btn-change-avatar').addEventListener('click', () => {
      const input = document.getElementById('avatar-file-input');
      input.value = '';
      input.click();
    });

    const resetAvatarBtn = document.getElementById('btn-reset-avatar');
    if (resetAvatarBtn) {
      resetAvatarBtn.addEventListener('click', () => {
        state.userAvatar = '';
        saveState();
        showToast('已恢復預設頭貼');
        render();
      });
    }

    document.getElementById('btn-font-picker').addEventListener('click', openFontPickerModal);
    document.getElementById('btn-ai-key').addEventListener('click', openAiKeyModal);
    document.getElementById('btn-profile-map-config').addEventListener('click', openMapConfigModal);

    const checkBtn = document.getElementById('btn-check-update');
    if (checkBtn) {
      checkBtn.addEventListener('click', async () => {
        checkBtn.disabled = true;
        checkBtn.textContent = '檢查中...';
        showToast('正在向伺服器確認最新版本...');
        try {
          const res = await fetch(`./version.json?_=${Date.now()}`, { cache: 'no-store' });
          if (!res.ok) throw new Error('無法取得版本資訊');
          const remote = await res.json();
          const hasNew =
            (remote.version && remote.version !== APP_VERSION) ||
            (remote.buildTime && remote.buildTime !== APP_BUILD_TIME);

          if (!hasNew) {
            if ('serviceWorker' in navigator) {
              const reg = await navigator.serviceWorker.getRegistration();
              if (reg) reg.update().catch(() => {});
            }
            showToast(`目前已是最新版本（${APP_VERSION}）`);
            checkBtn.disabled = false;
            checkBtn.textContent = '檢查更新';
            return;
          }

          // 更新前先安全同步本機資料至 localStorage 備份與 IndexedDB（絕不影響手機既有資料）
          saveState(state);
          try {
            await idbSetState(JSON.stringify(state));
          } catch (_) {}

          showToast(`發現新版 ${remote.version}，已保存本機資料，正在更新...`);
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map((r) => r.unregister()));
          }
          if ('caches' in window) {
            const keys = await caches.keys();
            // 僅清除程式快取，保留已下載的字體快取與所有使用者本機資料
            await Promise.all(keys.filter((k) => !k.startsWith('transittrip-fonts')).map((k) => caches.delete(k)));
          }
          const cleanUrl = `${location.origin}${location.pathname}?_u=${Date.now()}`;
          setTimeout(() => location.replace(cleanUrl), 350);
        } catch (_) {
          showToast('無法連線檢查更新，請確認網路狀態');
          checkBtn.disabled = false;
          checkBtn.textContent = '檢查更新';
        }
      });
    }

    document.getElementById('btn-edit-name').addEventListener('click', () => {
      openModal({
        title: '修改名稱',
        confirmText: '儲存',
        bodyHtml: `
          <div class="form-group">
            <label class="form-label" for="f-user-name">輸入你的名稱</label>
            <input class="form-input" id="f-user-name" value="${escapeHtml(state.userName || 'K')}" />
          </div>
        `,
        onConfirm(el) {
          const val = el.querySelector('#f-user-name').value.trim();
          if (!val) {
            showToast('名稱不可空白');
            return false;
          }
          state.userName = val;
          saveState();
          showToast('已更新名稱');
          render();
          return true;
        },
      });
    });

    root.querySelectorAll('[data-appearance]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.appearance = btn.dataset.appearance;
        saveState();
        render();
      });
    });

    document.getElementById('btn-export-json').addEventListener('click', exportBackupJson);
    document.getElementById('btn-import-json').addEventListener('click', () => {
      const input = document.getElementById('import-json-input');
      input.value = '';
      input.click();
    });
  }

  function openFontPickerModal() {
    let draftFont = getFontOption(state.fontFamily).key;
    openModal({
      title: '字體設定',
      confirmText: '套用',
      bodyHtml: `
        <div class="font-option-list" id="font-option-list">
          ${FONT_OPTIONS.map((f) => `
            <button type="button" class="font-option-card ${f.key === draftFont ? 'active' : ''}" data-font-key="${f.key}">
              <div class="font-option-main">
                <div class="font-option-head">
                  <span class="font-option-name" style="font-family:${f.previewFamily};">${escapeHtml(f.label)}</span>
                  <span class="font-option-sub">${escapeHtml(f.sub)}</span>
                </div>
                <div class="font-option-sample" style="font-family:${f.previewFamily};">旅途風景 · 東京 5 日 · 10:30</div>
              </div>
              <span class="font-option-check">${iconHtml('check')}</span>
            </button>
          `).join('')}
        </div>
        <div class="caption" style="margin-top:12px;line-height:1.55;">
          首次切換自訂字體時會下載該字體檔並快取於裝置中，之後離線與更新都能直接秒開使用。
        </div>
      `,
      onMount(el) {
        el.querySelectorAll('[data-font-key]').forEach((btn) => {
          btn.addEventListener('click', () => {
            draftFont = btn.dataset.fontKey;
            el.querySelectorAll('[data-font-key]').forEach((b) => b.classList.toggle('active', b === btn));
          });
        });
      },
      onConfirm() {
        const opt = getFontOption(draftFont);
        state.fontFamily = opt.key;
        applyAppearance();
        saveState();
        render();
        if (opt.fullFamily && document.fonts && document.fonts.load) {
          showToast(`已切換「${opt.label}」，首次載入中...`);
          document.fonts.load(`16px "${opt.fullFamily}"`).then(() => {
            showToast(`「${opt.label}」字體已套用完成`);
          }).catch(() => {});
        } else {
          showToast(`已切換為${opt.label}`);
        }
        return true;
      },
    });
  }

  function openAiKeyModal() {
    const currentKey = getGeminiApiKey();
    openModal({
      title: 'AI 功能設定',
      confirmText: '儲存',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="f-gemini-key">Gemini API Key（僅保存在本機）</label>
          <input class="form-input" type="password" id="f-gemini-key" placeholder="貼上 AQ.... 或 AIza... 開頭的金鑰" value="${escapeHtml(currentKey)}" autocomplete="off" />
        </div>
        <div class="caption" style="line-height:1.6;">
          設定你自己的 Google AI Studio（Gemini）API Key 後，即可啟用 App 內的各項 AI 輔助功能（例如生成日韓系低飽和扁平插畫風國旗，以及後續新增的智慧行程輔助等）。此金鑰<strong>僅保存在你的裝置本機</strong>，不會上傳到 GitHub，也不會匯出到 JSON 備份檔。
        </div>
        ${currentKey ? '<button type="button" class="pill-action-btn danger" id="btn-clear-ai-key">清除已儲存的金鑰</button>' : ''}
      `,
      onMount(el) {
        const clearBtn = el.querySelector('#btn-clear-ai-key');
        if (clearBtn) {
          clearBtn.addEventListener('click', () => {
            el.querySelector('#f-gemini-key').value = '';
          });
        }
      },
      onConfirm(el) {
        const val = el.querySelector('#f-gemini-key').value.trim();
        setGeminiApiKey(val);
        showToast(val ? '已儲存 Gemini API Key' : '已清除 Gemini API Key');
        render();
        return true;
      },
    });
  }

  function exportBackupJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      userName: state.userName || 'K',
      userAvatar: state.userAvatar || '',
      appearance: state.appearance || 'system',
      fontFamily: state.fontFamily || 'system',
      countryFlags: state.countryFlags || {},
      trips: state.trips.map((t) => ({
        title: t.title,
        city: t.city || '',
        country: t.country || '',
        coverImage: t.coverImage || '',
        startDate: parseYMD(t.startDate).toISOString(),
        endDate: parseYMD(t.endDate).toISOString(),
        isPinned: Boolean(t.isPinned),
        days: getSortedDays(t).map((d) => ({
          dayIndex: d.dayIndex,
          date: parseYMD(d.date).toISOString(),
          stops: getSortedStops(d).map((s) => {
            const [hh, mm] = (s.startTime || '09:00').split(':').map(Number);
            const dt = parseYMD(d.date);
            dt.setHours(hh || 0, mm || 0, 0, 0);
            const dur = Number(s.durationMinutes);
            return {
              title: s.title,
              category: s.category || '其他',
              startTime: dt.toISOString(),
              durationMinutes: Number.isFinite(dur) && dur > 0 ? Math.round(dur) : null,
              transitEstimate: s.transitEstimate || '',
              address: s.address || '',
              notes: s.notes || '',
              lat: typeof s.lat === 'number' ? s.lat : undefined,
              lng: typeof s.lng === 'number' ? s.lng : undefined,
            };
          }),
        })),
      })),
      packingCategories: state.packingCategories || DEFAULT_PACKING_CATEGORIES,
      packingLocations: state.packingLocations || DEFAULT_PACKING_LOCATIONS,
      packingTaxonomyV2Migrated: true,
      packingLists: state.packingLists.map((l) => ({
        name: l.name,
        isPinned: Boolean(l.isPinned),
        items: (l.items || []).map((i) => ({
          name: i.name,
          category: i.category || '個人用品',
          location: i.location || '行李袋',
          isEssential: Boolean(i.isEssential),
          quantity: Math.max(1, Number(i.quantity || 1)),
          notes: i.notes || '',
          isPacked: Boolean(i.isPacked),
        })),
      })),
    };

    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = toYMD(new Date()).replace(/-/g, '');
    a.href = url;
    a.download = `TransitTrip_Backup_${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    ui.backupMessage = '備份已匯出為 JSON 檔案。';
    showToast('已下載 JSON 備份檔');
    render();
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || ''));
        if (!Array.isArray(data.trips) || !Array.isArray(data.packingLists)) {
          throw new Error('格式不符合 TransitTrip 備份檔');
        }
        if (!confirm(`確定要匯入備份檔嗎？將還原 ${data.trips.length} 筆行程與 ${data.packingLists.length} 份行李清單（會覆蓋目前資料）。`)) {
          return;
        }

        const normalizeYMD = (v) => {
          if (!v) return toYMD(new Date());
          if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
          const d = new Date(v);
          return Number.isNaN(d.getTime()) ? toYMD(new Date()) : toYMD(d);
        };

        const normalizeHHMM = (v) => {
          if (!v) return '09:00';
          if (/^\d{2}:\d{2}$/.test(v)) return v;
          const d = new Date(v);
          return Number.isNaN(d.getTime()) ? '09:00' : `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
        };

        state.userName = data.userName || state.userName || 'K';
        if (typeof data.userAvatar === 'string') state.userAvatar = data.userAvatar;
        if (typeof data.appearance === 'string' && APPEARANCES.some((a) => a.key === data.appearance)) {
          state.appearance = data.appearance;
        }
        if (typeof data.fontFamily === 'string' && FONT_OPTIONS.some((f) => f.key === data.fontFamily)) {
          state.fontFamily = data.fontFamily;
        }
        if (data.countryFlags && typeof data.countryFlags === 'object') state.countryFlags = data.countryFlags;
        state.trips = data.trips.map((t) => {
          const sDate = normalizeYMD(t.startDate);
          const eDate = normalizeYMD(t.endDate);
          const days = Array.isArray(t.days) && t.days.length > 0
            ? t.days.map((d, idx) => ({
                id: uid(),
                dayIndex: typeof d.dayIndex === 'number' ? d.dayIndex : idx,
                date: normalizeYMD(d.date || addDaysYMD(sDate, idx)),
                stops: (d.stops || []).map((s) => {
                  const dur = Number(s.durationMinutes);
                  return {
                    id: uid(),
                    title: s.title || '未命名站點',
                    category: s.category || '其他',
                    startTime: normalizeHHMM(s.startTime),
                    durationMinutes: Number.isFinite(dur) && dur > 0 ? Math.round(dur) : null,
                    transitEstimate: s.transitEstimate || '',
                    address: s.address || '',
                    notes: s.notes || '',
                    ...(typeof s.lat === 'number' && typeof s.lng === 'number' ? { lat: s.lat, lng: s.lng } : {}),
                  };
                }),
              }))
            : buildDaysRange(sDate, eDate);
          return {
            id: uid(),
            title: t.title || '未命名行程',
            city: t.city || '',
            country: t.country || '',
            coverImage: typeof t.coverImage === 'string' ? t.coverImage : '',
            startDate: sDate,
            endDate: eDate,
            isPinned: Boolean(t.isPinned),
            createdAt: new Date().toISOString(),
            days,
          };
        });

        if (Array.isArray(data.packingCategories) && data.packingCategories.length > 0) {
          state.packingCategories = data.packingCategories;
        } else {
          state.packingCategories = DEFAULT_PACKING_CATEGORIES.map((c) => ({ ...c }));
        }
        if (Array.isArray(data.packingLocations) && data.packingLocations.length > 0) {
          state.packingLocations = data.packingLocations;
        } else {
          state.packingLocations = DEFAULT_PACKING_LOCATIONS.map((l) => ({ ...l }));
        }

        state.packingLists = data.packingLists.map((l, lIdx) => ({
          id: uid(),
          name: l.name || '未命名清單',
          isPinned: Boolean(l.isPinned),
          createdAt: new Date(Date.now() - lIdx * 1000).toISOString(),
          items: (l.items || []).map((item, iIdx) => ({
            id: uid(),
            name: item.name || '',
            category: item.category || '個人用品',
            location: item.location || '行李袋',
            isEssential: Boolean(item.isEssential),
            quantity: Math.max(1, Number(item.quantity || 1)),
            notes: typeof item.notes === 'string' ? item.notes : '',
            isPacked: Boolean(item.isPacked),
            createdAt: iIdx + 1,
          })),
        }));

        state.packingTaxonomyV2Migrated = Boolean(data.packingTaxonomyV2Migrated);
        normalizePackingState(state);

        saveState();
        ui.backupMessage = `已成功還原 ${state.trips.length} 筆行程與 ${state.packingLists.length} 份行李清單。`;
        showToast('備份還原成功');
        render();
      } catch (err) {
        ui.backupMessage = `還原失敗：${err.message}`;
        showToast('備份檔格式錯誤');
        render();
      }
    };
    reader.readAsText(file, 'utf-8');
  }

  document.getElementById('import-json-input').addEventListener('change', (e) => {
    handleImportFile(e.target.files && e.target.files[0]);
  });

  document.getElementById('avatar-file-input').addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      showToast('正在處理頭貼相片...');
      state.userAvatar = await compressImageFile(file, 256, 256, 0.82);
      saveState();
      showToast('已更新個人頭貼');
      render();
    } catch (err) {
      showToast(err.message || '頭貼處理失敗');
    }
  });

  // ─── 共用 Bottom Sheet Modal ───
  function openModal({ title, confirmText, bodyHtml, onMount, onConfirm }) {
    const root = document.getElementById('modal-root');
    root.classList.remove('closing');
    root.hidden = false;
    document.body.classList.add('modal-open');
    root.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
        <div class="sheet-header">
          <button type="button" class="text-btn" id="modal-cancel">取消</button>
          <div class="sheet-title">${escapeHtml(title)}</div>
          <button type="button" class="text-btn" id="modal-confirm" style="font-weight:700;">${escapeHtml(confirmText)}</button>
        </div>
        <div class="sheet-body">${bodyHtml}</div>
      </div>
    `;

    let isClosing = false;
    const close = () => {
      if (isClosing) return;
      isClosing = true;
      root.classList.add('closing');
      document.body.classList.remove('modal-open');
      setTimeout(() => {
        root.hidden = true;
        root.classList.remove('closing');
        root.innerHTML = '';
      }, 175);
    };

    root.onclick = (e) => {
      if (e.target === root) close();
    };
    root.querySelector('#modal-cancel').addEventListener('click', close);
    root.querySelector('#modal-confirm').addEventListener('click', () => {
      if (onConfirm(root) !== false) close();
    });

    if (onMount) onMount(root);
    const firstInput = root.querySelector('input');
    if (firstInput) setTimeout(() => firstInput.focus(), 80);
  }

  // 清理強制更新後網址列的 ?_u= 參數，保持網址乾淨
  if (location.search.includes('_u=') && window.history && history.replaceState) {
    history.replaceState(null, '', location.pathname + location.hash);
  }

  // ─── 註冊離線 Service Worker（繞過 HTTP 快取檢查 sw.js） ───
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
    });
  }

  // 啟動
  render();
})();
