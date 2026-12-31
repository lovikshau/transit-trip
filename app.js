/* TransitTrip PWA — 完整移植自 iOS SwiftUI TransitTrip */
(() => {
  'use strict';

  const STORAGE_KEY = 'transittrip_state_v1';
  const STORAGE_BACKUP_KEY = 'transittrip_state_v1_backup';
  const IDB_NAME = 'TransitTripStorage';
  const IDB_STORE = 'kv';
  const IDB_STATE_KEY = 'state_v1';
  const GEOCACHE_KEY = 'transittrip_geocache_v1';
  const WEATHER_CACHE_KEY = 'transittrip_weather_cache_v2';
  const FX_CACHE_KEY = 'transittrip_fx_cache_v1';
  const GEMINI_KEY_STORAGE = 'transittrip_gemini_key_v1';
  const MAP_CONFIG_STORAGE = 'transittrip_map_config_v1';
  const APP_VERSION = 'v1.27';
  const APP_BUILD_TIME = '2027/01/01 00:55';

  const CURRENCIES = [
    { code: 'TWD', name: '台幣', fallbackRate: 1 },
    { code: 'JPY', name: '日圓', fallbackRate: 0.205 },
    { code: 'USD', name: '美元', fallbackRate: 32.5 },
    { code: 'KRW', name: '韓元', fallbackRate: 0.0235 },
    { code: 'EUR', name: '歐元', fallbackRate: 35.0 },
    { code: 'GBP', name: '英鎊', fallbackRate: 41.2 },
    { code: 'HKD', name: '港幣', fallbackRate: 4.18 },
    { code: 'SGD', name: '新幣', fallbackRate: 24.3 },
    { code: 'THB', name: '泰銖', fallbackRate: 0.95 },
    { code: 'AUD', name: '澳幣', fallbackRate: 21.0 },
    { code: 'CAD', name: '加幣', fallbackRate: 23.0 },
    { code: 'CNY', name: '人民幣', fallbackRate: 4.48 },
    { code: 'CHF', name: '瑞士法郎', fallbackRate: 36.8 },
    { code: 'VND', name: '越南盾', fallbackRate: 0.00128 },
    { code: 'NZD', name: '紐幣', fallbackRate: 19.2 },
    { code: 'MYR', name: '馬幣', fallbackRate: 7.3 },
    { code: 'PHP', name: '披索', fallbackRate: 0.56 },
  ];

  const COUNTRY_DEFAULT_CURRENCY = {
    TW: 'TWD', JP: 'JPY', KR: 'KRW', US: 'USD', GB: 'GBP',
    HK: 'HKD', MO: 'HKD', SG: 'SGD', TH: 'THB', AU: 'AUD',
    CA: 'CAD', CN: 'CNY', CH: 'CHF', VN: 'VND', NZ: 'NZD',
    MY: 'MYR', PH: 'PHP', FR: 'EUR', IT: 'EUR', DE: 'EUR',
    ES: 'EUR', NL: 'EUR', AT: 'EUR', BE: 'EUR', FI: 'EUR',
    GR: 'EUR', PT: 'EUR', IE: 'EUR',
  };

  const COUNTRY_UTC_OFFSET = {
    TW: 8, HK: 8, MO: 8, CN: 8, SG: 8, MY: 8, PH: 8, BN: 8,
    JP: 9, KR: 9,
    TH: 7, VN: 7, ID: 7, KH: 7, LA: 7,
    MM: 6.5, IN: 5.5, LK: 5.5, NP: 5.75, MV: 5,
    AE: 4, QA: 3, SA: 3, TR: 3, RU: 3,
    GR: 2, FI: 2, EG: 2, ZA: 2, IL: 2,
    FR: 1, IT: 1, DE: 1, CH: 1, ES: 1, NL: 1, AT: 1, CZ: 1, BE: 1, SE: 1, NO: 1, DK: 1, PL: 1, HU: 1, HR: 1,
    GB: 0, IE: 0, IS: 0, PT: 0,
    AU: 10, NZ: 12, GU: 10,
    US: -8, CA: -8, MX: -6, PE: -5, BR: -3, AR: -3, CL: -4,
  };

  const TIMEZONE_OPTIONS = [
    { value: '', label: '自動判斷（依地點／座標）' },
    { value: '8', label: 'UTC+8 台北／香港／新加坡' },
    { value: '9', label: 'UTC+9 東京／大阪／首爾' },
    { value: '7', label: 'UTC+7 曼谷／越南' },
    { value: '10', label: 'UTC+10 雪梨／墨爾本／關島' },
    { value: '11', label: 'UTC+11 雪梨（夏令）' },
    { value: '12', label: 'UTC+12 奧克蘭' },
    { value: '13', label: 'UTC+13 奧克蘭（夏令）' },
    { value: '5.5', label: 'UTC+5:30 印度' },
    { value: '4', label: 'UTC+4 杜拜／阿布達比' },
    { value: '3', label: 'UTC+3 伊斯坦堡' },
    { value: '2', label: 'UTC+2 歐洲夏令／雅典／赫爾辛基' },
    { value: '1', label: 'UTC+1 巴黎／羅馬／柏林／蘇黎世' },
    { value: '0', label: 'UTC+0 倫敦／冰島／里斯本' },
    { value: '-4', label: 'UTC-4 美東（夏令）' },
    { value: '-5', label: 'UTC-5 紐約／多倫多' },
    { value: '-6', label: 'UTC-6 芝加哥／墨西哥城' },
    { value: '-7', label: 'UTC-7 美西（夏令）／丹佛' },
    { value: '-8', label: 'UTC-8 洛杉磯／舊金山／溫哥華' },
    { value: '-10', label: 'UTC-10 夏威夷' },
  ];

  const ISO2_TO_ISO3 = {
    JP: 'JPN', TW: 'TWN', KR: 'KOR', TH: 'THA', VN: 'VNM', SG: 'SGP',
    HK: 'HKG', MO: 'MAC', CN: 'CHN', US: 'USA', CA: 'CAN', GB: 'GBR',
    FR: 'FRN', IT: 'ITA', DE: 'DEU', CH: 'CHE', ES: 'ESP', NL: 'NLD',
    AU: 'AUS', NZ: 'NZL', MY: 'MYS', PH: 'PHL', ID: 'IDN',
  };

  const TRANSPORT_TYPES = [
    { key: '航班', icon: 'airplane' },
    { key: '新幹線・火車', icon: 'tram' },
    { key: '地鐵・公車', icon: 'tram' },
    { key: '客運・接駁', icon: 'tram' },
    { key: '租車・自駕', icon: 'mappin' },
    { key: '渡輪・其他', icon: 'waves' },
  ];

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
    { name: '後背包', icon: 'backpack' },
    { name: '行李箱', icon: 'luggage' },
    { name: '行李袋', icon: 'bag' },
    { name: '盥洗包', icon: 'droplet' },
    { name: '化妝包', icon: 'sparkles' },
    { name: '證件/文件', icon: 'fileText' },
    { name: '手機離線文件', icon: 'smartphone' },
    { name: '其他', icon: 'tag' },
  ];

  const DAY_PALETTE = [
    '#829EAF', // D1
    '#C88F7C', // D2
    '#7FA797', // D3
    '#9789BB', // D4
    '#C98298', // D5
    '#B49A7D', // D6
    '#779D9B', // D7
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

  const EXPENSE_CATEGORIES = [
    { key: '飲食', icon: 'forkKnife', color: '#C88F7C' },
    { key: '交通', icon: 'tram', color: '#829EAF' },
    { key: '購物', icon: 'bag', color: '#C98298' },
    { key: '住宿', icon: 'bed', color: '#9789BB' },
    { key: '票券', icon: 'ticket', color: '#7FA797' },
    { key: '團費', icon: 'users', color: '#B49A7D' },
    { key: '伴手禮', icon: 'sparkles', color: '#D0A272' },
    { key: '其他', icon: 'ellipsis', color: '#8E8880' },
  ];

  const TODO_TAGS = [
    { key: '證件簽證', color: '#829EAF' },
    { key: '訂票預約', color: '#9789BB' },
    { key: '金融網卡', color: '#7FA797' },
    { key: '行前準備', color: '#C88F7C' },
    { key: '出發當天', color: '#C98298' },
    { key: '其他', color: '#8E8880' },
  ];

  const DEFAULT_TRIP_TODOS = [
    { title: '確認護照效期（需 6 個月以上）', tag: '證件簽證', starred: true, note: '建議拍照留存護照資訊頁備份' },
    { title: '確認簽證與入境電子申報', tag: '證件簽證', starred: true, note: '如 Visit Japan Web、K-ETA、ESTA 等' },
    { title: '確認航班時間、航廈與預辦登機', tag: '訂票預約', starred: true, note: '起飛前 24–48 小時可先線上報到選位' },
    { title: '確認住宿訂房憑證與入住時間', tag: '訂票預約', starred: false, note: '記下飯店地址、電話與 Check-in 規定' },
    { title: '購買旅遊平安險與不便險', tag: '行前準備', starred: true, note: '確認醫療給付與班機延誤理賠條件' },
    { title: '準備國外上網（eSIM／SIM 卡／漫遊）', tag: '金融網卡', starred: false, note: '出發前先設定好 eSIM 或確認取卡地點' },
    { title: '兌換外幣現鈔與確認海外刷卡', tag: '金融網卡', starred: false, note: '確認信用卡免海外手續費或已開通國外交易' },
    { title: '預訂交通票券、景點門票與餐廳', tag: '訂票預約', starred: false, note: '熱門樂園、新幹線、餐廳建議提早預約' },
    { title: '安排往返機場交通或機場接送', tag: '行前準備', starred: false, note: '預留提早 2.5–3 小時抵達機場' },
    { title: '打包行李並確認手提／託運限重', tag: '行前準備', starred: false, note: '行動電源與鋰電池務必放隨身手提行李' },
    { title: '下載離線地圖、翻譯與當地交通 App', tag: '行前準備', starred: false, note: '先下載目的地離線區域以防網路不穩' },
    { title: '出門前檢查門窗、電源與垃圾清理', tag: '出發當天', starred: false, note: '確認護照、錢包、手機充電器已帶齊' },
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
    ticket: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2.5 2.5 0 0 0 0-5z"/><path d="M13 5v14" stroke-dasharray="2.5 2.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.2 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.2 5.9-.9L12 3.5z"/></svg>',
    starFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.2 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.2 5.9-.9L12 3.5z"/></svg>',
    grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6.5" r="1.6"/><circle cx="15" cy="6.5" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="17.5" r="1.6"/><circle cx="15" cy="17.5" r="1.6"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="2.2" fill="var(--surface)"/><circle cx="15" cy="17" r="2.2" fill="var(--surface)"/></svg>',
    chevronsUpDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9l5-5 5 5M7 15l5 5 5-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4.5 4.5L19 7"/></svg>',
    typeFont: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5h16v2"/><path d="M12 5v14"/><path d="M9 19h6"/></svg>',
    cloudSun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M17.66 6.34l1.41-1.41"/><path d="M15.5 11a4 4 0 0 0-7.75-1.1"/><path d="M7.5 19h9.5a3.5 3.5 0 0 0 .5-6.96A4.5 4.5 0 0 0 8.8 11a3.5 3.5 0 0 0-1.3 8z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.3-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.3 6.3L3 16"/><path d="M3 21v-5h5"/></svg>',
    fileUpload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="M12 17v-6M9.5 13.5 12 11l2.5 2.5"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a2 2 0 0 1 2 2v2"/><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M16 13.5h5v3h-5a1.5 1.5 0 0 1 0-3z"/></svg>',
    backpack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6V4.5a3 3 0 0 1 6 0V6"/><rect x="5" y="6" width="14" height="15" rx="4"/><path d="M8.5 13h7a1.5 1.5 0 0 1 1.5 1.5V18H7v-3.5A1.5 1.5 0 0 1 8.5 13z"/><path d="M9.5 10h5"/></svg>',
    luggage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6V4a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 4v2"/><rect x="6" y="6" width="12" height="14" rx="2.5"/><path d="M10 10v6M14 10v6M8.5 20v1.5M15.5 20v1.5"/></svg>',
    smartphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><path d="M9.5 7.5h5M9.5 11h5M9.5 14.5h3.5"/><circle cx="12" cy="18.2" r="0.8" fill="currentColor"/></svg>',
    laptop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 19h20"/></svg>',
    medkit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2"/><path d="M12 10.5v6M9 13.5h6"/></svg>',
    shoe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16.5V10l3.5 1.5c1.5.7 3 .2 4-1.2l1.2-1.8 2 2.5c1 1.3 2.5 2 4.3 2.2.6.1 1 .6 1 1.2v2.1a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 16.5z"/><path d="M4 15.5h16"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="14" r="4"/><path d="M11 11l8.5-8.5M16.5 5.5l2.5 2.5M14 8l2 2"/></svg>',
    umbrella: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12v6.5a2 2 0 0 1-4 0"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 20v-8M12 8v13.5"/><path d="M12 8H8.5a2 2 0 1 1 0-4C11 4 12 8 12 8zm0 0h3.5a2 2 0 1 0 0-4C13 4 12 8 12 8z"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9L12 3z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4.5l2 2.2H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.7-9-9.5A5 5 0 0 1 12 6.8a5 5 0 0 1 9 4.2c-1.5 4.8-9 9.5-9 9.5z"/></svg>',
    bookmark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5z"/></svg>',
  };

  const PACKING_ICON_CHOICES = [
    'pouch', 'backpack', 'luggage', 'bag', 'smartphone', 'fileText',
    'folder', 'droplet', 'sparkles', 'bolt', 'camera', 'laptop',
    'medkit', 'shirt', 'shoe', 'wallet', 'umbrella', 'gift',
    'box', 'key', 'airplane', 'waves', 'forkKnife', 'heart',
    'badgeCheck', 'userCircle', 'bookmark', 'tag',
  ];

  function inferPackingIcon(name, isCategory = false, existingItems = []) {
    const raw = String(name || '').trim();
    const s = raw.toLowerCase();
    if (!s) return isCategory ? 'tag' : 'pouch';

    const rules = [
      { re: /手機|iphone|ipad|平板|離線|電子|雲端|二維碼|qrcode|\b(phone|mobile|offline|digital|app)\b/, icon: 'smartphone' },
      { re: /後背|背包|雙肩|書包|登山包|健行包|\b(backpack|rucksack)\b/, icon: 'backpack' },
      { re: /行李箱|登機箱|拉桿箱|托運箱|託運箱|大箱|小箱|箱子|\b(luggage|suitcase|carry-?on)\b/, icon: 'luggage' },
      { re: /筆電|電腦|macbook|公事包|商務|工作|\b(laptop|computer|briefcase|work)\b/, icon: 'laptop' },
      { re: /相機|攝影|鏡頭|單眼|腳架|空拍|gopro|拍立得|\b(camera|photo|lens)\b/, icon: 'camera' },
      { re: /藥|急救|醫|保健|維他命|隱眼|隱形眼鏡|口罩|ok繃|\b(med|first.?aid|health|pill)\b/, icon: 'medkit' },
      { re: /鞋|拖鞋|靴|襪|\b(shoe|shoes|boot|slipper|sock)\b/, icon: 'shoe' },
      { re: /錢包|皮夾|零錢|護照夾|卡夾|鈔票|信用卡|外幣|台幣|\b(wallet|cash|card|money)\b/, icon: 'wallet' },
      { re: /鑰匙|鎖|掛鎖|密碼鎖|\b(key|lock)\b/, icon: 'key' },
      { re: /傘|雨衣|雨具|防水|\b(umbrella|rain)\b/, icon: 'umbrella' },
      { re: /3c|充電|電源|線材|轉接|行動電源|插頭|耳機|音響|吹風機|\b(cable|charger|power|tech|battery)\b/, icon: 'bolt' },
      { re: /盥洗|清潔|沐浴|洗髮|牙刷|洗面|毛巾|水壺|保溫瓶|洗衣|\b(wash|toilet|bath|clean)\b/, icon: 'droplet' },
      { re: /化妝|保養|彩妝|防曬|香水|飾品|首飾|美妝|面膜|\b(makeup|cosmetic|beauty|skincare)\b/, icon: 'sparkles' },
      { re: /資料夾|夾層|收納夾|收據夾|\b(folder|binder)\b/, icon: 'folder' },
      { re: /證件|文件|護照|簽證|機票|憑證|紙本|票券|車票|合約|\b(doc|file|passport|visa|ticket)\b/, icon: 'fileText' },
      { re: /重要|必帶|缺一不可|必備|\b(essential|important)\b/, icon: 'badgeCheck' },
      { re: /衣|服|外套|褲|裙|帽|圍巾|手套|內衣|睡衣|滑雪|穿搭|\b(cloth|shirt|jacket|wear)\b/, icon: 'shirt' },
      { re: /泳|海邊|沙灘|浮潛|溫泉|泡湯|水上|\b(swim|beach|pool|spa)\b/, icon: 'waves' },
      { re: /食物|零食|點心|餐具|便當|保冷|保溫|咖啡|茶|伴食|\b(food|snack|meal|drink)\b/, icon: 'forkKnife' },
      { re: /伴手禮|禮物|戰利品|免稅|紀念品|代購|\b(gift|souvenir)\b/, icon: 'gift' },
      { re: /盒|收納盒|整理盒|壓縮袋|紙箱|工具箱|收納箱|保鮮盒|\b(box|case|container|cube)\b/, icon: 'box' },
      { re: /隨身|斜背|側背|腰包|胸包|小包|肩包|貼身包|\b(pouch|sling|crossbody)\b/, icon: 'pouch' },
      { re: /飛機|機上|航班|登機|頭枕|眼罩|\b(flight|plane|airplane)\b/, icon: 'airplane' },
      { re: /親子|嬰兒|寶寶|小孩|寵物|個人|貼身|\b(baby|kid|pet|heart|personal)\b/, icon: 'heart' },
      { re: /書|筆記|文具|攻略|手冊|\b(book|note|guide)\b/, icon: 'bookmark' },
      { re: /購物|提袋|托特|手提|帆布|旅行袋|行李袋|折疊袋|摺疊袋|環保袋|\b(tote|bag|shopping)\b/, icon: 'bag' },
      { re: /其他|雜物|備用|\b(other|misc)\b/, icon: 'tag' },
    ];

    for (const r of rules) {
      if (r.re.test(s)) return r.icon;
    }

    // 無直接關鍵字時，依目前清單最少使用的圖示與名稱雜湊自動挑一個，避免自訂項目全撞圖示
    const pool = isCategory
      ? ['tag', 'box', 'bookmark', 'gift', 'heart', 'sparkles', 'bolt', 'folder']
      : ['box', 'folder', 'pouch', 'gift', 'bookmark', 'heart', 'wallet', 'bag'];
    const counts = new Map(pool.map((ic) => [ic, 0]));
    (existingItems || []).forEach((item) => {
      if (item && counts.has(item.icon)) {
        counts.set(item.icon, counts.get(item.icon) + 1);
      }
    });
    const minCount = Math.min(...counts.values());
    const candidates = pool.filter((ic) => counts.get(ic) === minCount);
    let hash = 0;
    for (let i = 0; i < raw.length; i++) {
      hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
    }
    return candidates[hash % candidates.length];
  }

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

  function formatDateTimeNow() {
    const d = new Date();
    return `${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function formatUtcOffset(offset) {
    if (typeof offset !== 'number' || !Number.isFinite(offset)) return '';
    const sign = offset >= 0 ? '+' : '-';
    const abs = Math.abs(offset);
    const hrs = Math.floor(abs);
    const mins = Math.round((abs - hrs) * 60);
    return mins > 0 ? `UTC${sign}${hrs}:${pad2(mins)}` : `UTC${sign}${hrs}`;
  }

  function parseTimeMinutes(hhmm) {
    const m = String(hhmm || '00:00').match(/^(\d{1,2}):(\d{2})/);
    if (!m) return 0;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  function inferUtcOffsetFromText(raw) {
    const text = String(raw || '').toLowerCase();
    if (!text.trim()) return null;
    if (/台灣|臺灣|台湾|台北|臺北|桃園|桃园|小港|台中|臺中|台南|臺南|高雄|松山機場|花蓮|台東|香港|澳門|澳门|新加坡|馬來西亞|马来西亚|吉隆坡|檳城|沙巴|菲律賓|菲律宾|馬尼拉|宿霧|長灘島|峇里|巴厘|中國|中国|上海|北京|廣州|深圳|成都|廈門|\b(?:taiwan|taipei|taoyuan|kaohsiung|hong kong|macau|singapore|malaysia|kuala lumpur|philippines|manila|cebu|bali|china|shanghai|beijing|tpe|hkg|sin|kul|mnl|dps)\b/.test(text)) return 8;
    if (/日本|東京|东京|成田|羽田|大阪|關西|关西|京都|札幌|新千歲|北海道|沖繩|冲绳|那霸|福岡|福冈|名古屋|橫濱|横滨|箱根|輕井澤|轻井泽|神戶|神户|長崎|长崎|廣島|广岛|仙台|淺草|浅草|新宿|澀谷|涩谷|渋谷|原宿|築地|筑地|表參道|下北澤|韓國|韩国|首爾|首尔|仁川|金浦|釜山|濟州|济州|大邱|\b(?:japan|tokyo|shinjuku|shibuya|harajuku|asakusa|omotesando|tsukiji|narita|haneda|osaka|kyoto|sapporo|hokkaido|okinawa|naha|fukuoka|nagoya|yokohama|korea|seoul|incheon|busan|jeju|nrt|hnd|kix|icn|gmp|pus)\b/.test(text)) return 9;
    if (/泰國|泰国|曼谷|素萬那普|廊曼|清邁|清迈|普吉|芭達雅|越南|河內|河内|胡志明|峴港|岘港|富國島|柬埔寨|吳哥窟|金邊|寮國|印尼|雅加達|\b(?:thailand|bangkok|chiang mai|phuket|vietnam|hanoi|ho chi minh|da nang|cambodia|laos|indonesia|jakarta|bkk|dmk|sgn|han)\b/.test(text)) return 7;
    if (/印度|德里|孟買|斯里蘭卡|\b(?:india|delhi|mumbai|sri lanka)\b/.test(text)) return 5.5;
    if (/馬爾地夫|马尔代夫|\bmaldives\b/.test(text)) return 5;
    if (/杜拜|迪拜|阿布達比|阿聯酋|\b(?:dubai|abu dhabi|uae|dxb)\b/.test(text)) return 4;
    if (/伊斯坦堡|土耳其|卡達|杜哈|莫斯科|俄羅斯|\b(?:istanbul|turkey|qatar|doha|moscow|russia|ist|doh)\b/.test(text)) return 3;
    if (/雅典|希臘|希腊|聖托里尼|赫爾辛基|芬蘭|芬兰|開羅|埃及|南非|開普敦|以色列|\b(?:athens|greece|santorini|helsinki|finland|cairo|egypt|south africa|cape town)\b/.test(text)) return 2;
    if (/巴黎|戴高樂|法國|法国|羅馬|罗马|米蘭|米兰|威尼斯|佛羅倫斯|義大利|意大利|柏林|法蘭克福|法兰克福|慕尼黑|德國|德国|蘇黎世|苏黎世|日內瓦|瑞士|阿姆斯特丹|荷蘭|荷兰|比利時|布魯塞爾|馬德里|马德里|巴塞隆納|巴塞罗那|西班牙|維也納|维也纳|奧地利|奥地利|布拉格|捷克|布達佩斯|匈牙利|波蘭|華沙|瑞典|斯德哥爾摩|挪威|奧斯陸|丹麥|哥本哈根|克羅埃西亞|\b(?:paris|cdg|france|rome|milan|venice|florence|italy|berlin|frankfurt|munich|germany|zurich|geneva|switzerland|amsterdam|netherlands|belgium|brussels|madrid|barcelona|spain|vienna|austria|prague|czech|budapest|hungary|poland|sweden|norway|denmark|croatia)\b/.test(text)) return 1;
    if (/倫敦|伦敦|希斯洛|蓋威克|英國|英国|愛丁堡|愛爾蘭|都柏林|冰島|冰岛|雷克雅維克|里斯本|波多|葡萄牙|\b(?:london|heathrow|gatwick|uk|united kingdom|england|scotland|ireland|dublin|iceland|reykjavik|lisbon|porto|portugal|lhr|lgw)\b/.test(text)) return 0;
    if (/雪梨|悉尼|墨爾本|墨尔本|布里斯本|黃金海岸|澳洲|澳大利亚|關島|关岛|塞班|\b(?:sydney|melbourne|brisbane|gold coast|australia|guam|syd|mel)\b/.test(text)) return 10;
    if (/奧克蘭|奥克兰|紐西蘭|新西兰|基督城|皇后鎮|\b(?:auckland|new zealand|christchurch|queenstown|akl)\b/.test(text)) return 12;
    if (/紐約|纽约|甘迺迪|多倫多|多伦多|波士頓|華盛頓|邁阿密|奧蘭多|蒙特婁|秘魯|利馬|\b(?:new york|jfk|ewr|toronto|yyz|boston|washington|miami|orlando|montreal|peru|lima)\b/.test(text)) return -5;
    if (/芝加哥|達拉斯|休士頓|墨西哥|坎昆|\b(?:chicago|ord|dallas|houston|mexico|cancun)\b/.test(text)) return -6;
    if (/丹佛|鳳凰城|鹽湖城|黃石|大峽谷|卡加利|班夫|\b(?:denver|phoenix|salt lake|yellowstone|calgary|banff)\b/.test(text)) return -7;
    if (/洛杉磯|洛杉矶|舊金山|旧金山|西雅圖|西雅图|溫哥華|温哥华|拉斯維加斯|聖地牙哥|美國|美国|加拿大|\b(?:los angeles|lax|san francisco|sfo|seattle|vancouver|yvr|las vegas|san diego|usa|united states|canada)\b/.test(text)) return -8;
    if (/夏威夷|檀香山|歐胡島|茂宜島|\b(?:hawaii|honolulu|oahu|maui|hnl)\b/.test(text)) return -10;
    if (/巴西|里約|聖保羅|阿根廷|布宜諾斯艾利斯|\b(?:brazil|rio|sao paulo|argentina|buenos aires)\b/.test(text)) return -3;
    return null;
  }

  function resolveTripDefaultUtcOffset(trip) {
    if (!trip) return null;
    const cc1 = resolveCountryCode(trip.country || '');
    if (cc1 && typeof COUNTRY_UTC_OFFSET[cc1] === 'number') return COUNTRY_UTC_OFFSET[cc1];
    const byCountryText = inferUtcOffsetFromText(trip.country || '');
    if (byCountryText !== null) return byCountryText;
    const cc2 = resolveCountryCode(trip.city || '');
    if (cc2 && typeof COUNTRY_UTC_OFFSET[cc2] === 'number') return COUNTRY_UTC_OFFSET[cc2];
    const byCityText = inferUtcOffsetFromText(trip.city || '');
    if (byCityText !== null) return byCityText;
    return inferUtcOffsetFromText(trip.title || '');
  }

  function inferStopUtcOffset(stop, trip) {
    if (stop && typeof stop.utcOffset === 'number' && Number.isFinite(stop.utcOffset)) {
      return stop.utcOffset;
    }
    const byStopText = inferUtcOffsetFromText(`${(stop && stop.title) || ''} ${(stop && stop.address) || ''}`);
    if (byStopText !== null) return byStopText;

    if (stop && typeof stop.lng === 'number' && Number.isFinite(stop.lng)) {
      return Math.max(-11, Math.min(12, Math.round(stop.lng / 15)));
    }
    // 景點本身查不到地點／座標時，預設使用此行程的目的地國家時區
    return resolveTripDefaultUtcOffset(trip);
  }

  function getSortedStops(day, trip = null) {
    const raw = Array.isArray(day && day.stops) ? day.stops : [];
    if (day && day.manualOrder) {
      return [...raw];
    }
    const items = raw.map((stop, idx) => ({
      stop,
      idx,
      localMins: parseTimeMinutes(stop.startTime),
      offset: inferStopUtcOffset(stop, trip),
    }));

    const validOffsets = items.map((x) => x.offset).filter((o) => typeof o === 'number');
    const uniqueOffsets = new Set(validOffsets);
    const hasMixedTz = uniqueOffsets.size > 1;
    const defaultOffset = validOffsets.length > 0 ? validOffsets[0] : 0;

    items.sort((a, b) => {
      if (hasMixedTz) {
        const oa = typeof a.offset === 'number' ? a.offset : defaultOffset;
        const ob = typeof b.offset === 'number' ? b.offset : defaultOffset;
        const ua = a.localMins - oa * 60;
        const ub = b.localMins - ob * 60;
        if (ua !== ub) return ua - ub;
      } else if (a.localMins !== b.localMins) {
        return a.localMins - b.localMins;
      }
      return a.idx - b.idx;
    });
    return items.map((x) => x.stop);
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
      packingTaxonomyV3Migrated: true,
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

    // 升級至 v1.27：補入預設存放位置（後背包、行李箱、手機離線文件）並為既有預設／自訂項目依名稱更新對應圖示
    if (!target.packingTaxonomyV3Migrated) {
      const locs = target.packingLocations;
      const insertLocIfMissing = (name, icon, afterName) => {
        const existing = locs.find((l) => l.name === name);
        if (existing) {
          if (!existing.icon || existing.icon === 'bag' || existing.icon === 'tag') {
            existing.icon = icon;
          }
          return;
        }
        const afterIdx = locs.findIndex((l) => l.name === afterName);
        if (afterIdx >= 0) {
          locs.splice(afterIdx + 1, 0, { name, icon });
        } else {
          const otherIdx = locs.findIndex((l) => l.name === '其他');
          if (otherIdx >= 0) locs.splice(otherIdx, 0, { name, icon });
          else locs.push({ name, icon });
        }
      };

      insertLocIfMissing('後背包', 'backpack', '隨身包');
      insertLocIfMissing('行李箱', 'luggage', '後背包');
      insertLocIfMissing('手機離線文件', 'smartphone', '證件/文件');

      // 讓先前自訂且套用預設 generic 圖示（bag / tag）的項目也依名稱自動配上對應圖示
      locs.forEach((loc, idx) => {
        const isGeneric = !loc.icon || loc.icon === 'bag' || loc.icon === 'tag';
        if (isGeneric && loc.name !== '行李袋' && loc.name !== '其他') {
          loc.icon = inferPackingIcon(loc.name, false, locs.slice(0, idx));
        }
      });
      (target.packingCategories || []).forEach((cat, idx) => {
        const isGeneric = !cat.icon || cat.icon === 'tag';
        if (isGeneric && cat.name !== '其他') {
          cat.icon = inferPackingIcon(cat.name, true, target.packingCategories.slice(0, idx));
        }
      });

      target.packingTaxonomyV3Migrated = true;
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
    } else if (sub.view === 'weather') {
      renderTripWeather(root, sub);
    } else if (sub.view === 'transport') {
      renderTripTransport(root, sub);
    } else if (sub.view === 'stay') {
      renderTripStay(root, sub);
    } else if (sub.view === 'ledger') {
      renderTripLedger(root, sub);
    } else if (sub.view === 'todo') {
      renderTripTodo(root, sub);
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
    const ongoingTrips = [...state.trips]
      .filter((t) => getTripStatus(t) === 'ongoing')
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const upcomingTrips = [...state.trips]
      .filter((t) => getTripStatus(t) === 'upcoming')
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
    const featured = ongoingTrips[0] || upcomingTrips[0] || null;
    const featuredStatus = featured ? getTripStatus(featured) : null;

    const showTip = !isStandalonePWA() && !state.dismissedPwaTip;

    let featuredHtml = '';
    if (featured) {
      const days = getSortedDays(featured);
      const totalDays = Math.max(1, days.length);
      const totalStops = getTripTotalStops(featured);
      const curDayIdx = getTripCurrentDayIndex(featured);
      const todayYmd = toYMD(new Date());
      const daysUntil = featuredStatus === 'upcoming' ? Math.max(1, diffDaysYMD(todayYmd, featured.startDate)) : 0;
      const statusText = featuredStatus === 'ongoing'
        ? `進行中 · 第 ${curDayIdx + 1} / ${totalDays} 天`
        : (daysUntil === 1 ? '即將出發 · 明天出發' : `即將出發 · 倒數 ${daysUntil} 天`);
      const subPlace = [featured.city, featured.country].filter(Boolean).join(' · ');
      const transportCount = (Array.isArray(featured.transports) ? featured.transports.length : 0) + getTimelineTransportStops(featured).length;
      const stayCount = (Array.isArray(featured.stays) ? featured.stays.length : 0) + getTimelineStayStops(featured).length;
      const expenseCount = Array.isArray(featured.expenses) ? featured.expenses.length : 0;
      const expenseTotalTwd = expenseCount > 0 ? round2(featured.expenses.reduce((s, e) => s + (Number(e.twdAmount) || 0), 0)) : 0;
      const memberCount = Array.isArray(featured.members) && featured.members.length > 0 ? featured.members.length : 1;
      const pct = Math.max(0, Math.min(100, getTripProgressRatio(featured) * 100));

      const outlineDaysHtml = days.map((day) => {
        const stops = getSortedStops(day, featured);
        const isToday = featuredStatus === 'ongoing' && day.dayIndex === curDayIdx;
        const previewTitles = stops.slice(0, 4).map((s) => String(s.title || '未命名地點').trim());
        const routeText = stops.length === 0
          ? '尚未安排景點'
          : `${previewTitles.join(' → ')}${stops.length > 4 ? ` …等 ${stops.length} 站` : ''}`;
        return `
          <button type="button" class="home-outline-day" data-home-day="${day.dayIndex}">
            <span class="home-outline-badge" style="background:${dayColor(day.dayIndex)};">D${day.dayIndex + 1}</span>
            <div class="home-outline-body">
              <div class="home-outline-day-meta">
                <span>${escapeHtml(formatWeekday(day.date))}</span>
                ${isToday ? '<span class="home-today-tag">今天</span>' : ''}
                <span>· ${stops.length} 站</span>
              </div>
              <div class="home-outline-route ${stops.length === 0 ? 'empty' : ''}">${escapeHtml(routeText)}</div>
            </div>
            ${iconHtml('chevronRight', 'chevron')}
          </button>
        `;
      }).join('');

      featuredHtml = `
        <section class="ongoing-block">
          ${featured.coverImage ? `
            <div class="trip-cover-banner">
              <img src="${featured.coverImage}" alt="${escapeHtml(featured.title)} 封面" />
            </div>
          ` : ''}

          <div class="home-status-row">
            <span class="home-status-pill ${featuredStatus}">
              <span class="home-status-dot" aria-hidden="true"></span>
              <span>${escapeHtml(statusText)}</span>
            </span>
            <span class="caption">${formatTodayLong()}</span>
          </div>

          <div class="home-head-main">
            <div class="home-head-text">
              <h1 class="ongoing-title">${escapeHtml(featured.title)}</h1>
              ${subPlace ? `<div class="subhead">${escapeHtml(subPlace)}</div>` : ''}
            </div>
            <div class="trip-flag-box">
              <div class="trip-flag-inner">${getCountryFlagHtml(featured.country || featured.city)}</div>
            </div>
          </div>

          <div class="home-meta-grid">
            <div class="home-meta-cell">
              <div class="home-meta-label">旅程日期</div>
              <div class="home-meta-value">${formatMD(featured.startDate)}–${formatMD(featured.endDate)}</div>
              <div class="home-meta-sub">共 ${totalDays} 天</div>
            </div>
            <div class="home-meta-cell">
              <div class="home-meta-label">景點與成員</div>
              <div class="home-meta-value">${totalStops} 個景點站</div>
              <div class="home-meta-sub">${memberCount > 1 ? `${memberCount} 位旅伴` : '個人行程'}</div>
            </div>
            <div class="home-meta-cell">
              <div class="home-meta-label">交通與住宿</div>
              <div class="home-meta-value">${transportCount} 交通 · ${stayCount} 住宿</div>
              <div class="home-meta-sub">${stayCount > 0 ? '已整理住宿地點' : '可於行程頁補充'}</div>
            </div>
            <div class="home-meta-cell">
              <div class="home-meta-label">行程花費</div>
              <div class="home-meta-value">${expenseCount > 0 ? `TWD ${formatMoney(expenseTotalTwd)}` : '尚未記帳'}</div>
              <div class="home-meta-sub">${expenseCount > 0 ? `共 ${expenseCount} 筆紀錄` : '點下方快速記帳'}</div>
            </div>
          </div>

          ${featuredStatus === 'ongoing' ? `
            <div class="progress-block" style="margin-top:2px;">
              <div class="progress-city">${escapeHtml(featured.city || featured.title)}</div>
              <div class="transit-progress">
                <div class="transit-progress-track"></div>
                <div class="transit-progress-fill" style="width:${pct}%;"></div>
                <div class="transit-progress-dot" style="left:${pct}%;"></div>
              </div>
              <div class="caption">D1–${totalDays}</div>
            </div>
          ` : ''}

          <div class="divider" style="margin: 2px 0;"></div>

          <button type="button" class="primary-btn" id="home-open-featured">查看完整行程</button>

          <div class="home-quick-actions">
            <button type="button" class="home-quick-btn" id="home-quick-timeline">
              ${iconHtml('sunrise')}
              <span>${featuredStatus === 'ongoing' ? '今日行程' : '第 1 天'}</span>
            </button>
            <button type="button" class="home-quick-btn" id="home-quick-sysmap">
              ${iconHtml('systemMap')}
              <span>系統圖</span>
            </button>
            <button type="button" class="home-quick-btn" id="home-quick-ledger">
              ${iconHtml('wallet')}
              <span>記帳</span>
            </button>
          </div>
        </section>

        <section class="home-outline-card">
          <div class="home-outline-head">
            <div class="home-outline-title">行程大綱</div>
            <div class="caption">${totalDays} 天 · ${totalStops} 站</div>
          </div>
          <div class="home-outline-list">
            ${outlineDaysHtml}
          </div>
        </section>
      `;
    } else {
      featuredHtml = `
        <section class="empty-card">
          <h2 class="empty-card-title">目前沒有進行中或即將出發的行程</h2>
          <div class="subhead">前往「行程」分頁規劃下一趟旅程。</div>
          <button type="button" class="primary-btn" id="home-go-trips" style="margin-top:6px;">前往我的行程</button>
        </section>
      `;
    }

    root.innerHTML = `
      <div class="page-pad">
        <header class="home-greeting">
          <div class="avatar-sm">${renderAvatarContent(state.userName, state.userAvatar)}</div>
          <div>
            <div class="caption">${getGreeting()}</div>
            <div class="greeting-name">${escapeHtml(state.userName || 'K')}</div>
          </div>
        </header>

        ${featuredHtml}

        ${showTip ? `
          <aside class="pwa-tip" id="pwa-tip-box">
            <strong>iPhone 加入主畫面：</strong>在 Safari 點選底部「分享」按鈕 →「加入主畫面」，即可全螢幕離線使用本 App。
            <button type="button" class="text-btn" id="dismiss-pwa-tip" style="font-size:12px;margin-left:8px;text-decoration:underline;">知道了</button>
          </aside>
        ` : ''}
      </div>
    `;

    if (featured) {
      const openBtn = document.getElementById('home-open-featured');
      if (openBtn) {
        openBtn.addEventListener('click', () => pushView({ view: 'overview', tripId: featured.id }));
      }
      const quickTl = document.getElementById('home-quick-timeline');
      if (quickTl) {
        quickTl.addEventListener('click', () => {
          const targetDay = featuredStatus === 'ongoing' ? getTripCurrentDayIndex(featured) : 0;
          pushView({ view: 'timeline', tripId: featured.id, dayIndex: targetDay, isEditing: false });
        });
      }
      const quickSys = document.getElementById('home-quick-sysmap');
      if (quickSys) {
        quickSys.addEventListener('click', () => pushView({ view: 'systemMap', tripId: featured.id }));
      }
      const quickLedger = document.getElementById('home-quick-ledger');
      if (quickLedger) {
        quickLedger.addEventListener('click', () => {
          pushView({ view: 'ledger', tripId: featured.id, ledgerTab: 'expenses', filterMemberId: 'all', filterPaidOnly: false });
        });
      }
      root.querySelectorAll('[data-home-day]').forEach((btn) => {
        btn.addEventListener('click', () => {
          pushView({ view: 'timeline', tripId: featured.id, dayIndex: Number(btn.dataset.homeDay) || 0, isEditing: false });
        });
      });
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
    const transportCount = (Array.isArray(trip.transports) ? trip.transports.length : 0) + getTimelineTransportStops(trip).length;
    const stayCount = (Array.isArray(trip.stays) ? trip.stays.length : 0) + getTimelineStayStops(trip).length;
    const expenseCount = Array.isArray(trip.expenses) ? trip.expenses.length : 0;
    const expenseTotalTwd = expenseCount > 0 ? round2(trip.expenses.reduce((s, e) => s + (Number(e.twdAmount) || 0), 0)) : 0;
    const todoList = Array.isArray(trip.todos) ? trip.todos : null;
    const todoTotal = todoList ? todoList.length : (trip.todosInitialized ? 0 : DEFAULT_TRIP_TODOS.length);
    const todoDone = todoList ? todoList.filter((t) => t.done).length : 0;
    const todoSubText = todoTotal === 0
      ? '尚未建立待辦事項'
      : (todoDone === todoTotal ? `全部 ${todoTotal} 項已完成 ✓` : `已完成 ${todoDone} / ${todoTotal} 項`);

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

            <button type="button" class="overview-link" id="go-weather">
              ${iconHtml('cloudSun', 'overview-link-icon')}
              <div class="overview-link-body">
                <div class="overview-link-title">氣候</div>
                <div class="overview-link-sub">天氣整理與穿搭推薦</div>
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>

            <button type="button" class="overview-link" id="go-transport">
              ${iconHtml('tram', 'overview-link-icon')}
              <div class="overview-link-body">
                <div class="overview-link-title">交通</div>
                <div class="overview-link-sub">${transportCount > 0 ? `${transportCount} 筆航班／車次與交通資訊` : '整理航班、車次與轉乘資訊'}</div>
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>

            <button type="button" class="overview-link" id="go-stay">
              ${iconHtml('bed', 'overview-link-icon')}
              <div class="overview-link-body">
                <div class="overview-link-title">住宿</div>
                <div class="overview-link-sub">${stayCount > 0 ? `${stayCount} 間住宿地點` : '整理整趟旅程的住宿地點'}</div>
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>

            <button type="button" class="overview-link" id="go-ledger">
              ${iconHtml('wallet', 'overview-link-icon')}
              <div class="overview-link-body">
                <div class="overview-link-title">記帳</div>
                <div class="overview-link-sub">${expenseCount > 0 ? `總支出 TWD ${formatMoney(expenseTotalTwd)} · ${expenseCount} 筆` : '成員分帳、結算與 CSV 報表'}</div>
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>

            <button type="button" class="overview-link" id="go-todo">
              ${iconHtml('checklist', 'overview-link-icon')}
              <div class="overview-link-body">
                <div class="overview-link-title">待辦事項</div>
                <div class="overview-link-sub">${escapeHtml(todoSubText)}</div>
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>
          </div>

          <div class="overview-import-card">
            <button type="button" class="overview-import-btn" id="btn-import-trip-file">
              <span class="overview-import-badge">${iconHtml('fileUpload')}</span>
              <div class="overview-link-body">
                <div class="overview-link-title" style="font-size:15px;">上傳檔案自動加入景點</div>
                <div class="overview-link-sub">支援 PDF、行程截圖、TXT / CSV / ICS 檔案或貼上文字</div>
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
    document.getElementById('go-weather').addEventListener('click', () => {
      const saved = trip.weatherReport;
      pushView({
        view: 'weather',
        tripId: trip.id,
        queryPlace: (saved && saved.queryPlace) || trip.city || trip.country || '東京',
        startDate: (saved && saved.startDate) || trip.startDate,
        endDate: (saved && saved.endDate) || trip.endDate,
      });
    });
    document.getElementById('go-transport').addEventListener('click', () => {
      pushView({ view: 'transport', tripId: trip.id });
    });
    document.getElementById('go-stay').addEventListener('click', () => {
      pushView({ view: 'stay', tripId: trip.id });
    });
    document.getElementById('go-ledger').addEventListener('click', () => {
      pushView({ view: 'ledger', tripId: trip.id, ledgerTab: 'expenses', filterMemberId: 'all', filterPaidOnly: false });
    });
    document.getElementById('go-todo').addEventListener('click', () => {
      pushView({ view: 'todo', tripId: trip.id, filter: 'all', mode: 'normal', showDone: true });
    });
    document.getElementById('btn-import-trip-file').addEventListener('click', () => {
      openTripFileImportModal(trip);
    });
  }

  // ─── 3A. 行程氣候與穿搭推薦 (TripWeatherView — Open-Meteo 免費免 Key) ───
  function describeWmoWeather(code) {
    const c = Number(code);
    if (c === 0) return { icon: '☀️', text: '晴朗', rain: false, snow: false };
    if (c === 1) return { icon: '🌤️', text: '大致晴朗', rain: false, snow: false };
    if (c === 2) return { icon: '⛅', text: '晴時多雲', rain: false, snow: false };
    if (c === 3) return { icon: '☁️', text: '陰天多雲', rain: false, snow: false };
    if (c === 45 || c === 48) return { icon: '🌫️', text: '有霧', rain: false, snow: false };
    if (c >= 51 && c <= 57) return { icon: '🌦️', text: '毛毛細雨', rain: true, snow: false };
    if (c >= 61 && c <= 65) return { icon: '🌧️', text: c >= 65 ? '大雨' : c >= 63 ? '中雨' : '小雨', rain: true, snow: false };
    if (c >= 66 && c <= 67) return { icon: '🌨️', text: '凍雨', rain: true, snow: true };
    if (c >= 71 && c <= 77) return { icon: '❄️', text: c >= 75 ? '大雪' : '降雪', rain: false, snow: true };
    if (c >= 80 && c <= 82) return { icon: '🌦️', text: '陣雨', rain: true, snow: false };
    if (c >= 85 && c <= 86) return { icon: '🌨️', text: '陣雪', rain: false, snow: true };
    if (c >= 95) return { icon: '⛈️', text: '雷陣雨', rain: true, snow: false };
    return { icon: '🌤️', text: '多雲時晴', rain: false, snow: false };
  }

  function loadWeatherCache() {
    try { return JSON.parse(localStorage.getItem(WEATHER_CACHE_KEY) || '{}'); } catch (_) { return {}; }
  }

  function saveWeatherCache(cache) {
    try { localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(cache)); } catch (_) {}
  }

  // 將 Open-Meteo / OSM 回傳的簡體或雙語地名統一轉為台灣繁體中文
  const PLACE_S2T_PHRASES = [
    ['东京都/東京都', '東京都'], ['東京都/东京都', '東京都'], ['东京都', '東京都'],
    ['澳大利亚', '澳洲'], ['新西兰', '紐西蘭'], ['意大利', '義大利'], ['悉尼', '雪梨'],
    ['旧金山', '舊金山'], ['墨尔本', '墨爾本'], ['巴塞罗那', '巴塞隆納'], ['苏黎世', '蘇黎世'],
    ['维也纳', '維也納'], ['温哥华', '溫哥華'], ['首尔', '首爾'], ['冲绳', '沖繩'],
    ['福冈', '福岡'], ['长崎', '長崎'], ['镰仓', '鎌倉'], ['横滨', '橫濱'], ['轻井泽', '輕井澤'],
    ['台湾', '台灣'], ['韩国', '韓國'], ['泰国', '泰國'], ['美国', '美國'], ['英国', '英國'],
    ['法国', '法國'], ['德国', '德國'], ['荷兰', '荷蘭'], ['西班牙', '西班牙'], ['中国', '中國'],
    ['澳门', '澳門'], ['马来西亚', '馬來西亞'], ['菲律宾', '菲律賓'], ['印度尼西亚', '印尼'],
    ['东京', '東京'], ['大阪', '大阪'], ['京都', '京都'], ['北海道', '北海道'], ['名古屋', '名古屋'],
    ['神户', '神戶'], ['广岛', '廣島'], ['仙台', '仙台'], ['釜山', '釜山'], ['济州', '濟州'],
    ['伦敦', '倫敦'], ['纽约', '紐約'], ['洛杉矶', '洛杉磯'], ['西雅图', '西雅圖'],
    ['罗马', '羅馬'], ['米兰', '米蘭'], ['马德里', '馬德里'], ['慕尼黑', '慕尼黑'], ['柏林', '柏林'],
    ['Japan', '日本'], ['Taiwan', '台灣'], ['South Korea', '韓國'], ['Thailand', '泰國'],
    ['Vietnam', '越南'], ['Singapore', '新加坡'], ['Hong Kong', '香港'], ['Macau', '澳門'],
    ['United States', '美國'], ['United Kingdom', '英國'], ['France', '法國'], ['Italy', '義大利'],
    ['Germany', '德國'], ['Switzerland', '瑞士'], ['Australia', '澳洲'], ['New Zealand', '紐西蘭'],
    ['Tokyo', '東京'], ['Osaka', '大阪'], ['Kyoto', '京都'], ['Sapporo', '札幌'], ['Fukuoka', '福岡'],
    ['Okinawa', '沖繩'], ['Naha', '那霸'], ['Seoul', '首爾'], ['Busan', '釜山'], ['Taipei', '台北'],
    ['Taichung', '台中'], ['Tainan', '台南'], ['Kaohsiung', '高雄'], ['Bangkok', '曼谷'],
  ];
  const PLACE_S2T_CHARS = {
    '东': '東', '湾': '灣', '国': '國', '区': '區', '县': '縣', '广': '廣', '岛': '島',
    '门': '門', '马': '馬', '兰': '蘭', '罗': '羅', '维': '維', '苏': '蘇', '伦': '倫',
    '纽': '紐', '约': '約', '温': '溫', '华': '華', '汉': '漢', '济': '濟', '庆': '慶',
    '长': '長', '冈': '岡', '泽': '澤', '浜': '濱', '仓': '倉', '绳': '繩', '尔': '爾',
    '亚': '亞', '爱': '愛', '达': '達', '萨': '薩', '圣': '聖', '卢': '盧', '莱': '萊',
    '麦': '麥', '边': '邊', '临': '臨', '宁': '寧', '阳': '陽', '阴': '陰', '龙': '龍',
    '凤': '鳳', '兴': '興', '万': '萬', '乐': '樂', '丰': '豐', '义': '義', '乌': '烏',
    '云': '雲', '齐': '齊', '丽': '麗', '户': '戶', '旧': '舊', '矶': '磯', '图': '圖',
    '铁': '鐵', '桥': '橋', '馆': '館', '园': '園', '场': '場', '駅': '站',
    '浅': '淺', '涩': '澀', '银': '銀', '筑': '築', '滨': '濱', '关': '關', '机': '機',
    '别': '別', '韩': '韓', '奥': '奧', '屿': '嶼', '峡': '峽', '岭': '嶺', '滩': '灘',
    '庙': '廟', '宫': '宮', '镇': '鎮', '乡': '鄉', '楼': '樓', '厦': '廈', '观': '觀',
    '飞': '飛', '车': '車', '线': '線', '号': '號', '层': '層',
  };

  function toTraditionalChinese(text) {
    let out = String(text || '').trim();
    if (!out) return '';
    PLACE_S2T_PHRASES.forEach(([src, dst]) => {
      if (out.includes(src)) out = out.split(src).join(dst);
    });
    let converted = '';
    for (const ch of out) {
      converted += PLACE_S2T_CHARS[ch] || ch;
    }
    return converted;
  }

  async function resolveWeatherCoords(place) {
    const q = String(place || '').trim();
    if (!q) throw new Error('請輸入地點名稱');
    const qTrad = toTraditionalChinese(q);
    const hasCjkQuery = /[\u4e00-\u9fff]/.test(qTrad);

    // 1. Open-Meteo Geocoding API（支援中文／日文／英文）
    try {
      const u = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=zh&format=json`;
      const res = await fetch(u);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.results) && data.results.length > 0) {
          const hit = data.results[0];
          const rawParts = [hit.name, hit.admin1, hit.country]
            .map((v) => toTraditionalChinese(v))
            .filter((v, i, a) => v && a.indexOf(v) === i);
          // 若 API 回傳全英文而使用者輸入的是中文地名，優先在最前面顯示使用者的繁中名稱
          let label = rawParts.join(' · ');
          if (hasCjkQuery && !/[\u4e00-\u9fff]/.test(rawParts[0] || '')) {
            const tail = rawParts.slice(1).filter(Boolean).join(' · ');
            label = tail ? `${qTrad} · ${tail}` : qTrad;
          }
          return { lat: hit.latitude, lng: hit.longitude, label: label || qTrad };
        }
      }
    } catch (_) {}

    // 2. 備援：Nominatim（優先繁體中文）
    try {
      const u2 = `https://nominatim.openstreetmap.org/search?format=jsonv2&accept-language=zh-TW,zh-Hant,ja,en&limit=1&q=${encodeURIComponent(q)}`;
      const res2 = await fetch(u2, { headers: { Accept: 'application/json' } });
      if (res2.ok) {
        const arr = await res2.json();
        if (Array.isArray(arr) && arr.length > 0) {
          const hit = arr[0];
          return { lat: parseFloat(hit.lat), lng: parseFloat(hit.lon), label: toTraditionalChinese(hit.name || q) };
        }
      }
    } catch (_) {}

    throw new Error(`找不到「${q}」的地理座標，請改用城市名稱（例：東京、大阪、台北）`);
  }

  function shiftYearYMD(ymd, deltaYears) {
    const d = parseYMD(ymd);
    d.setFullYear(d.getFullYear() + deltaYears);
    return toYMD(d);
  }

  async function fetchWeatherSummary(place, startDate, endDate, forceRefresh = false) {
    const sDate = startDate || toYMD(new Date());
    let eDate = endDate && endDate >= sDate ? endDate : sDate;
    // 最多查詢 16 天，避免過長區間造成 API 超限
    if (diffDaysYMD(sDate, eDate) > 15) {
      eDate = addDaysYMD(sDate, 15);
    }

    const cacheKey = `${place.trim().toLowerCase()}|${sDate}|${eDate}`;
    const cache = loadWeatherCache();
    const cached = cache[cacheKey];
    if (!forceRefresh && cached && cached.fetchedAt && Date.now() - cached.fetchedAt < 3 * 3600 * 1000) {
      return cached.data;
    }

    const geo = await resolveWeatherCoords(place);
    const today = toYMD(new Date());
    const maxForecastDate = addDaysYMD(today, 15);

    let mode = 'forecast'; // 'forecast' | 'historical-ref' | 'historical'
    let queryStart = sDate;
    let queryEnd = eDate;
    let apiUrl = '';

    if (sDate >= addDaysYMD(today, -1) && eDate <= maxForecastDate) {
      mode = 'forecast';
      apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${geo.lat.toFixed(4)}&longitude=${geo.lng.toFixed(4)}&start_date=${queryStart}&end_date=${queryEnd}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;
    } else if (sDate > maxForecastDate || eDate > maxForecastDate) {
      mode = 'historical-ref';
      // 使用去年同期真實歷史氣象做參考（若去年同期仍在未來則再退一年）
      let shift = -1;
      while (shiftYearYMD(eDate, shift) >= today && shift > -5) shift -= 1;
      queryStart = shiftYearYMD(sDate, shift);
      queryEnd = shiftYearYMD(eDate, shift);
      apiUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${geo.lat.toFixed(4)}&longitude=${geo.lng.toFixed(4)}&start_date=${queryStart}&end_date=${queryEnd}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto`;
    } else {
      mode = 'historical';
      apiUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${geo.lat.toFixed(4)}&longitude=${geo.lng.toFixed(4)}&start_date=${queryStart}&end_date=${queryEnd}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto`;
    }

    const res = await fetch(apiUrl);
    if (!res.ok) throw new Error('氣候服務暫時無法回應，請稍後再試');
    const json = await res.json();
    const daily = json && json.daily;
    if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) {
      throw new Error('查無該日期區間的氣象資料');
    }

    const days = daily.time.map((dt, idx) => {
      const displayDate = mode === 'historical-ref' ? addDaysYMD(sDate, idx) : dt;
      const tMax = Number(daily.temperature_2m_max?.[idx]);
      const tMin = Number(daily.temperature_2m_min?.[idx]);
      const rainMm = Number(daily.precipitation_sum?.[idx] || 0);
      const rainProb = daily.precipitation_probability_max ? Number(daily.precipitation_probability_max[idx]) : null;
      const wind = Number(daily.wind_speed_10m_max?.[idx] || 0);
      const wmo = describeWmoWeather(daily.weather_code?.[idx]);
      return {
        date: displayDate,
        sourceDate: dt,
        tMax: Number.isFinite(tMax) ? Math.round(tMax) : null,
        tMin: Number.isFinite(tMin) ? Math.round(tMin) : null,
        rainMm: Number.isFinite(rainMm) ? Number(rainMm.toFixed(1)) : 0,
        rainProb: Number.isFinite(rainProb) ? Math.round(rainProb) : null,
        wind: Number.isFinite(wind) ? Math.round(wind) : 0,
        icon: wmo.icon,
        desc: wmo.text,
        isRainy: wmo.rain || rainMm >= 1.5 || (rainProb !== null && rainProb >= 45),
        isSnowy: wmo.snow,
      };
    });

    const validMax = days.map((d) => d.tMax).filter((v) => v !== null);
    const validMin = days.map((d) => d.tMin).filter((v) => v !== null);
    const avgMax = validMax.length ? Math.round(validMax.reduce((a, b) => a + b, 0) / validMax.length) : 20;
    const avgMin = validMin.length ? Math.round(validMin.reduce((a, b) => a + b, 0) / validMin.length) : 14;
    const highest = validMax.length ? Math.max(...validMax) : avgMax;
    const lowest = validMin.length ? Math.min(...validMin) : avgMin;
    const rainyDays = days.filter((d) => d.isRainy).length;
    const snowyDays = days.filter((d) => d.isSnowy).length;
    const maxWind = Math.max(0, ...days.map((d) => d.wind || 0));

    const result = {
      placeLabel: geo.label,
      startDate: sDate,
      endDate: eDate,
      refRange: mode === 'historical-ref' ? `${queryStart}～${queryEnd}` : '',
      mode,
      avgMax,
      avgMin,
      highest,
      lowest,
      rainyDays,
      snowyDays,
      maxWind,
      days,
    };

    cache[cacheKey] = { fetchedAt: Date.now(), data: result };
    saveWeatherCache(cache);
    return result;
  }

  function buildOutfitRecommendations(w) {
    const avgTemp = (w.avgMax + w.avgMin) / 2;
    const swing = w.avgMax - w.avgMin;
    const items = [];

    if (avgTemp < 8 || w.lowest <= 3) {
      items.push({ tag: '上身', text: '發熱衣／保暖內層搭配厚毛衣或刷毛大學 T，採洋蔥式穿搭方便進出室內暖氣。' });
      items.push({ tag: '外套', text: '羽絨外套、長版羊毛大衣或防風保暖厚外套（必備）。' });
      items.push({ tag: '下身鞋履', text: '加厚長褲、發熱褲襪與保暖防滑鞋；若會遇雪建議穿防水靴與厚襪。' });
    } else if (avgTemp < 15) {
      items.push({ tag: '上身', text: '長袖上衣、針織衫或薄毛衣，早晚偏涼可加一件發熱衣打底。' });
      items.push({ tag: '外套', text: '風衣、輕羽絨、牛仔外套或夾克，方便依早晚溫度穿脫。' });
      items.push({ tag: '下身鞋履', text: '長褲、長裙搭褲襪與好走的休閒鞋／運動鞋。' });
    } else if (avgTemp < 22) {
      items.push({ tag: '上身', text: '薄長袖、襯衫或短袖內搭，白天體感最為舒適宜人。' });
      items.push({ tag: '外套', text: '薄針織開衫、薄風衣或襯衫式外套，應對清晨與夜間微涼。' });
      items.push({ tag: '下身鞋履', text: '休閒長褲、牛仔褲或中長裙，搭配透氣好走鞋款。' });
    } else if (avgTemp < 28) {
      items.push({ tag: '上身', text: '透氣棉麻短袖、無袖或寬鬆襯衫，淺色系較不吸熱。' });
      items.push({ tag: '外套', text: '可帶一件極輕薄防曬外套或開衫，室內冷氣房與交通工具很實用。' });
      items.push({ tag: '下身鞋履', text: '短褲、涼感長褲或洋裝，搭配輕便透氣運動鞋或涼鞋。' });
    } else {
      items.push({ tag: '上身', text: '排汗涼感短袖、背心或透氣亞麻衣料，建議多備 1–2 件替換衣物。' });
      items.push({ tag: '外套', text: 'UV 防曬薄罩衫即可，白天以遮陽降溫為主。' });
      items.push({ tag: '下身鞋履', text: '透氣短褲／寬褲與通風鞋款，避免悶熱磨腳。' });
    }

    const extras = [];
    if (swing >= 8) extras.push(`日夜溫差達 ${swing}°C，務必採洋蔥式穿脫`);
    if (w.rainyDays > 0) extras.push(`行程中約有 ${w.rainyDays} 天可能降雨，建議攜帶摺疊傘與防水鞋／鞋套`);
    if (w.snowyDays > 0) extras.push('有降雪機率，請備妥防滑鞋、手套、毛帽與暖暖包');
    if (w.maxWind >= 28) extras.push(`局部陣風偏強（約 ${w.maxWind} km/h），建議選防風材質外套`);
    if (w.highest >= 26) extras.push('紫外線較強，建議準備防曬乳、太陽眼鏡、遮陽帽與隨身水壺');
    if (w.lowest <= 10) extras.push('氣溫較低，建議攜帶圍巾、護唇膏、護手霜與保濕保養品');
    if (!extras.length) extras.push('整體氣候溫和穩定，帶上好走的鞋與輕便背包即可自在探索！');

    items.push({ tag: '配件提醒', text: extras.join('；') + '。' });
    return items;
  }

  async function askGeminiText(promptText, inlineParts = []) {
    const apiKey = getGeminiApiKey();
    if (!apiKey) throw new Error('請先至「個人」頁設定你的 Gemini API Key');

    const AI_STUDIO_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
    const VERTEX_EXPRESS_BASE = 'https://aiplatform.googleapis.com/v1/publishers/google/models';
    let textModels = [];
    let useVertex = false;
    try {
      const d = await discoverGeminiModels(apiKey);
      textModels = d.textModels || [];
    } catch (_) {
      if (apiKey.startsWith('AQ.')) useVertex = true;
    }
    const fallbacks = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest', 'gemini-2.0-flash'];
    const remember = (() => { try { return sessionStorage.getItem('transittrip_working_text_model') || ''; } catch (_) { return ''; } })();
    const candidates = [];
    [remember, ...textModels, ...fallbacks].forEach((m) => {
      if (m && !candidates.includes(m)) candidates.push(m);
    });

    const baseUrl = useVertex ? VERTEX_EXPRESS_BASE : AI_STUDIO_BASE;
    const parts = [{ text: promptText }, ...inlineParts];
    let lastErr = '';
    for (const modelId of candidates.slice(0, 8)) {
      try {
        const res = await callGeminiEndpoint(baseUrl, modelId, apiKey, {
          contents: [{ role: 'user', parts }],
        }, useVertex);
        if (res.ok) {
          const j = await res.json();
          const out = (j?.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('\n').trim();
          if (out) {
            try { sessionStorage.setItem('transittrip_working_text_model', modelId); } catch (_) {}
            return out;
          }
        } else {
          const ej = await res.json().catch(() => ({}));
          lastErr = ej?.error?.message || `HTTP ${res.status}`;
        }
      } catch (e) {
        lastErr = e.message || lastErr;
      }
    }
    throw new Error(lastErr || 'AI 服務暫時無法使用，請稍後再試');
  }

  function renderTripWeather(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }

    const savedReport = trip.weatherReport && trip.weatherReport.weather ? trip.weatherReport : null;
    const qPlace = sub.queryPlace || (savedReport && savedReport.queryPlace) || trip.city || trip.country || '東京';
    const qStart = sub.startDate || (savedReport && savedReport.startDate) || trip.startDate;
    const qEnd = sub.endDate || (savedReport && savedReport.endDate) || trip.endDate;

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">氣候與穿搭</div>
          <div class="sub-nav-action"></div>
        </header>

        <div class="trip-sub-pad">
          <section class="weather-form-card">
            <div class="form-group">
              <label class="form-label" for="w-place">查詢地點</label>
              <input class="form-input" id="w-place" placeholder="例：東京、大阪、京都、台北" value="${escapeHtml(qPlace)}" />
            </div>
            <div class="form-row-2">
              <div class="form-group">
                <label class="form-label" for="w-start">開始日期</label>
                <input class="form-input" type="date" id="w-start" value="${escapeHtml(qStart)}" />
              </div>
              <div class="form-group">
                <label class="form-label" for="w-end">結束日期</label>
                <input class="form-input" type="date" id="w-end" value="${escapeHtml(qEnd)}" min="${escapeHtml(qStart)}" />
              </div>
            </div>
            <button type="button" class="primary-btn" id="btn-fetch-weather">${savedReport ? '重新查詢並更新' : '查詢氣候與穿搭推薦'}</button>
          </section>

          <div id="weather-result-area">
            <div class="info-card" style="text-align:center;color:var(--text-2);font-size:13.5px;">
              ${savedReport ? '正在載入已保存的氣候與穿搭資訊...' : `首次進入，正在為你生成「${escapeHtml(qPlace)}」的氣候與穿搭建議...`}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('nav-back').addEventListener('click', popView);
    const placeEl = document.getElementById('w-place');
    const startEl = document.getElementById('w-start');
    const endEl = document.getElementById('w-end');
    const btnEl = document.getElementById('btn-fetch-weather');
    const areaEl = document.getElementById('weather-result-area');

    startEl.addEventListener('change', () => {
      endEl.min = startEl.value;
      if (endEl.value < startEl.value) endEl.value = startEl.value;
    });

    const renderSavedWeatherReport = (report, aiPending = false) => {
      const w = report.weather;
      const outfit = Array.isArray(report.outfit) ? report.outfit : buildOutfitRecommendations(w);
      const modeLabel =
        w.mode === 'forecast' ? '即時天氣預報' :
        w.mode === 'historical-ref' ? '去年同期氣候參考' :
        '歷史實測氣候';
      const subDateLine = w.mode === 'historical-ref' && w.refRange
        ? `${formatMD(w.startDate)}–${formatMD(w.endDate)}（共 ${w.days.length} 天 · 參考 ${w.refRange}）`
        : `${formatMD(w.startDate)}–${formatMD(w.endDate)}（共 ${w.days.length} 天）`;

      let aiSectionHtml = '';
      if (aiPending) {
        aiSectionHtml = `
          <div class="outfit-ai-box">
            <div class="outfit-ai-head">${iconHtml('sparkles')}<span>AI 細化穿搭建議</span></div>
            <div>AI 正在依據氣溫與降雨自動生成更貼心的穿搭與打包建議...</div>
          </div>
        `;
      } else if (report.aiOutfit) {
        aiSectionHtml = `
          <div class="outfit-ai-box">
            <div class="outfit-ai-head">${iconHtml('sparkles')}<span>AI 細化穿搭建議</span></div>
            <div>${escapeHtml(report.aiOutfit)}</div>
          </div>
        `;
      } else if (report.aiStatus === 'error' && report.aiError) {
        aiSectionHtml = `
          <div class="outfit-ai-box" style="color:var(--text-2);">
            <div class="outfit-ai-head">${iconHtml('sparkles')}<span>AI 細化穿搭建議</span></div>
            <div>本次 AI 建議暫時無法取得（${escapeHtml(report.aiError)}），之後可點上方「重新查詢並更新」重試。</div>
          </div>
        `;
      } else if (!getGeminiApiKey()) {
        aiSectionHtml = `<div class="caption" style="margin-top:10px;line-height:1.5;">若至「個人 → AI 功能設定」填入 Gemini Key，按下上方「重新查詢並更新」時將一併自動生成 AI 細化穿搭建議。</div>`;
      } else {
        aiSectionHtml = `<div class="caption" style="margin-top:10px;line-height:1.5;">尚未產生 AI 細化穿搭建議；為節省 AI 用量不會自動呼叫，需要時請點上方「重新查詢並更新」。</div>`;
      }

      areaEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:14px;">
          <section class="weather-summary-card">
            <div class="weather-summary-top">
              <div class="weather-summary-head">
                <div class="weather-place-title">${escapeHtml(toTraditionalChinese(w.placeLabel))}</div>
                <span class="weather-mode-pill ${w.mode === 'forecast' ? 'live' : ''}">${escapeHtml(modeLabel)}</span>
              </div>
              <div class="caption">${escapeHtml(subDateLine)}</div>
            </div>
            <div class="weather-metrics-grid">
              <div class="weather-metric-box">
                <div class="weather-metric-val">${w.avgMin}–${w.avgMax}°C</div>
                <div class="weather-metric-lbl">平均日夜溫度</div>
              </div>
              <div class="weather-metric-box">
                <div class="weather-metric-val">${w.lowest}° / ${w.highest}°C</div>
                <div class="weather-metric-lbl">最低 / 最高溫</div>
              </div>
              <div class="weather-metric-box">
                <div class="weather-metric-val">${w.rainyDays} 天</div>
                <div class="weather-metric-lbl">預估降雨天數</div>
              </div>
            </div>
            <div class="weather-gen-time">
              <span>資訊產生時間：${escapeHtml(report.generatedAt || '剛剛')}</span>
              <span>不會自動重查，按上方按鈕更新</span>
            </div>
          </section>

          <section class="outfit-card">
            <div class="outfit-header">
              <div class="outfit-title">${iconHtml('shirt')}<span>穿搭推薦整理</span></div>
            </div>
            <div class="outfit-list">
              ${outfit.map((o) => `
                <div class="outfit-row">
                  <span class="outfit-tag">${escapeHtml(o.tag)}</span>
                  <span class="outfit-text">${escapeHtml(o.text)}</span>
                </div>
              `).join('')}
            </div>
            ${aiSectionHtml}
          </section>

          <div class="trip-sub-section-title">每日天氣預覽</div>
          <div class="weather-daily-list">
            ${w.days.map((d) => `
              <div class="weather-day-row">
                <div class="weather-day-date">${formatWeekday(d.date)}</div>
                <div class="weather-day-desc">
                  <span>${d.icon}</span>
                  <span>${escapeHtml(d.desc)}</span>
                </div>
                <div class="weather-day-temp">
                  <div>${d.tMin !== null ? d.tMin : '--'}° / ${d.tMax !== null ? d.tMax : '--'}°C</div>
                  ${d.rainProb !== null ? `<div class="weather-day-rain">降雨 ${d.rainProb}%</div>` : (d.rainMm > 0 ? `<div class="weather-day-rain">${d.rainMm} mm</div>` : '')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    };

    const generateAndSaveWeather = async (isManualRefresh) => {
      const p = placeEl.value.trim();
      const s = startEl.value || qStart;
      const e = endEl.value >= s ? endEl.value : s;
      if (!p) {
        showToast('請輸入地點名稱');
        return;
      }
      sub.queryPlace = p;
      sub.startDate = s;
      sub.endDate = e;
      btnEl.disabled = true;
      btnEl.textContent = '查詢與生成中...';
      areaEl.innerHTML = `<div class="info-card" style="text-align:center;color:var(--text-2);font-size:13.5px;">正在查詢「${escapeHtml(p)}」的氣候資料與穿搭建議...</div>`;

      try {
        const w = await fetchWeatherSummary(p, s, e, isManualRefresh);
        const outfit = buildOutfitRecommendations(w);
        const hasAiKey = Boolean(getGeminiApiKey());
        const report = {
          queryPlace: p,
          startDate: s,
          endDate: e,
          weather: w,
          outfit,
          aiOutfit: '',
          aiStatus: hasAiKey ? 'pending' : 'no-key',
          aiError: '',
          generatedAt: formatDateTimeNow(),
        };

        // 先呈現氣候與基礎穿搭（若有 Gemini Key 則於本次生成一併自動產生 AI 細化建議）
        trip.weatherReport = report;
        saveState();
        renderSavedWeatherReport(report, hasAiKey);

        if (hasAiKey) {
          try {
            const summaryPrompt = `請用繁體中文、簡潔條列 4–5 點，針對「${toTraditionalChinese(w.placeLabel)}」於 ${w.startDate} 至 ${w.endDate}（平均低溫 ${w.avgMin}°C、平均高溫 ${w.avgMax}°C、最低 ${w.lowest}°C、最高 ${w.highest}°C、降雨天數 ${w.rainyDays} 天、最大風速 ${w.maxWind} km/h）提供實用的旅遊穿搭與打包建議（不要用 markdown 標題符號或星號粗體）。`;
            const aiText = await askGeminiText(summaryPrompt);
            report.aiOutfit = aiText;
            report.aiStatus = 'done';
            report.generatedAt = formatDateTimeNow();
          } catch (aiErr) {
            report.aiStatus = 'error';
            report.aiError = aiErr.message || '連線失敗';
          }
          trip.weatherReport = report;
          saveState();
          // 僅在仍停留於此氣候頁時刷新畫面
          if (document.getElementById('weather-result-area') === areaEl) {
            renderSavedWeatherReport(report, false);
          }
        }

        if (isManualRefresh) showToast('已重新整理氣候與穿搭資訊');
      } catch (err) {
        areaEl.innerHTML = `<div class="info-card" style="text-align:center;color:var(--danger);font-size:13.5px;">${escapeHtml(err.message || '無法取得氣候資訊')}</div>`;
      } finally {
        if (document.getElementById('btn-fetch-weather') === btnEl) {
          btnEl.disabled = false;
          btnEl.textContent = trip.weatherReport ? '重新查詢並更新' : '查詢氣候與穿搭推薦';
        }
      }
    };

    btnEl.addEventListener('click', () => generateAndSaveWeather(true));
    placeEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') generateAndSaveWeather(true);
    });

    // 只有第一次還沒產生過資訊時才自動生成；之後再進入一律直接呈現已保存內容，不自動重查
    if (savedReport) {
      renderSavedWeatherReport(savedReport, false);
    } else {
      generateAndSaveWeather(false);
    }
  }

  // ─── 3B. 整趟旅程交通資訊整理 (TripTransportView) ───
  function getTimelineTransportStops(trip) {
    const out = [];
    getSortedDays(trip).forEach((day) => {
      getSortedStops(day, trip).forEach((stop) => {
        if (stop.category === '機場' || stop.category === '火車/轉運') {
          out.push({ day, stop });
        }
      });
    });
    return out;
  }

  function transportTypeIcon(type) {
    const found = TRANSPORT_TYPES.find((t) => t.key === type);
    return found ? found.icon : 'tram';
  }

  function renderTripTransport(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }
    if (!Array.isArray(trip.transports)) trip.transports = [];
    const tickets = [...trip.transports].sort((a, b) =>
      `${a.date || ''} ${a.departTime || ''}`.localeCompare(`${b.date || ''} ${b.departTime || ''}`)
    );
    const timelineStops = getTimelineTransportStops(trip);

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(trip.title)} 交通</div>
          <button type="button" class="sub-nav-action" id="btn-add-transport">新增</button>
        </header>

        <div class="trip-sub-pad">
          <div class="trip-sub-section-title">航班・車次・票券整理（${tickets.length}）</div>
          ${tickets.length === 0 ? `
            <div class="info-card" style="text-align:center;">
              <div style="font-size:14.5px;font-weight:650;">尚未登記航班或車次資訊</div>
              <div class="caption" style="margin:6px 0 12px;">可記錄去回程航班、新幹線、火車、客運或租車資訊，或從行程總覽上傳機票 PDF 自動匯入。</div>
              <button type="button" class="pill-action-btn primary" id="btn-add-transport-empty">${iconHtml('plus')}<span>新增交通資訊</span></button>
            </div>
          ` : tickets.map((tr) => `
            <article class="ticket-card">
              <div class="ticket-top">
                <span class="ticket-type-pill">${iconHtml(transportTypeIcon(tr.type))}<span>${escapeHtml(tr.type || '交通')}</span></span>
                ${tr.code ? `<span class="ticket-code">${escapeHtml(tr.code)}</span>` : ''}
              </div>
              <div class="ticket-route">
                <div class="ticket-endpoint">
                  <div class="ticket-place">${escapeHtml(tr.from || tr.title || '出發地')}</div>
                  <div class="ticket-time">${tr.date ? formatMD(tr.date) : ''}${tr.departTime ? ` ${escapeHtml(tr.departTime)}` : ''}</div>
                </div>
                <span class="ticket-arrow">→</span>
                <div class="ticket-endpoint right">
                  <div class="ticket-place">${escapeHtml(tr.to || '目的地')}</div>
                  <div class="ticket-time">${tr.arriveTime ? escapeHtml(tr.arriveTime) : ''}</div>
                </div>
              </div>
              ${(tr.terminalOrSeat || tr.bookingRef) ? `
                <div class="ticket-meta-row">
                  ${tr.terminalOrSeat ? `<span class="meta-chip">航廈／座位：${escapeHtml(tr.terminalOrSeat)}</span>` : ''}
                  ${tr.bookingRef ? `<span class="meta-chip">訂位代號：${escapeHtml(tr.bookingRef)}</span>` : ''}
                </div>
              ` : ''}
              ${tr.notes ? `<div class="caption" style="line-height:1.5;">${escapeHtml(tr.notes)}</div>` : ''}
              <div class="card-action-row">
                <div class="card-action-left">
                  ${tr.from ? `<a class="mini-link-btn" href="${googleMapsUrl({ title: tr.from, address: tr.from }, trip.city)}" target="_blank" rel="noopener noreferrer">出發地地圖</a>` : ''}
                  ${tr.to ? `<a class="mini-link-btn" href="${googleMapsUrl({ title: tr.to, address: tr.to }, trip.city)}" target="_blank" rel="noopener noreferrer">目的地地圖</a>` : ''}
                </div>
                <div class="card-action-right">
                  <button type="button" class="text-btn" data-edit-tr="${tr.id}" style="font-size:13px;">編輯</button>
                  <button type="button" class="text-btn" data-del-tr="${tr.id}" style="font-size:13px;color:var(--danger);">刪除</button>
                </div>
              </div>
            </article>
          `).join('')}

          <div class="trip-sub-section-title" style="margin-top:8px;">行程表中的交通站點（${timelineStops.length}）</div>
          ${timelineStops.length === 0 ? `
            <div class="info-card" style="text-align:center;color:var(--text-2);font-size:13px;">
              行程時間軸中尚無「機場」或「火車/轉運」站點。
            </div>
          ` : timelineStops.map(({ day, stop }) => `
            <button type="button" class="timeline-sync-item" data-jump-day="${day.dayIndex}">
              <div class="day-badge" style="background:${dayColor(day.dayIndex)};">D${day.dayIndex + 1}</div>
              <div class="map-stop-info">
                <div class="map-stop-title">${escapeHtml(stop.title)}</div>
                <div class="map-stop-sub">${formatMD(day.date)} ${escapeHtml(stop.startTime || '')} · ${escapeHtml(stop.category)}${stop.transitEstimate ? ` · ${escapeHtml(stop.transitEstimate)}` : ''}</div>
                ${stop.address ? `<div class="caption" style="margin-top:2px;">${escapeHtml(stop.address)}</div>` : ''}
              </div>
              ${iconHtml('chevronRight', 'chevron')}
            </button>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-add-transport').addEventListener('click', () => openTransportModal(trip, null));
    const emptyAdd = document.getElementById('btn-add-transport-empty');
    if (emptyAdd) emptyAdd.addEventListener('click', () => openTransportModal(trip, null));

    root.querySelectorAll('[data-edit-tr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = trip.transports.find((x) => x.id === btn.dataset.editTr);
        if (item) openTransportModal(trip, item);
      });
    });
    root.querySelectorAll('[data-del-tr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('確定要刪除這筆交通資訊嗎？')) return;
        trip.transports = trip.transports.filter((x) => x.id !== btn.dataset.delTr);
        saveState();
        showToast('已刪除交通資訊');
        render();
      });
    });
    root.querySelectorAll('[data-jump-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushView({ view: 'timeline', tripId: trip.id, dayIndex: Number(btn.dataset.jumpDay), isEditing: false });
      });
    });
  }

  function openTransportModal(trip, existing) {
    const isEdit = Boolean(existing);
    let selectedType = existing ? existing.type : '航班';
    openModal({
      title: isEdit ? '編輯交通資訊' : '新增交通資訊',
      confirmText: isEdit ? '儲存' : '加入',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label">交通類型</label>
          <div class="cat-grid" style="grid-template-columns:repeat(3,1fr);">
            ${TRANSPORT_TYPES.map((t) => `
              <button type="button" class="cat-option ${t.key === selectedType ? 'active' : ''}" data-tr-type="${t.key}">
                ${iconHtml(t.icon)}
                <span>${t.key}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-tr-code">班次／車次代號</label>
            <input class="form-input" id="f-tr-code" placeholder="例：BR198 / のぞみ24" value="${escapeHtml(existing ? existing.code || '' : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-tr-date">日期</label>
            <input class="form-input" type="date" id="f-tr-date" value="${escapeHtml(existing ? existing.date || trip.startDate : trip.startDate)}" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-tr-from">出發地</label>
            <input class="form-input" id="f-tr-from" placeholder="例：桃園機場 T1" value="${escapeHtml(existing ? existing.from || '' : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-tr-to">目的地</label>
            <input class="form-input" id="f-tr-to" placeholder="例：成田機場 T2" value="${escapeHtml(existing ? existing.to || '' : '')}" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-tr-dep">出發時間</label>
            <input class="form-input" type="time" id="f-tr-dep" value="${escapeHtml(existing ? existing.departTime || '' : '09:00')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-tr-arr">抵達時間</label>
            <input class="form-input" type="time" id="f-tr-arr" value="${escapeHtml(existing ? existing.arriveTime || '' : '')}" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-tr-seat">航廈／月台／座位</label>
            <input class="form-input" id="f-tr-seat" placeholder="例：T2 · 14A" value="${escapeHtml(existing ? existing.terminalOrSeat || '' : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-tr-ref">訂位代號</label>
            <input class="form-input" id="f-tr-ref" placeholder="例：ABC123" value="${escapeHtml(existing ? existing.bookingRef || '' : '')}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="f-tr-notes">備註</label>
          <textarea class="form-textarea" id="f-tr-notes" placeholder="行李額度、報到櫃檯、取票方式...">${escapeHtml(existing ? existing.notes || '' : '')}</textarea>
        </div>
      `,
      onMount(el) {
        el.querySelectorAll('[data-tr-type]').forEach((btn) => {
          btn.addEventListener('click', () => {
            selectedType = btn.dataset.trType;
            el.querySelectorAll('[data-tr-type]').forEach((b) => b.classList.toggle('active', b === btn));
          });
        });
      },
      onConfirm(el) {
        const from = el.querySelector('#f-tr-from').value.trim();
        const to = el.querySelector('#f-tr-to').value.trim();
        const code = el.querySelector('#f-tr-code').value.trim();
        if (!from && !to && !code) {
          showToast('請至少填寫出發地、目的地或班次代號');
          return false;
        }
        const record = {
          id: existing ? existing.id : uid(),
          type: selectedType,
          code,
          from,
          to,
          date: el.querySelector('#f-tr-date').value || trip.startDate,
          departTime: el.querySelector('#f-tr-dep').value || '',
          arriveTime: el.querySelector('#f-tr-arr').value || '',
          terminalOrSeat: el.querySelector('#f-tr-seat').value.trim(),
          bookingRef: el.querySelector('#f-tr-ref').value.trim(),
          notes: el.querySelector('#f-tr-notes').value.trim(),
        };
        if (!Array.isArray(trip.transports)) trip.transports = [];
        if (isEdit) {
          const idx = trip.transports.findIndex((x) => x.id === existing.id);
          if (idx >= 0) trip.transports[idx] = record;
          showToast('已更新交通資訊');
        } else {
          trip.transports.push(record);
          showToast('已加入交通資訊');
        }
        saveState();
        render();
        return true;
      },
    });
  }

  // ─── 3C. 整趟旅程住宿地點整理 (TripStayView) ───
  function getTimelineStayStops(trip) {
    const out = [];
    getSortedDays(trip).forEach((day) => {
      getSortedStops(day, trip).forEach((stop) => {
        if (stop.category === '住宿') {
          out.push({ day, stop });
        }
      });
    });
    return out;
  }

  function renderTripStay(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }
    if (!Array.isArray(trip.stays)) trip.stays = [];
    const stays = [...trip.stays].sort((a, b) => (a.checkIn || '').localeCompare(b.checkIn || ''));
    const timelineStays = getTimelineStayStops(trip);

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(trip.title)} 住宿</div>
          <button type="button" class="sub-nav-action" id="btn-add-stay">新增</button>
        </header>

        <div class="trip-sub-pad">
          <div class="trip-sub-section-title">已登記住宿地點（${stays.length}）</div>
          ${stays.length === 0 ? `
            <div class="info-card" style="text-align:center;">
              <div style="font-size:14.5px;font-weight:650;">尚未登記住宿地點</div>
              <div class="caption" style="margin:6px 0 12px;">可加入整趟旅程的飯店或民宿，包含入住／退房時間、訂單編號與一鍵導航地址。</div>
              <button type="button" class="pill-action-btn primary" id="btn-add-stay-empty">${iconHtml('plus')}<span>新增住宿地點</span></button>
            </div>
          ` : stays.map((st) => {
            const nights = st.checkIn && st.checkOut ? Math.max(1, diffDaysYMD(st.checkIn, st.checkOut)) : 1;
            const mapStop = { title: st.name, address: st.address || st.name };
            return `
              <article class="stay-card">
                <div class="stay-top">
                  <div class="stay-title">${escapeHtml(st.name || '未命名住宿')}</div>
                  <span class="stay-nights-pill">${nights} 晚</span>
                </div>
                <div class="stay-dates-row">
                  <div class="stay-date-col">
                    <span class="stay-date-lbl">入住 Check-in</span>
                    <span class="stay-date-val">${st.checkIn ? formatMD(st.checkIn) : '--'}${st.checkInTime ? ` ${escapeHtml(st.checkInTime)}` : ''}</span>
                  </div>
                  <div class="stay-date-col">
                    <span class="stay-date-lbl">退房 Check-out</span>
                    <span class="stay-date-val">${st.checkOut ? formatMD(st.checkOut) : '--'}${st.checkOutTime ? ` ${escapeHtml(st.checkOutTime)}` : ''}</span>
                  </div>
                </div>
                ${st.address ? `<div class="caption" style="line-height:1.5;">${escapeHtml(st.address)}</div>` : ''}
                ${(st.platform || st.bookingRef) ? `
                  <div class="stay-meta-row">
                    ${st.platform ? `<span class="meta-chip">平台：${escapeHtml(st.platform)}</span>` : ''}
                    ${st.bookingRef ? `<span class="meta-chip">訂單編號：${escapeHtml(st.bookingRef)}</span>` : ''}
                  </div>
                ` : ''}
                ${st.notes ? `<div class="caption" style="line-height:1.5;">${escapeHtml(st.notes)}</div>` : ''}
                <div class="card-action-row">
                  <div class="card-action-left">
                    <a class="mini-link-btn" href="${appleMapsUrl(mapStop, trip.city)}" target="_blank" rel="noopener noreferrer">Apple 地圖</a>
                    <a class="mini-link-btn" href="${googleMapsUrl(mapStop, trip.city)}" target="_blank" rel="noopener noreferrer">Google 地圖</a>
                  </div>
                  <div class="card-action-right">
                    <button type="button" class="text-btn" data-edit-stay="${st.id}" style="font-size:13px;">編輯</button>
                    <button type="button" class="text-btn" data-del-stay="${st.id}" style="font-size:13px;color:var(--danger);">刪除</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}

          ${timelineStays.length > 0 ? `
            <div class="trip-sub-section-title" style="margin-top:8px;">行程表中的住宿站點（${timelineStays.length}）</div>
            ${timelineStays.map(({ day, stop }) => `
              <button type="button" class="timeline-sync-item" data-jump-day="${day.dayIndex}">
                <div class="day-badge" style="background:${dayColor(day.dayIndex)};">D${day.dayIndex + 1}</div>
                <div class="map-stop-info">
                  <div class="map-stop-title">${escapeHtml(stop.title)}</div>
                  <div class="map-stop-sub">${formatMD(day.date)} ${escapeHtml(stop.startTime || '')}${stop.address ? ` · ${escapeHtml(stop.address)}` : ''}</div>
                </div>
                ${iconHtml('chevronRight', 'chevron')}
              </button>
            `).join('')}
          ` : ''}
        </div>
      </div>
    `;

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-add-stay').addEventListener('click', () => openStayModal(trip, null));
    const emptyAdd = document.getElementById('btn-add-stay-empty');
    if (emptyAdd) emptyAdd.addEventListener('click', () => openStayModal(trip, null));

    root.querySelectorAll('[data-edit-stay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = trip.stays.find((x) => x.id === btn.dataset.editStay);
        if (item) openStayModal(trip, item);
      });
    });
    root.querySelectorAll('[data-del-stay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('確定要刪除這筆住宿資訊嗎？')) return;
        trip.stays = trip.stays.filter((x) => x.id !== btn.dataset.delStay);
        saveState();
        showToast('已刪除住宿資訊');
        render();
      });
    });
    root.querySelectorAll('[data-jump-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushView({ view: 'timeline', tripId: trip.id, dayIndex: Number(btn.dataset.jumpDay), isEditing: false });
      });
    });
  }

  function openStayModal(trip, existing) {
    const isEdit = Boolean(existing);
    let placeCtrl = null;
    openModal({
      title: isEdit ? '編輯住宿地點' : '新增住宿地點',
      confirmText: isEdit ? '儲存' : '加入',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="f-stay-name">飯店／民宿名稱</label>
          <input class="form-input" id="f-stay-name" placeholder="例：新宿格拉斯麗飯店" value="${escapeHtml(existing ? existing.name || '' : '')}" />
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-stay-in">入住日期</label>
            <input class="form-input" type="date" id="f-stay-in" value="${escapeHtml(existing ? existing.checkIn || trip.startDate : trip.startDate)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-stay-out">退房日期</label>
            <input class="form-input" type="date" id="f-stay-out" value="${escapeHtml(existing ? existing.checkOut || trip.endDate : trip.endDate)}" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-stay-in-time">入住時間（選填）</label>
            <input class="form-input" type="time" id="f-stay-in-time" value="${escapeHtml(existing ? existing.checkInTime || '15:00' : '15:00')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-stay-out-time">退房時間（選填）</label>
            <input class="form-input" type="time" id="f-stay-out-time" value="${escapeHtml(existing ? existing.checkOutTime || '11:00' : '11:00')}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="f-stay-addr">住宿地址</label>
          <div class="place-search-wrap">
            <div class="place-input-box">
              ${iconHtml('search', 'place-input-icon')}
              <input class="place-search-input" id="f-stay-addr" autocomplete="off" placeholder="輸入飯店名稱或地址關鍵字搜尋..." value="${escapeHtml(existing ? existing.address || '' : '')}" />
              <button type="button" class="place-input-clear" id="btn-stay-addr-clear" aria-label="清除地址" ${existing && existing.address ? '' : 'hidden'}>×</button>
              <button type="button" class="place-search-btn" id="btn-stay-addr-search">搜尋</button>
            </div>
            <div class="place-coord-bar" id="stay-coord-bar"></div>
            <div class="place-suggestions" id="stay-suggestions" hidden></div>
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-stay-platform">訂房平台（選填）</label>
            <input class="form-input" id="f-stay-platform" placeholder="例：Agoda / Booking / 官網" value="${escapeHtml(existing ? existing.platform || '' : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-stay-ref">訂單編號（選填）</label>
            <input class="form-input" id="f-stay-ref" placeholder="例：987654321" value="${escapeHtml(existing ? existing.bookingRef || '' : '')}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="f-stay-notes">備註</label>
          <textarea class="form-textarea" id="f-stay-notes" placeholder="寄放行李、早餐時段、大門密碼...">${escapeHtml(existing ? existing.notes || '' : '')}</textarea>
        </div>
      `,
      onMount(el) {
        placeCtrl = attachPlaceAutocomplete({
          trip,
          titleInput: el.querySelector('#f-stay-name'),
          addrInput: el.querySelector('#f-stay-addr'),
          clearBtn: el.querySelector('#btn-stay-addr-clear'),
          searchBtn: el.querySelector('#btn-stay-addr-search'),
          coordBar: el.querySelector('#stay-coord-bar'),
          sugBox: el.querySelector('#stay-suggestions'),
          initLat: existing && typeof existing.lat === 'number' ? existing.lat : null,
          initLng: existing && typeof existing.lng === 'number' ? existing.lng : null,
        });
      },
      onConfirm(el) {
        if (placeCtrl) placeCtrl.cleanup();
        const name = el.querySelector('#f-stay-name').value.trim();
        if (!name) {
          showToast('請輸入飯店或民宿名稱');
          return false;
        }
        const checkIn = el.querySelector('#f-stay-in').value || trip.startDate;
        const rawOut = el.querySelector('#f-stay-out').value || checkIn;
        const checkOut = rawOut >= checkIn ? rawOut : checkIn;
        const coords = placeCtrl ? placeCtrl.getCoords() : { lat: null, lng: null };
        const record = {
          id: existing ? existing.id : uid(),
          name,
          checkIn,
          checkOut,
          checkInTime: el.querySelector('#f-stay-in-time').value || '',
          checkOutTime: el.querySelector('#f-stay-out-time').value || '',
          address: el.querySelector('#f-stay-addr').value.trim(),
          platform: el.querySelector('#f-stay-platform').value.trim(),
          bookingRef: el.querySelector('#f-stay-ref').value.trim(),
          notes: el.querySelector('#f-stay-notes').value.trim(),
          ...(typeof coords.lat === 'number' && typeof coords.lng === 'number' ? { lat: coords.lat, lng: coords.lng } : {}),
        };
        if (!Array.isArray(trip.stays)) trip.stays = [];
        if (isEdit) {
          const idx = trip.stays.findIndex((x) => x.id === existing.id);
          if (idx >= 0) trip.stays[idx] = record;
          showToast('已更新住宿地點');
        } else {
          trip.stays.push(record);
          showToast(`已加入「${name}」`);
        }
        saveState();
        render();
        return true;
      },
    });
  }

  // ─── 3E. 行程記帳、分帳結算、成員管理與 CSV 報表匯出／匯入 (TripLedgerView) ───
  function round2(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function formatMoney(n, decimals = 2) {
    const val = Number(n) || 0;
    return val.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  function formatOrigAmount(amount, currency) {
    const val = Number(amount) || 0;
    const isZeroDec = ['JPY', 'KRW', 'VND', 'TWD'].includes(currency) && Math.abs(val - Math.round(val)) < 1e-6;
    return val.toLocaleString('en-US', {
      minimumFractionDigits: isZeroDec ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }

  function ensureTripLedger(trip) {
    if (!Array.isArray(trip.members) || trip.members.length === 0) {
      trip.members = [{ id: uid(), name: (state.userName || '我').trim() || '我', isMe: true }];
    } else if (!trip.members.some((m) => m.isMe)) {
      trip.members[0].isMe = true;
    }
    if (!Array.isArray(trip.expenses)) trip.expenses = [];
    if (!Array.isArray(trip.settlements)) trip.settlements = [];
    return trip;
  }

  function getMeMember(trip) {
    ensureTripLedger(trip);
    return trip.members.find((m) => m.isMe) || trip.members[0];
  }

  function getMemberName(trip, memberId) {
    const found = (trip.members || []).find((m) => m.id === memberId);
    return found ? found.name : '未知成員';
  }

  function getMemberColor(trip, memberId) {
    const idx = Math.max(0, (trip.members || []).findIndex((m) => m.id === memberId));
    return DAY_PALETTE[idx % DAY_PALETTE.length];
  }

  function defaultCurrencyForTrip(trip) {
    const cc = resolveCountryCode((trip && (trip.country || trip.city)) || '');
    return (cc && COUNTRY_DEFAULT_CURRENCY[cc]) || 'JPY';
  }

  function getFallbackFxRate(code) {
    const found = CURRENCIES.find((c) => c.code === code);
    return found ? found.fallbackRate : 1;
  }

  function loadFxCache() {
    try { return JSON.parse(localStorage.getItem(FX_CACHE_KEY) || 'null'); } catch (_) { return null; }
  }

  async function getLiveFxRateToTwd(currency) {
    const code = String(currency || 'TWD').toUpperCase();
    if (code === 'TWD') return { rate: 1, isLive: true, label: '基準幣' };
    const cached = loadFxCache();
    if (cached && cached.fetchedAt && Date.now() - cached.fetchedAt < 12 * 3600 * 1000 && cached.rates && cached.rates[code]) {
      return { rate: Number((1 / cached.rates[code]).toFixed(6)), isLive: true, label: '今日' };
    }
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/TWD');
      if (res.ok) {
        const data = await res.json();
        if (data && data.result === 'success' && data.rates && data.rates[code]) {
          try {
            localStorage.setItem(FX_CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), rates: data.rates }));
          } catch (_) {}
          return { rate: Number((1 / data.rates[code]).toFixed(6)), isLive: true, label: '今日' };
        }
      }
    } catch (_) {}
    return { rate: getFallbackFxRate(code), isLive: false, label: '離線預設' };
  }

  function distributeEqualTwd(totalTwd, memberIds) {
    const count = memberIds.length;
    if (count === 0) return [];
    const totalCents = Math.round(round2(totalTwd) * 100);
    const base = Math.floor(totalCents / count);
    let rem = totalCents - base * count;
    return memberIds.map((id) => {
      const cents = base + (rem > 0 ? 1 : 0);
      if (rem > 0) rem -= 1;
      return { memberId: id, twdAmount: round2(cents / 100) };
    });
  }

  function computeTripLedgerStats(trip) {
    ensureTripLedger(trip);
    const map = new Map();
    trip.members.forEach((m) => {
      map.set(m.id, {
        member: m,
        paidTwd: 0,
        shareTwd: 0,
        settledOut: 0,
        settledIn: 0,
        net: 0,
      });
    });

    let totalTwd = 0;
    trip.expenses.forEach((e) => {
      const twd = round2(e.twdAmount);
      totalTwd = round2(totalTwd + twd);
      if (map.has(e.payerId)) {
        map.get(e.payerId).paidTwd = round2(map.get(e.payerId).paidTwd + twd);
      }
      const splits = Array.isArray(e.splits) && e.splits.length > 0
        ? e.splits
        : [{ memberId: e.payerId, twdAmount: twd }];
      splits.forEach((sp) => {
        if (map.has(sp.memberId)) {
          map.get(sp.memberId).shareTwd = round2(map.get(sp.memberId).shareTwd + round2(sp.twdAmount));
        }
      });
    });

    trip.settlements.forEach((s) => {
      const amt = round2(s.twdAmount);
      if (map.has(s.fromId)) map.get(s.fromId).settledOut = round2(map.get(s.fromId).settledOut + amt);
      if (map.has(s.toId)) map.get(s.toId).settledIn = round2(map.get(s.toId).settledIn + amt);
    });

    const memberStats = [];
    map.forEach((rec) => {
      rec.net = round2(rec.paidTwd - rec.shareTwd + rec.settledOut - rec.settledIn);
      memberStats.push(rec);
    });

    // 最少轉帳建議演算法（貪婪配對最大債務人與最大債權人）
    const debtors = memberStats
      .filter((r) => r.net < -0.04)
      .map((r) => ({ member: r.member, amt: Math.abs(r.net) }))
      .sort((a, b) => b.amt - a.amt);
    const creditors = memberStats
      .filter((r) => r.net > 0.04)
      .map((r) => ({ member: r.member, amt: r.net }))
      .sort((a, b) => b.amt - a.amt);

    const transfers = [];
    let di = 0;
    let ci = 0;
    while (di < debtors.length && ci < creditors.length) {
      const d = debtors[di];
      const c = creditors[ci];
      const pay = round2(Math.min(d.amt, c.amt));
      if (pay >= 0.05) {
        transfers.push({ from: d.member, to: c.member, twdAmount: pay });
      }
      d.amt = round2(d.amt - pay);
      c.amt = round2(c.amt - pay);
      if (d.amt < 0.05) di += 1;
      if (c.amt < 0.05) ci += 1;
    }

    return { totalTwd, memberStats, byId: map, transfers };
  }

  function formatNowLocalDateTime() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function formatCsvDateTime(isoLocal) {
    const m = String(isoLocal || '').match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
    if (!m) return String(isoLocal || '');
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const wdays = ['日', '一', '二', '三', '四', '五', '六'];
    const hhmm = m[4] && m[5] ? `${m[4]}:${m[5]}` : '00:00';
    return `${Number(m[2])}/${Number(m[3])}（${wdays[d.getDay()]}） ${hhmm}`;
  }

  function formatExpenseDateHeader(ymd) {
    const m = String(ymd || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return ymd || '未指定日期';
    const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const wdays = ['日', '一', '二', '三', '四', '五', '六'];
    return `${Number(m[2])}/${Number(m[3])}（${wdays[d.getDay()]}）`;
  }

  function formatSplitsText(trip, expense) {
    const splits = Array.isArray(expense.splits) && expense.splits.length > 0
      ? expense.splits
      : [{ memberId: expense.payerId, twdAmount: round2(expense.twdAmount) }];
    return splits
      .map((sp) => `${getMemberName(trip, sp.memberId)} TWD ${formatMoney(sp.twdAmount, 2)}`)
      .join('；');
  }

  function csvEscape(v) {
    const s = String(v === null || v === undefined ? '' : v);
    return `"${s.replace(/"/g, '""')}"`;
  }

  function downloadCsvFile(filename, csvBody) {
    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getExpenseCategoryMeta(catKey) {
    const clean = String(catKey || '').trim();
    if (!clean) return null;
    const found = EXPENSE_CATEGORIES.find((c) => c.key === clean);
    if (found) return found;
    return { key: clean, icon: 'tag', color: '#8E8880' };
  }

  function getExpenseDisplayTitle(exp) {
    if (!exp) return '未填寫標題';
    const t = String(exp.title || '').trim();
    if (t) return t;
    const n = String(exp.note || '').trim();
    if (n) return n;
    const c = String(exp.category || '').trim();
    if (c) return c;
    return '未填寫標題';
  }

  function getExpenseDisplaySubnote(exp) {
    if (!exp) return '';
    const t = String(exp.title || '').trim();
    const n = String(exp.note || '').trim();
    return t && n ? n : '';
  }

  function getFilteredReportExpenses(trip, { onlyMe = false, payerFilter = 'all' } = {}) {
    const me = getMeMember(trip);
    return [...(trip.expenses || [])]
      .filter((e) => {
        if (payerFilter !== 'all' && e.payerId !== payerFilter) return false;
        if (onlyMe) {
          const inSplit = (e.splits || []).some((sp) => sp.memberId === me.id && Number(sp.twdAmount) > 0);
          return e.payerId === me.id || inSplit;
        }
        return true;
      })
      .sort((a, b) => (a.dateTime || '').localeCompare(b.dateTime || ''));
  }

  function buildExpensesCsv(trip, { twdOnly = false, onlyMe = false, payerFilter = 'all' } = {}) {
    const rows = getFilteredReportExpenses(trip, { onlyMe, payerFilter });
    if (twdOnly) {
      const header = ['日期時間', '標題', '類別', '備註', '付款人', '換算金額(TWD)', '分攤對象與金額', '綁定行程'].map(csvEscape).join(',');
      const lines = rows.map((e) => [
        formatCsvDateTime(e.dateTime),
        getExpenseDisplayTitle(e) === '未填寫標題' ? '' : getExpenseDisplayTitle(e),
        e.category || '',
        getExpenseDisplaySubnote(e),
        getMemberName(trip, e.payerId),
        String(round2(e.twdAmount)),
        formatSplitsText(trip, e),
        e.stopTitle || '',
      ].map(csvEscape).join(','));
      return [header, ...lines].join('\r\n');
    }
    const header = ['日期時間', '標題', '類別', '備註', '付款人', '金額', '幣別', '匯率', '換算金額(TWD)', '分攤對象與金額', '綁定行程', '來源'].map(csvEscape).join(',');
    const lines = rows.map((e) => [
      formatCsvDateTime(e.dateTime),
      e.title !== undefined ? (e.title || '') : (e.note || ''),
      e.category || '',
      e.title !== undefined ? (e.note || '') : '',
      getMemberName(trip, e.payerId),
      String(Number(e.amount) || 0),
      e.currency || 'TWD',
      String(Number(e.rate) || 1),
      String(round2(e.twdAmount)),
      formatSplitsText(trip, e),
      e.stopTitle || '',
      e.source || '手動',
    ].map(csvEscape).join(','));
    return [header, ...lines].join('\r\n');
  }

  function buildSettlementCsv(trip) {
    const stats = computeTripLedgerStats(trip);
    const lines = [];
    lines.push(['成員', '已付總額(TWD)', '實際分攤(TWD)', '已還出(TWD)', '已收回(TWD)', '結算淨額(TWD)', '狀態'].map(csvEscape).join(','));
    stats.memberStats.forEach((r) => {
      const status = Math.abs(r.net) < 0.05 ? '打平' : (r.net > 0 ? '應收' : '應付');
      lines.push([
        r.member.name,
        String(round2(r.paidTwd)),
        String(round2(r.shareTwd)),
        String(round2(r.settledOut)),
        String(round2(r.settledIn)),
        String(round2(r.net)),
        status,
      ].map(csvEscape).join(','));
    });
    if (stats.transfers.length > 0) {
      lines.push('');
      lines.push(['轉帳結算：付款人', '收款人', '金額(TWD)'].map(csvEscape).join(','));
      stats.transfers.forEach((t) => {
        lines.push([t.from.name, t.to.name, String(round2(t.twdAmount))].map(csvEscape).join(','));
      });
    }
    return lines.join('\r\n');
  }

  function parseCsvDocument(rawText) {
    const text = String(rawText || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            cur += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          cur += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cur);
        cur = '';
      } else if (ch === '\r') {
        if (text[i + 1] === '\n') i += 1;
        row.push(cur);
        if (row.some((cell) => cell.trim() !== '')) rows.push(row);
        row = [];
        cur = '';
      } else if (ch === '\n') {
        row.push(cur);
        if (row.some((cell) => cell.trim() !== '')) rows.push(row);
        row = [];
        cur = '';
      } else {
        cur += ch;
      }
    }
    row.push(cur);
    if (row.some((cell) => cell.trim() !== '')) rows.push(row);
    return rows;
  }

  function parseCsvDateTime(rawStr, trip) {
    const s = String(rawStr || '').trim();
    const baseYear = trip && trip.startDate ? Number(String(trip.startDate).slice(0, 4)) || new Date().getFullYear() : new Date().getFullYear();
    const full = s.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:.*?(\d{1,2}):(\d{2}))?/);
    if (full) {
      return `${full[1]}-${pad2(full[2])}-${pad2(full[3])}T${pad2(full[4] || 12)}:${pad2(full[5] || 0)}`;
    }
    const md = s.match(/(\d{1,2})\/(\d{1,2})(?:.*?(\d{1,2}):(\d{2}))?/);
    if (md) {
      return `${baseYear}-${pad2(md[1])}-${pad2(md[2])}T${pad2(md[3] || 12)}:${pad2(md[4] || 0)}`;
    }
    return `${(trip && trip.startDate) || toYMD(new Date())}T12:00`;
  }

  function parseNumberClean(v) {
    const n = parseFloat(String(v || '').replace(/,/g, '').trim());
    return Number.isFinite(n) ? n : NaN;
  }

  function importExpensesCsvText(trip, csvText, replaceExisting = false) {
    ensureTripLedger(trip);
    const rows = parseCsvDocument(csvText);
    if (rows.length < 2) throw new Error('CSV 內容為空或缺少資料列');

    const headers = rows[0].map((h) => h.trim().toLowerCase());
    const findCol = (keys) => headers.findIndex((h) => keys.some((k) => h.includes(k)));
    const cDate = findCol(['日期時間', '日期', '時間', 'date']);
    const cTitle = findCol(['標題', '品項', '項目', 'title', 'item']);
    const cCategory = findCol(['類別', '分類', 'category']);
    const cNote = findCol(['備註', '說明', 'note', 'desc']);
    const cPayer = findCol(['付款人', '誰付', 'payer']);
    const cAmt = findCol(['金額', 'amount']);
    const cCur = findCol(['幣別', '貨幣', 'currency']);
    const cRate = findCol(['匯率', 'rate']);
    const cTwd = findCol(['換算金額', 'twd', '台幣']);
    const cSplits = findCol(['分攤對象', '分攤', 'split']);
    const cStop = findCol(['綁定行程', '景點', '行程', 'stop']);
    const cSource = findCol(['來源', 'source']);

    if (cAmt < 0 && cTwd < 0) {
      throw new Error('找不到「金額」或「換算金額(TWD)」欄位，請確認 CSV 格式');
    }

    // 若原先尚無任何記帳且只有預設 1 位成員（或選擇覆蓋），先準備動態成員對照
    const shouldPrunePlaceholder = (replaceExisting || trip.expenses.length === 0) && trip.members.length === 1;
    const placeholderName = shouldPrunePlaceholder ? trip.members[0].name : '';

    if (replaceExisting) {
      trip.expenses = [];
      trip.settlements = [];
    }

    let createdMembersCount = 0;
    const importedMemberNames = new Set();
    const ensureMemberByName = (nameRaw) => {
      const name = String(nameRaw || '').trim() || getMeMember(trip).name;
      importedMemberNames.add(name);
      let existing = trip.members.find((m) => m.name === name);
      if (!existing) {
        existing = { id: uid(), name, isMe: false };
        trip.members.push(existing);
        createdMembersCount += 1;
      }
      return existing;
    };

    const parsedExpenses = [];
    rows.slice(1).forEach((cols) => {
      const rawAmt = cAmt >= 0 ? parseNumberClean(cols[cAmt]) : NaN;
      const rawTwd = cTwd >= 0 ? parseNumberClean(cols[cTwd]) : NaN;
      if (!Number.isFinite(rawAmt) && !Number.isFinite(rawTwd)) return;

      const cur = (cCur >= 0 && cols[cCur] ? cols[cCur].trim().toUpperCase() : 'TWD') || 'TWD';
      let rate = cRate >= 0 ? parseNumberClean(cols[cRate]) : NaN;
      let amount = Number.isFinite(rawAmt) ? rawAmt : rawTwd;
      let twdAmount = Number.isFinite(rawTwd) ? round2(rawTwd) : NaN;

      if (!Number.isFinite(rate) || rate <= 0) {
        if (cur === 'TWD') rate = 1;
        else if (Number.isFinite(twdAmount) && amount > 0) rate = Number((twdAmount / amount).toFixed(8));
        else rate = getFallbackFxRate(cur);
      }
      if (!Number.isFinite(twdAmount)) {
        twdAmount = round2(amount * rate);
      }

      const payerName = cPayer >= 0 && cols[cPayer] ? cols[cPayer].trim() : getMeMember(trip).name;
      const payer = ensureMemberByName(payerName);

      // 解析分攤對象與金額（例："昕 TWD 2,577.81；元 TWD 2,577.80"）
      const splits = [];
      const rawSplitsStr = cSplits >= 0 ? String(cols[cSplits] || '').trim() : '';
      if (rawSplitsStr) {
        const segs = rawSplitsStr.split(/[；;]+/).map((s) => s.trim()).filter(Boolean);
        segs.forEach((seg) => {
          const sm = seg.match(/^(.+?)\s+(?:[A-Z]{3}\s+)?([0-9][0-9,]*(?:\.\d+)?)$/);
          if (sm) {
            const mObj = ensureMemberByName(sm[1].trim());
            const sAmt = parseNumberClean(sm[2]);
            if (Number.isFinite(sAmt)) {
              splits.push({ memberId: mObj.id, twdAmount: round2(sAmt) });
            }
          } else {
            const mObj = ensureMemberByName(seg);
            splits.push({ memberId: mObj.id, twdAmount: 0 });
          }
        });
      }

      let finalSplits = splits;
      if (finalSplits.length === 0) {
        finalSplits = [{ memberId: payer.id, twdAmount }];
      } else if (finalSplits.every((s) => s.twdAmount === 0)) {
        finalSplits = distributeEqualTwd(twdAmount, finalSplits.map((s) => s.memberId));
      }

      let splitMode = 'split';
      if (finalSplits.length === 1) {
        splitMode = finalSplits[0].memberId === payer.id ? 'separate' : 'behalf';
      } else if (!finalSplits.some((s) => s.memberId === payer.id)) {
        splitMode = 'behalf';
      }
      const isCustomSplit = finalSplits.length > 1 && finalSplits.some((s) => Math.abs(s.twdAmount - twdAmount / finalSplits.length) > 0.05);

      const rawTitle = cTitle >= 0 ? String(cols[cTitle] || '').trim() : '';
      const rawNote = cNote >= 0 ? String(cols[cNote] || '').trim() : '';
      const rawCategory = cCategory >= 0 ? String(cols[cCategory] || '').trim() : '';
      const finalTitle = cTitle >= 0 ? rawTitle : rawNote;
      const finalNote = cTitle >= 0 ? rawNote : '';

      parsedExpenses.push({
        id: uid(),
        dateTime: parseCsvDateTime(cDate >= 0 ? cols[cDate] : '', trip),
        title: finalTitle,
        category: rawCategory,
        note: finalNote,
        payerId: payer.id,
        amount,
        currency: cur,
        rate,
        twdAmount,
        splitMode,
        isCustomSplit,
        splits: finalSplits,
        stopTitle: cStop >= 0 ? String(cols[cStop] || '').trim() : '',
        source: (cSource >= 0 && cols[cSource] ? cols[cSource].trim() : '') || '匯入',
      });
    });

    if (parsedExpenses.length === 0) {
      throw new Error('未能從 CSV 解析出任何有效記帳紀錄');
    }

    // 若原本僅有未使用的預設佔位成員（例如「K」）且不在匯入名單中，自動清理並指定首位匹配者為「我」
    if (shouldPrunePlaceholder && placeholderName && !importedMemberNames.has(placeholderName) && trip.members.length > 1) {
      trip.members = trip.members.filter((m) => m.name !== placeholderName);
      const preferredMe = trip.members.find((m) => m.name === state.userName) || trip.members[0];
      if (preferredMe) preferredMe.isMe = true;
    }

    trip.expenses.push(...parsedExpenses);
    saveState();
    return { importedCount: parsedExpenses.length, createdMembersCount };
  }

  function getTripAllStopTitles(trip) {
    const seen = new Set();
    const out = [];
    getSortedDays(trip).forEach((day) => {
      getSortedStops(day, trip).forEach((stop) => {
        const t = String(stop.title || '').trim();
        if (t && !seen.has(t)) {
          seen.add(t);
          out.push({ dayIndex: day.dayIndex, title: t });
        }
      });
    });
    return out;
  }

  function renderTripLedger(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }
    ensureTripLedger(trip);
    const activeTab = sub.ledgerTab || 'expenses'; // 'expenses' | 'settle' | 'report' | 'members'
    const filterMemberId = sub.filterMemberId || 'all';
    const filterPaidOnly = Boolean(sub.filterPaidOnly);
    let filterCategory = sub.filterCategory || 'all';
    if (!(sub.selectedExpenseIds instanceof Set)) {
      sub.selectedExpenseIds = new Set();
    }
    const isSelectingExp = Boolean(sub.isSelectingExpenses);
    const stats = computeTripLedgerStats(trip);
    const me = getMeMember(trip);

    let bodyHtml = '';
    let visibleExpenseIds = [];

    if (activeTab === 'expenses') {
      const selectedMember = filterMemberId !== 'all' ? trip.members.find((m) => m.id === filterMemberId) : null;
      const meStat = stats.byId.get(me.id) || { paidTwd: 0, shareTwd: 0 };
      const selStat = selectedMember ? (stats.byId.get(selectedMember.id) || { paidTwd: 0, shareTwd: 0 }) : null;

      const memberFiltered = [...trip.expenses]
        .filter((e) => {
          if (!selectedMember) return true;
          if (filterPaidOnly) return e.payerId === selectedMember.id;
          const inSplit = (e.splits || []).some((sp) => sp.memberId === selectedMember.id && Number(sp.twdAmount) > 0);
          return e.payerId === selectedMember.id || inSplit;
        })
        .sort((a, b) => (b.dateTime || '').localeCompare(a.dateTime || ''));

      const usedCategories = [];
      const seenCats = new Set();
      memberFiltered.forEach((e) => {
        const c = String(e.category || '').trim();
        if (c && !seenCats.has(c)) {
          seenCats.add(c);
          usedCategories.push(c);
        }
      });
      usedCategories.sort((a, b) => {
        const ia = EXPENSE_CATEGORIES.findIndex((x) => x.key === a);
        const ib = EXPENSE_CATEGORIES.findIndex((x) => x.key === b);
        const ra = ia >= 0 ? ia : 999;
        const rb = ib >= 0 ? ib : 999;
        return ra - rb || a.localeCompare(b);
      });
      if (filterCategory !== 'all' && !seenCats.has(filterCategory)) {
        filterCategory = 'all';
        sub.filterCategory = 'all';
      }

      const visibleExpenses = filterCategory === 'all'
        ? memberFiltered
        : memberFiltered.filter((e) => String(e.category || '').trim() === filterCategory);

      visibleExpenseIds = visibleExpenses.map((e) => e.id);
      const visibleIdSet = new Set(visibleExpenseIds);
      [...sub.selectedExpenseIds].forEach((id) => {
        if (!visibleIdSet.has(id)) sub.selectedExpenseIds.delete(id);
      });
      if (visibleExpenses.length === 0 && sub.isSelectingExpenses) {
        sub.isSelectingExpenses = false;
      }
      const selectingActive = Boolean(sub.isSelectingExpenses) && visibleExpenses.length > 0;
      const selectedCount = sub.selectedExpenseIds.size;
      const allSelected = visibleExpenses.length > 0 && selectedCount === visibleExpenses.length;

      // 依日期分組（新到舊）
      const groups = [];
      const groupMap = new Map();
      visibleExpenses.forEach((e) => {
        const ymd = String(e.dateTime || '').slice(0, 10) || '未指定日期';
        if (!groupMap.has(ymd)) {
          const g = { ymd, items: [], subtotal: 0 };
          groupMap.set(ymd, g);
          groups.push(g);
        }
        const g = groupMap.get(ymd);
        g.items.push(e);
        g.subtotal = round2(g.subtotal + round2(e.twdAmount));
      });

      bodyHtml = `
        <section class="ledger-summary-card">
          ${selectedMember ? `
            <div class="ledger-stat-col">
              <div class="ledger-stat-label">${escapeHtml(selectedMember.name)} 的總支出（分攤）</div>
              <div class="ledger-stat-amount"><span class="ledger-stat-cur">TWD</span>${formatMoney(selStat.shareTwd)}</div>
              <div class="ledger-stat-sub">全團總支出 TWD ${formatMoney(stats.totalTwd)}</div>
            </div>
            <div class="ledger-stat-col">
              <div class="ledger-stat-label">${escapeHtml(selectedMember.name)} 先付總額</div>
              <div class="ledger-stat-amount"><span class="ledger-stat-cur">TWD</span>${formatMoney(selStat.paidTwd)}</div>
              <div class="ledger-stat-sub">${visibleExpenses.length} 筆相關紀錄</div>
            </div>
          ` : `
            <div class="ledger-stat-col">
              <div class="ledger-stat-label">行程總支出</div>
              <div class="ledger-stat-amount"><span class="ledger-stat-cur">TWD</span>${formatMoney(stats.totalTwd)}</div>
              <div class="ledger-stat-sub">共 ${trip.expenses.length} 筆紀錄</div>
            </div>
            <div class="ledger-stat-col">
              <div class="ledger-stat-label">我的總支出（${escapeHtml(me.name)}）</div>
              <div class="ledger-stat-amount"><span class="ledger-stat-cur">TWD</span>${formatMoney(meStat.shareTwd)}</div>
              <div class="ledger-stat-sub">我已先付 TWD ${formatMoney(meStat.paidTwd)}</div>
            </div>
          `}
        </section>

        <div class="ledger-filter-bar">
          <select class="ledger-filter-select" id="ledger-member-filter" aria-label="篩選成員">
            <option value="all" ${filterMemberId === 'all' ? 'selected' : ''}>全部成員的紀錄（總支出）</option>
            ${trip.members.map((m) => `
              <option value="${m.id}" ${filterMemberId === m.id ? 'selected' : ''}>只看 ${escapeHtml(m.name)}${m.isMe ? '（我自己）' : ''}</option>
            `).join('')}
          </select>
          ${selectedMember ? `
            <button type="button" class="pill-action-btn ${filterPaidOnly ? 'primary' : ''}" id="btn-toggle-paid-only">
              ${filterPaidOnly ? '只看他付的 ✓' : '包含分攤與付款'}
            </button>
          ` : ''}
          ${visibleExpenses.length > 0 ? `
            <button type="button" class="pill-action-btn ${selectingActive ? 'primary' : ''}" id="btn-ledger-toggle-select">
              ${selectingActive ? '完成' : `${iconHtml('trash')}<span>多選刪除</span>`}
            </button>
          ` : ''}
        </div>

        ${usedCategories.length > 0 ? `
          <div class="ledger-cat-filter-row" role="group" aria-label="篩選類別">
            <button type="button" class="ledger-cat-chip ${filterCategory === 'all' ? 'active' : ''}" data-filter-cat="all">全部類別</button>
            ${usedCategories.map((cat) => {
              const meta = getExpenseCategoryMeta(cat);
              return `
                <button type="button" class="ledger-cat-chip ${filterCategory === cat ? 'active' : ''}" data-filter-cat="${escapeHtml(cat)}">
                  <span class="expense-cat-dot" style="background:${meta.color};"></span>
                  <span>${escapeHtml(cat)}</span>
                </button>
              `;
            }).join('')}
          </div>
        ` : ''}

        ${selectingActive ? `
          <div class="ledger-select-bar">
            <div class="ledger-select-left">
              <button type="button" class="pill-action-btn" id="btn-ledger-select-all">${allSelected ? '取消全選' : '全選'}</button>
              <span class="ledger-select-count">已選 ${selectedCount} 筆</span>
            </div>
            <button type="button" class="pill-action-btn danger" id="btn-ledger-del-selected" ${selectedCount === 0 ? 'disabled' : ''}>
              ${iconHtml('trash')}<span>刪除${selectedCount > 0 ? ` (${selectedCount})` : ''}</span>
            </button>
          </div>
        ` : ''}

        ${groups.length === 0 ? `
          <div class="info-card" style="text-align:center;">
            <div style="font-size:15px;font-weight:650;">尚無記帳紀錄</div>
            <div class="caption" style="margin:6px 0 14px;">點右上角「+ 記一筆」開始記錄消費，或切換到「報表」分頁匯入 CSV 檔案。</div>
            <button type="button" class="pill-action-btn primary" id="btn-add-exp-empty">${iconHtml('plus')}<span>記第一筆帳</span></button>
          </div>
        ` : groups.map((g) => `
          <div class="ledger-date-group">
            <div class="ledger-date-header">
              <span>${escapeHtml(formatExpenseDateHeader(g.ymd))}</span>
              <span>小計 TWD ${formatMoney(g.subtotal)}</span>
            </div>
            ${g.items.map((e) => {
              const checked = sub.selectedExpenseIds.has(e.id);
              const payerName = getMemberName(trip, e.payerId);
              const hhmm = String(e.dateTime || '').slice(11, 16) || '';
              const catMeta = getExpenseCategoryMeta(e.category);
              const displayTitle = getExpenseDisplayTitle(e);
              const displaySubnote = getExpenseDisplaySubnote(e);
              const splits = Array.isArray(e.splits) && e.splits.length ? e.splits : [{ memberId: e.payerId, twdAmount: e.twdAmount }];
              let splitDesc = '';
              let badgeCls = '';
              let badgeText = e.payerId === me.id ? '我付' : `${payerName}付`;
              if (splits.length === 1 && splits[0].memberId === e.payerId) {
                splitDesc = '各付各的';
                badgeCls = 'separate';
                badgeText = '各付';
              } else if (!splits.some((s) => s.memberId === e.payerId)) {
                const who = splits.map((s) => getMemberName(trip, s.memberId)).join('、');
                splitDesc = `幫 ${who} 代付`;
                badgeCls = 'behalf';
                badgeText = '代付';
              } else {
                splitDesc = `分給 ${splits.length} 人${e.isCustomSplit ? '（自訂）' : ''}`;
                if (e.payerId === me.id) badgeCls = 'mine';
              }
              return `
                <button type="button" class="expense-card ${selectingActive && checked ? 'selected' : ''}" data-edit-exp="${e.id}">
                  ${selectingActive ? iconHtml(checked ? 'checkCircle' : 'circle', 'expense-check') : ''}
                  <div class="expense-left">
                    <div class="expense-title-row">
                      ${catMeta ? `<span class="expense-cat-pill"><span class="expense-cat-dot" style="background:${catMeta.color};"></span><span>${escapeHtml(catMeta.key)}</span></span>` : ''}
                      <span class="expense-note">${escapeHtml(displayTitle)}</span>
                    </div>
                    ${displaySubnote ? `<div class="expense-subnote">${escapeHtml(displaySubnote)}</div>` : ''}
                    <div class="expense-meta">
                      ${hhmm ? `<span>${escapeHtml(hhmm)}</span><span>·</span>` : ''}
                      <span>${escapeHtml(payerName)}付</span>
                      <span>·</span>
                      <span>${escapeHtml(splitDesc)}</span>
                    </div>
                    ${e.stopTitle ? `<span class="expense-stop-tag">${iconHtml('mappin')}<span>${escapeHtml(e.stopTitle)}</span></span>` : ''}
                  </div>
                  <div class="expense-right">
                    <div class="expense-orig">${escapeHtml(e.currency)} ${formatOrigAmount(e.amount, e.currency)}</div>
                    ${e.currency !== 'TWD' ? `<div class="expense-twd">≈ TWD ${formatMoney(e.twdAmount)}</div>` : ''}
                    <span class="expense-badge ${badgeCls}">${escapeHtml(badgeText)}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        `).join('')}
      `;
    } else if (activeTab === 'settle') {
      bodyHtml = `
        <section class="info-card">
          <div style="font-size:15px;font-weight:700;margin-bottom:10px;">每人狀態（TWD）</div>
          ${stats.memberStats.map((r) => {
            const isSettled = Math.abs(r.net) < 0.05;
            const pillCls = isSettled ? '' : (r.net > 0 ? 'pos' : 'neg');
            const pillText = isSettled
              ? '打平'
              : (r.net > 0 ? `應收 +${formatMoney(r.net)}` : `應付 -${formatMoney(Math.abs(r.net))}`);
            return `
              <div class="settle-member-row">
                <span class="member-avatar-dot" style="background:${getMemberColor(trip, r.member.id)};">${escapeHtml(r.member.name.slice(0, 1))}</span>
                <div class="settle-member-info">
                  <div class="settle-member-name">
                    <span>${escapeHtml(r.member.name)}</span>
                    ${r.member.isMe ? '<span class="meta-chip">我</span>' : ''}
                  </div>
                  <div class="settle-member-sub">付 TWD ${formatMoney(r.paidTwd)} · 分 TWD ${formatMoney(r.shareTwd)}</div>
                </div>
                <span class="balance-pill ${pillCls}">${escapeHtml(pillText)}</span>
              </div>
            `;
          }).join('')}
        </section>

        <section class="info-card">
          <div style="font-size:15px;font-weight:700;margin-bottom:10px;">轉帳結算</div>
          ${stats.transfers.length === 0 ? `
            <div style="text-align:center;padding:12px 6px;">
              <div style="font-size:15px;font-weight:700;color:var(--text);">帳目已全部結清</div>
              <div class="caption" style="margin-top:4px;">目前沒有人欠誰，全部成員皆已打平。</div>
            </div>
          ` : `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${stats.transfers.map((t, idx) => `
                <div class="transfer-row">
                  <div class="transfer-text">
                    <strong>${escapeHtml(t.from.name)}</strong> 轉給 <strong>${escapeHtml(t.to.name)}</strong><br/>
                    <span style="font-weight:700;">TWD ${formatMoney(t.twdAmount)}</span>
                  </div>
                  <button type="button" class="pill-action-btn primary" data-quick-settle="${idx}">標記已還</button>
                </div>
              `).join('')}
            </div>
          `}
        </section>

        <section class="info-card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:15px;font-weight:700;">手動記一筆還款</div>
          <div class="form-row-2">
            <div class="form-group">
              <label class="form-label" for="settle-from">誰還</label>
              <select class="form-input" id="settle-from">
                <option value="">選擇成員</option>
                ${trip.members.map((m) => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="settle-to">還給誰</label>
              <select class="form-input" id="settle-to">
                <option value="">選擇成員</option>
                ${trip.members.map((m) => `<option value="${m.id}">${escapeHtml(m.name)}</option>`).join('')}
              </select>
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            <input class="form-input" type="number" inputmode="decimal" step="0.01" min="0" id="settle-amt" placeholder="金額（TWD）" style="flex:1;" />
            <button type="button" class="pill-action-btn primary" id="btn-record-settle" style="padding:0 18px;">記錄</button>
          </div>
          ${trip.settlements.length > 0 ? `
            <div style="margin-top:6px;display:flex;flex-direction:column;gap:6px;">
              <div class="caption">已記錄的還款（${trip.settlements.length} 筆）</div>
              ${trip.settlements.map((s) => `
                <div class="transfer-row">
                  <div class="transfer-text">
                    ${escapeHtml(getMemberName(trip, s.fromId))} → ${escapeHtml(getMemberName(trip, s.toId))} · <strong>TWD ${formatMoney(s.twdAmount)}</strong>
                    <div class="caption">${escapeHtml(formatCsvDateTime(s.dateTime))}</div>
                  </div>
                  <button type="button" class="text-btn" data-del-settle="${s.id}" style="color:var(--danger);font-size:12.5px;">刪除</button>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </section>
      `;
    } else if (activeTab === 'report') {
      const rOnlyMe = Boolean(sub.reportOnlyMe);
      const rPayer = sub.reportPayer || 'all';
      const reportRows = getFilteredReportExpenses(trip, { onlyMe: rOnlyMe, payerFilter: rPayer });
      const reportTotal = round2(reportRows.reduce((s, e) => s + round2(e.twdAmount), 0));

      const catTotalsMap = new Map();
      reportRows.forEach((e) => {
        const key = String(e.category || '').trim() || '未分類';
        const cur = catTotalsMap.get(key) || { key, total: 0, count: 0 };
        cur.total = round2(cur.total + round2(e.twdAmount));
        cur.count += 1;
        catTotalsMap.set(key, cur);
      });
      const catTotals = [...catTotalsMap.values()].sort((a, b) => b.total - a.total);

      bodyHtml = `
        <section class="info-card" style="display:flex;flex-direction:column;gap:12px;">
          <div style="font-size:15px;font-weight:700;">匯出報表（CSV）</div>
          <div class="report-btn-grid">
            <button type="button" class="pill-action-btn primary" id="btn-exp-csv-full">${iconHtml('upload')}<span>匯出記帳 CSV</span></button>
          </div>
          <div class="ledger-filter-bar">
            <label class="check-toggle-row" style="margin-right:6px;">
              <input type="checkbox" id="report-only-me" ${rOnlyMe ? 'checked' : ''} />
              <span>只看我的部分</span>
            </label>
            <select class="ledger-filter-select" id="report-payer-filter" style="min-width:130px;">
              <option value="all" ${rPayer === 'all' ? 'selected' : ''}>全部人付的</option>
              ${trip.members.map((m) => `<option value="${m.id}" ${rPayer === m.id ? 'selected' : ''}>${escapeHtml(m.name)} 付的</option>`).join('')}
            </select>
          </div>
        </section>

        <section class="info-card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:15px;font-weight:700;">匯入 CSV 記帳紀錄</div>
          <div class="caption" style="line-height:1.5;">
            支援本 App 匯出的 12 欄記帳報表 CSV（含標題、類別、備註）並相容舊版 10 欄 CSV，會自動建立成員並填入所有明細。
          </div>
          <div class="report-btn-grid">
            <button type="button" class="pill-action-btn primary" id="btn-imp-csv-append">${iconHtml('download')}<span>匯入 CSV（加入現有）</span></button>
            <button type="button" class="pill-action-btn" id="btn-imp-csv-replace">${iconHtml('download')}<span>匯入 CSV（覆蓋重匯）</span></button>
            <input type="file" id="ledger-csv-file-input" accept=".csv,text/csv" hidden />
          </div>
        </section>

        <section class="info-card" style="display:flex;flex-direction:column;gap:6px;">
          <div style="font-size:15px;font-weight:700;margin-bottom:2px;">旅程資訊</div>
          <div class="caption">名稱：${escapeHtml(trip.title)}</div>
          <div class="caption">日期：${formatMD(trip.startDate)} 至 ${formatMD(trip.endDate)}</div>
          <div class="caption">主幣別：TWD</div>
          <div class="caption">篩選總支出：<strong>TWD ${formatMoney(reportTotal)}</strong>（${reportRows.length} 筆）</div>
          <div class="caption">產生時間：${formatDateTimeNow()}</div>
        </section>

        ${catTotals.length > 0 ? `
          <section class="info-card">
            <div style="font-size:15px;font-weight:700;margin-bottom:10px;">各類別支出統計</div>
            <div class="report-cat-list">
              ${catTotals.map((ct) => {
                const meta = getExpenseCategoryMeta(ct.key === '未分類' ? '' : ct.key);
                const color = meta ? meta.color : '#8E8880';
                const pct = reportTotal > 0 ? Math.max(2, Math.round((ct.total / reportTotal) * 100)) : 0;
                return `
                  <div class="report-cat-row">
                    <div class="report-cat-top">
                      <span class="report-cat-name">
                        <span class="expense-cat-dot" style="background:${color};"></span>
                        <span>${escapeHtml(ct.key)}</span>
                        <span class="caption">${ct.count} 筆 · ${reportTotal > 0 ? Math.round((ct.total / reportTotal) * 100) : 0}%</span>
                      </span>
                      <span class="report-cat-val">TWD ${formatMoney(ct.total)}</span>
                    </div>
                    <div class="report-cat-bar-track">
                      <div class="report-cat-bar-fill" style="width:${pct}%;background:${color};"></div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </section>
        ` : ''}

        <section class="info-card">
          <div style="font-size:15px;font-weight:700;margin-bottom:8px;">成員清單（${trip.members.length} 人）</div>
          <div class="member-chips-row">
            ${trip.members.map((m) => `<span class="meta-chip">${escapeHtml(m.name)}${m.isMe ? '（我）' : ''}</span>`).join('')}
          </div>
        </section>

        <section class="info-card">
          <div style="font-size:15px;font-weight:700;margin-bottom:4px;">記帳明細預覽（${reportRows.length} 筆）</div>
          ${reportRows.length === 0 ? '<div class="caption" style="padding:10px 0;">此篩選條件下尚無記帳明細。</div>' : `
            <div class="report-table-wrap">
              <table class="report-table">
                <thead>
                  <tr>
                    <th>日期時間</th>
                    <th>類別</th>
                    <th>標題</th>
                    <th>備註</th>
                    <th>付款人</th>
                    <th class="num">原幣金額</th>
                    <th class="num">TWD</th>
                    <th>分攤對象</th>
                  </tr>
                </thead>
                <tbody>
                  ${reportRows.map((e) => `
                    <tr>
                      <td style="white-space:nowrap;">${escapeHtml(formatCsvDateTime(e.dateTime))}</td>
                      <td style="white-space:nowrap;">${escapeHtml(e.category || '')}</td>
                      <td>${escapeHtml(getExpenseDisplayTitle(e) === '未填寫標題' ? '' : getExpenseDisplayTitle(e))}</td>
                      <td>${escapeHtml(getExpenseDisplaySubnote(e))}</td>
                      <td style="white-space:nowrap;">${escapeHtml(getMemberName(trip, e.payerId))}</td>
                      <td class="num">${escapeHtml(e.currency)} ${formatOrigAmount(e.amount, e.currency)}</td>
                      <td class="num">${formatMoney(e.twdAmount)}</td>
                      <td>${escapeHtml(formatSplitsText(trip, e))}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          `}
        </section>
      `;
    } else if (activeTab === 'members') {
      bodyHtml = `
        <section class="info-card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="font-size:15px;font-weight:700;">新增行程成員</div>
          <div style="display:flex;gap:8px;">
            <input class="form-input" id="f-new-member-name" placeholder="輸入成員名稱（例：元、小明）" style="flex:1;" />
            <button type="button" class="pill-action-btn primary" id="btn-add-member" style="padding:0 16px;">新增</button>
          </div>
        </section>

        ${stats.memberStats.map((r) => `
          <article class="member-manage-card">
            <div class="member-manage-head">
              <span class="member-avatar-dot" style="background:${getMemberColor(trip, r.member.id)};">${escapeHtml(r.member.name.slice(0, 1))}</span>
              <div class="settle-member-info">
                <div class="settle-member-name">
                  <span>${escapeHtml(r.member.name)}</span>
                  ${r.member.isMe ? '<span class="meta-chip">我</span>' : ''}
                </div>
                <div class="settle-member-sub">已付 TWD ${formatMoney(r.paidTwd)} · 實際支出 TWD ${formatMoney(r.shareTwd)}</div>
              </div>
            </div>
            <div class="member-manage-actions">
              ${!r.member.isMe ? `<button type="button" class="pill-action-btn" data-set-me="${r.member.id}">設為我自己</button>` : ''}
              <button type="button" class="pill-action-btn" data-rename-member="${r.member.id}">${iconHtml('pencil')}<span>改名</span></button>
              ${trip.members.length > 1 ? `<button type="button" class="pill-action-btn danger" data-del-member="${r.member.id}">${iconHtml('trash')}<span>移除</span></button>` : ''}
            </div>
          </article>
        `).join('')}
      `;
    }

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(trip.title)} 記帳</div>
          <button type="button" class="sub-nav-action" id="btn-open-add-exp">+ 記一筆</button>
        </header>

        <div class="ledger-tabs-wrap">
          <div class="segmented" role="tablist" aria-label="記帳分頁">
            <button type="button" class="seg-btn ${activeTab === 'expenses' ? 'active' : ''}" data-ledger-tab="expenses">記帳</button>
            <button type="button" class="seg-btn ${activeTab === 'settle' ? 'active' : ''}" data-ledger-tab="settle">結算</button>
            <button type="button" class="seg-btn ${activeTab === 'report' ? 'active' : ''}" data-ledger-tab="report">報表</button>
            <button type="button" class="seg-btn ${activeTab === 'members' ? 'active' : ''}" data-ledger-tab="members">成員</button>
          </div>
        </div>

        <div class="trip-sub-pad">
          ${bodyHtml}
        </div>
      </div>
    `;

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-open-add-exp').addEventListener('click', () => openExpenseModal(trip, null));

    root.querySelectorAll('[data-ledger-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sub.ledgerTab = btn.dataset.ledgerTab;
        if (sub.ledgerTab !== 'expenses') {
          sub.isSelectingExpenses = false;
          sub.selectedExpenseIds.clear();
        }
        render();
      });
    });

    if (activeTab === 'expenses') {
      const memFilter = document.getElementById('ledger-member-filter');
      if (memFilter) {
        memFilter.addEventListener('change', () => {
          sub.filterMemberId = memFilter.value;
          if (sub.filterMemberId === 'all') sub.filterPaidOnly = false;
          render();
        });
      }
      const paidToggle = document.getElementById('btn-toggle-paid-only');
      if (paidToggle) {
        paidToggle.addEventListener('click', () => {
          sub.filterPaidOnly = !sub.filterPaidOnly;
          render();
        });
      }
      root.querySelectorAll('[data-filter-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sub.filterCategory = btn.dataset.filterCat;
          render();
        });
      });
      const toggleSelectBtn = document.getElementById('btn-ledger-toggle-select');
      if (toggleSelectBtn) {
        toggleSelectBtn.addEventListener('click', () => {
          sub.isSelectingExpenses = !sub.isSelectingExpenses;
          sub.selectedExpenseIds.clear();
          render();
        });
      }
      const selectAllBtn = document.getElementById('btn-ledger-select-all');
      if (selectAllBtn) {
        selectAllBtn.addEventListener('click', () => {
          if (sub.selectedExpenseIds.size === visibleExpenseIds.length) {
            sub.selectedExpenseIds.clear();
          } else {
            visibleExpenseIds.forEach((id) => sub.selectedExpenseIds.add(id));
          }
          render();
        });
      }
      const delSelBtn = document.getElementById('btn-ledger-del-selected');
      if (delSelBtn) {
        delSelBtn.addEventListener('click', () => {
          const count = sub.selectedExpenseIds.size;
          if (count === 0) return;
          if (!confirm(`確定要刪除選取的 ${count} 筆記帳紀錄嗎？`)) return;
          trip.expenses = trip.expenses.filter((x) => !sub.selectedExpenseIds.has(x.id));
          saveState();
          sub.selectedExpenseIds.clear();
          sub.isSelectingExpenses = false;
          showToast(`已刪除 ${count} 筆記帳紀錄`);
          render();
        });
      }
      const emptyBtn = document.getElementById('btn-add-exp-empty');
      if (emptyBtn) emptyBtn.addEventListener('click', () => openExpenseModal(trip, null));
      root.querySelectorAll('[data-edit-exp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.editExp;
          if (sub.isSelectingExpenses) {
            if (sub.selectedExpenseIds.has(id)) sub.selectedExpenseIds.delete(id);
            else sub.selectedExpenseIds.add(id);
            render();
            return;
          }
          const item = trip.expenses.find((x) => x.id === id);
          if (item) openExpenseModal(trip, item);
        });
      });
    } else if (activeTab === 'settle') {
      root.querySelectorAll('[data-quick-settle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const t = stats.transfers[Number(btn.dataset.quickSettle)];
          if (!t) return;
          trip.settlements.push({
            id: uid(),
            fromId: t.from.id,
            toId: t.to.id,
            twdAmount: t.twdAmount,
            dateTime: formatNowLocalDateTime(),
            note: '依結算建議還款',
          });
          saveState();
          showToast(`已記錄 ${t.from.name} 轉給 ${t.to.name} TWD ${formatMoney(t.twdAmount)}`);
          render();
        });
      });

      const recBtn = document.getElementById('btn-record-settle');
      if (recBtn) {
        recBtn.addEventListener('click', () => {
          const fromId = document.getElementById('settle-from').value;
          const toId = document.getElementById('settle-to').value;
          const amt = round2(parseNumberClean(document.getElementById('settle-amt').value));
          if (!fromId || !toId) {
            showToast('請選擇還款人與收款人');
            return;
          }
          if (fromId === toId) {
            showToast('還款人與收款人不能是同一人');
            return;
          }
          if (!Number.isFinite(amt) || amt <= 0) {
            showToast('請輸入正確的還款金額');
            return;
          }
          trip.settlements.push({
            id: uid(),
            fromId,
            toId,
            twdAmount: amt,
            dateTime: formatNowLocalDateTime(),
            note: '手動還款',
          });
          saveState();
          showToast('已記錄還款');
          render();
        });
      }

      root.querySelectorAll('[data-del-settle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!confirm('確定要刪除這筆還款紀錄嗎？')) return;
          trip.settlements = trip.settlements.filter((s) => s.id !== btn.dataset.delSettle);
          saveState();
          showToast('已刪除還款紀錄');
          render();
        });
      });
    } else if (activeTab === 'report') {
      const stamp = toYMD(new Date()).replace(/-/g, '');
      const safeTitle = (trip.title || 'TransitTrip').replace(/[\\/:*?"<>|\s]+/g, '_');
      const onlyMeEl = document.getElementById('report-only-me');
      const payerEl = document.getElementById('report-payer-filter');
      if (onlyMeEl) {
        onlyMeEl.addEventListener('change', () => {
          sub.reportOnlyMe = onlyMeEl.checked;
          render();
        });
      }
      if (payerEl) {
        payerEl.addEventListener('change', () => {
          sub.reportPayer = payerEl.value;
          render();
        });
      }

      document.getElementById('btn-exp-csv-full').addEventListener('click', () => {
        const csv = buildExpensesCsv(trip, { twdOnly: false, onlyMe: Boolean(sub.reportOnlyMe), payerFilter: sub.reportPayer || 'all' });
        downloadCsvFile(`${safeTitle}_記帳報表_${stamp}.csv`, csv);
        showToast('已匯出記帳 CSV 報表');
      });

      const csvInput = document.getElementById('ledger-csv-file-input');
      let pendingReplace = false;
      document.getElementById('btn-imp-csv-append').addEventListener('click', () => {
        pendingReplace = false;
        csvInput.value = '';
        csvInput.click();
      });
      document.getElementById('btn-imp-csv-replace').addEventListener('click', () => {
        if (trip.expenses.length > 0 && !confirm('確定要清空目前記帳紀錄並以匯入的 CSV 覆蓋嗎？')) return;
        pendingReplace = true;
        csvInput.value = '';
        csvInput.click();
      });
      csvInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          const res = importExpensesCsvText(trip, text, pendingReplace);
          sub.ledgerTab = 'expenses';
          showToast(`已成功匯入 ${res.importedCount} 筆記帳紀錄${res.createdMembersCount ? `（新增 ${res.createdMembersCount} 位成員）` : ''}`);
          render();
        } catch (err) {
          showToast(err.message || 'CSV 匯入失敗');
        }
      });
    } else if (activeTab === 'members') {
      const addMemInput = document.getElementById('f-new-member-name');
      const doAddMember = () => {
        const name = addMemInput.value.trim();
        if (!name) {
          showToast('請輸入成員名稱');
          return;
        }
        if (trip.members.some((m) => m.name === name)) {
          showToast('已有相同名稱的成員');
          return;
        }
        trip.members.push({ id: uid(), name, isMe: false });
        saveState();
        showToast(`已新增成員「${name}」`);
        render();
      };
      document.getElementById('btn-add-member').addEventListener('click', doAddMember);
      addMemInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') doAddMember();
      });

      root.querySelectorAll('[data-set-me]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.setMe;
          trip.members.forEach((m) => { m.isMe = m.id === id; });
          saveState();
          showToast(`已將「${getMemberName(trip, id)}」設為自己`);
          render();
        });
      });

      root.querySelectorAll('[data-rename-member]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const member = trip.members.find((m) => m.id === btn.dataset.renameMember);
          if (!member) return;
          const nextName = prompt('修改成員名稱：', member.name);
          if (nextName === null) return;
          const clean = nextName.trim();
          if (!clean) {
            showToast('名稱不可空白');
            return;
          }
          if (trip.members.some((m) => m.id !== member.id && m.name === clean)) {
            showToast('已有相同名稱的成員');
            return;
          }
          member.name = clean;
          saveState();
          showToast('已更新成員名稱');
          render();
        });
      });

      root.querySelectorAll('[data-del-member]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.delMember;
          const member = trip.members.find((m) => m.id === id);
          if (!member || trip.members.length <= 1) return;
          const usedCount = trip.expenses.filter((e) => e.payerId === id || (e.splits || []).some((s) => s.memberId === id)).length;
          if (usedCount > 0) {
            showToast(`「${member.name}」尚有 ${usedCount} 筆相關記帳紀錄，無法直接移除`);
            return;
          }
          if (!confirm(`確定要移除成員「${member.name}」嗎？`)) return;
          trip.members = trip.members.filter((m) => m.id !== id);
          if (!trip.members.some((m) => m.isMe)) trip.members[0].isMe = true;
          saveState();
          showToast(`已移除成員「${member.name}」`);
          render();
        });
      });
    }
  }

  function deriveExpenseSplitMode(exp) {
    if (!exp) return 'split';
    const sps = Array.isArray(exp.splits) ? exp.splits : [];
    if (sps.length === 1 && sps[0].memberId === exp.payerId) return 'separate';
    if (sps.length > 0 && !sps.some((s) => s.memberId === exp.payerId)) return 'behalf';
    return 'split';
  }

  function openExpenseModal(trip, existing) {
    ensureTripLedger(trip);
    const isEdit = Boolean(existing);
    const me = getMeMember(trip);
    const allStops = getTripAllStopTitles(trip);

    const isLegacyNoTitle = Boolean(existing && existing.title === undefined);
    const initTitle = existing
      ? (isLegacyNoTitle ? String(existing.note || '') : String(existing.title || ''))
      : '';
    const initNote = existing
      ? (isLegacyNoTitle ? '' : String(existing.note || ''))
      : '';
    let category = existing ? String(existing.category || '') : '其他';
    const catOptions = EXPENSE_CATEGORIES.some((c) => c.key === category) || !category
      ? EXPENSE_CATEGORIES
      : [...EXPENSE_CATEGORIES, { key: category, icon: 'tag', color: '#8E8880' }];

    let currency = existing ? (existing.currency || 'TWD') : defaultCurrencyForTrip(trip);
    let rate = existing ? (Number(existing.rate) || 1) : (currency === 'TWD' ? 1 : getFallbackFxRate(currency));
    let rateTag = existing ? '已儲存' : (currency === 'TWD' ? '基準幣' : '查詢中...');
    let splitMode = existing ? deriveExpenseSplitMode(existing) : 'split'; // 'split' | 'behalf' | 'separate'
    let payerId = existing ? existing.payerId : me.id;
    let selectedIds = existing && Array.isArray(existing.splits) && existing.splits.length > 0
      ? existing.splits.map((s) => s.memberId)
      : trip.members.map((m) => m.id);
    let isCustomSplit = existing ? Boolean(existing.isCustomSplit) : false;
    const customAmounts = {};
    if (existing && Array.isArray(existing.splits) && existing.rate > 0) {
      existing.splits.forEach((sp) => {
        customAmounts[sp.memberId] = String(round2(sp.twdAmount / existing.rate));
      });
    }

    const initDateTime = existing && existing.dateTime ? existing.dateTime.slice(0, 16) : formatNowLocalDateTime();
    const curStop = existing ? (existing.stopTitle || '') : '';
    const hasCustomStop = curStop && !allStops.some((s) => s.title === curStop);

    openModal({
      title: isEdit ? '編輯記帳' : '記一筆',
      confirmText: isEdit ? '儲存' : '加入',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="f-exp-title">標題</label>
          <input class="form-input" id="f-exp-title" placeholder="例：便利商店早餐、黑5 和牛燒肉、星宇機票" value="${escapeHtml(initTitle)}" />
        </div>

        <div class="form-group">
          <label class="form-label">類別</label>
          <div class="cat-grid" id="f-exp-cat-grid">
            ${catOptions.map((c) => `
              <button type="button" class="cat-option ${c.key === category ? 'active' : ''}" data-exp-cat="${escapeHtml(c.key)}">
                ${iconHtml(c.icon)}
                <span>${escapeHtml(c.key)}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-exp-amt">金額</label>
            <input class="form-input" type="number" inputmode="decimal" step="any" min="0" id="f-exp-amt" placeholder="輸入金額" value="${existing ? escapeHtml(String(existing.amount)) : ''}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-exp-cur">幣別</label>
            <select class="form-input" id="f-exp-cur">
              ${CURRENCIES.map((c) => `<option value="${c.code}" ${c.code === currency ? 'selected' : ''}>${c.code} ${c.name}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="rate-box" id="f-exp-rate-box" ${currency === 'TWD' ? 'hidden' : ''}>
          <div class="rate-box-top">
            <span id="f-exp-rate-text">匯率：1 ${escapeHtml(currency)} = ${rate} TWD</span>
            <span class="rate-tag" id="f-exp-rate-tag">${escapeHtml(rateTag)}</span>
          </div>
          <input class="form-input" type="number" inputmode="decimal" step="any" min="0" id="f-exp-rate-manual" placeholder="手動改匯率（留空使用即時匯率）" value="${existing && currency !== 'TWD' ? escapeHtml(String(existing.rate)) : ''}" />
          <div class="caption" id="f-exp-twd-preview">換算金額：TWD 0.00</div>
        </div>

        <div class="form-group">
          <label class="form-label">付款與分攤方式</label>
          <div class="segmented" id="f-exp-mode-seg">
            <button type="button" class="seg-btn ${splitMode === 'split' ? 'active' : ''}" data-exp-mode="split">一起分攤</button>
            <button type="button" class="seg-btn ${splitMode === 'behalf' ? 'active' : ''}" data-exp-mode="behalf">幫人代付</button>
            <button type="button" class="seg-btn ${splitMode === 'separate' ? 'active' : ''}" data-exp-mode="separate">各付各的</button>
          </div>
        </div>

        <div class="form-group" id="f-exp-payer-group" ${splitMode === 'separate' ? 'hidden' : ''}>
          <label class="form-label" for="f-exp-payer">誰付的</label>
          <select class="form-input" id="f-exp-payer">
            ${trip.members.map((m) => `<option value="${m.id}" ${m.id === payerId ? 'selected' : ''}>${escapeHtml(m.name)}${m.isMe ? '（我）' : ''}</option>`).join('')}
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" id="f-exp-members-label">誰要分攤</label>
          <div class="member-chips-row" id="f-exp-member-chips">
            ${trip.members.map((m) => `
              <button type="button" class="member-chip ${selectedIds.includes(m.id) ? 'active' : ''}" data-split-member="${m.id}">
                ${escapeHtml(m.name)}
              </button>
            `).join('')}
          </div>
          <div class="caption" id="f-exp-mode-hint" hidden></div>
          <label class="check-toggle-row" style="margin-top:8px;">
            <input type="checkbox" id="f-exp-custom-split" ${isCustomSplit ? 'checked' : ''} />
            <span id="f-exp-custom-label">每個人金額不一樣（自訂）</span>
          </label>
          <div class="custom-split-list" id="f-exp-custom-box" ${isCustomSplit ? '' : 'hidden'}></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-exp-note">備註（選填）</label>
          <input class="form-input" id="f-exp-note" placeholder="例：刷卡別、同行補充說明或收據備註" value="${escapeHtml(initNote)}" />
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-exp-dt">日期時間</label>
            <input class="form-input" type="datetime-local" id="f-exp-dt" value="${escapeHtml(initDateTime)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-exp-stop">綁定行程（選填）</label>
            <select class="form-input" id="f-exp-stop">
              <option value="">不綁定</option>
              ${hasCustomStop ? `<option value="${escapeHtml(curStop)}" selected>${escapeHtml(curStop)}</option>` : ''}
              ${allStops.map((s) => `<option value="${escapeHtml(s.title)}" ${s.title === curStop ? 'selected' : ''}>D${s.dayIndex + 1} · ${escapeHtml(s.title)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${isEdit ? `
          <div style="margin-top:6px;">
            <button type="button" class="pill-action-btn danger" id="btn-del-expense" style="width:100%;">${iconHtml('trash')}<span>刪除此筆記帳</span></button>
          </div>
        ` : ''}
      `,
      onMount(el) {
        const amtEl = el.querySelector('#f-exp-amt');
        const curEl = el.querySelector('#f-exp-cur');
        const rateBox = el.querySelector('#f-exp-rate-box');
        const rateText = el.querySelector('#f-exp-rate-text');
        const rateTagEl = el.querySelector('#f-exp-rate-tag');
        const rateManualEl = el.querySelector('#f-exp-rate-manual');
        const twdPreview = el.querySelector('#f-exp-twd-preview');
        const payerGroup = el.querySelector('#f-exp-payer-group');
        const payerEl = el.querySelector('#f-exp-payer');
        const memLabel = el.querySelector('#f-exp-members-label');
        const modeHint = el.querySelector('#f-exp-mode-hint');
        const customCheck = el.querySelector('#f-exp-custom-split');
        const customLabel = el.querySelector('#f-exp-custom-label');
        const customBox = el.querySelector('#f-exp-custom-box');

        el.querySelectorAll('[data-exp-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            category = btn.dataset.expCat;
            el.querySelectorAll('[data-exp-cat]').forEach((b) => {
              b.classList.toggle('active', b.dataset.expCat === category);
            });
          });
        });

        const getEffectiveRate = () => {
          if (currency === 'TWD') return 1;
          const manual = parseNumberClean(rateManualEl.value);
          return Number.isFinite(manual) && manual > 0 ? manual : rate;
        };

        const updatePreview = () => {
          const r = getEffectiveRate();
          const a = parseNumberClean(amtEl.value);
          rateBox.hidden = currency === 'TWD';
          rateText.textContent = `匯率：1 ${currency} = ${r} TWD`;
          const twd = Number.isFinite(a) && a > 0 ? round2(a * r) : 0;
          if (splitMode === 'separate' && !isCustomSplit && selectedIds.length > 1) {
            twdPreview.textContent = `每人 ≈ TWD ${formatMoney(twd)}（共 ${selectedIds.length} 筆，合計 TWD ${formatMoney(round2(twd * selectedIds.length))}）`;
          } else {
            twdPreview.textContent = `換算金額：TWD ${formatMoney(twd)}`;
          }

          if (modeHint) {
            if (splitMode === 'separate' && selectedIds.length > 1) {
              modeHint.hidden = false;
              modeHint.textContent = !isCustomSplit && Number.isFinite(a) && a > 0
                ? `將依所選 ${selectedIds.length} 位成員各自建立 1 筆支出（合計 ${currency} ${formatOrigAmount(round2(a * selectedIds.length), currency)}）`
                : `將依所選 ${selectedIds.length} 位成員各自建立 1 筆支出`;
            } else if (splitMode === 'separate' && selectedIds.length === 1) {
              modeHint.hidden = false;
              modeHint.textContent = `僅記錄「${getMemberName(trip, selectedIds[0])}」的個人自付支出（不計入互相欠款）`;
            } else {
              modeHint.hidden = true;
              modeHint.textContent = '';
            }
          }
        };

        const refreshCustomSplitInputs = () => {
          customBox.hidden = !isCustomSplit;
          if (!isCustomSplit) return;
          if (selectedIds.length === 0) {
            customBox.innerHTML = '<div class="caption">請先點選至少一位成員</div>';
            return;
          }
          customBox.innerHTML = selectedIds.map((mid) => `
            <div class="custom-split-row">
              <span class="custom-split-name">${escapeHtml(getMemberName(trip, mid))}</span>
              <input class="custom-split-input" type="number" inputmode="decimal" step="any" min="0" data-custom-amt="${mid}" placeholder="${escapeHtml(currency)} 金額" value="${escapeHtml(customAmounts[mid] || '')}" />
            </div>
          `).join('') + `<div class="caption" id="f-custom-sum-hint" style="margin-top:4px;text-align:right;"></div>`;

          const updateCustomSum = () => {
            let sum = 0;
            customBox.querySelectorAll('[data-custom-amt]').forEach((inp) => {
              customAmounts[inp.dataset.customAmt] = inp.value;
              const v = parseNumberClean(inp.value);
              if (Number.isFinite(v) && v > 0) sum += v;
            });
            const hint = customBox.querySelector('#f-custom-sum-hint');
            if (!hint) return;
            const totalEntered = parseNumberClean(amtEl.value);
            if (splitMode === 'separate') {
              hint.textContent = `合計 ${currency} ${formatOrigAmount(sum, currency)}（將分別建立 ${selectedIds.length} 筆）`;
            } else if (Number.isFinite(totalEntered) && totalEntered > 0) {
              const diff = round2(totalEntered - sum);
              hint.textContent = Math.abs(diff) < 0.01
                ? `自訂合計已相符（${currency} ${formatOrigAmount(sum, currency)}）`
                : `目前自訂合計 ${currency} ${formatOrigAmount(sum, currency)}，與總金額差 ${diff > 0 ? '+' : ''}${diff}`;
            } else {
              hint.textContent = `自訂合計：${currency} ${formatOrigAmount(sum, currency)}`;
            }
          };

          customBox.querySelectorAll('[data-custom-amt]').forEach((inp) => {
            inp.addEventListener('input', updateCustomSum);
          });
          updateCustomSum();
        };

        const syncModeUi = () => {
          el.querySelectorAll('[data-exp-mode]').forEach((b) => {
            b.classList.toggle('active', b.dataset.expMode === splitMode);
          });
          payerGroup.hidden = splitMode === 'separate';
          if (splitMode === 'split') {
            memLabel.textContent = '幫誰買 / 誰要分攤';
            customLabel.textContent = '每個人金額不一樣（自訂分攤）';
          } else if (splitMode === 'behalf') {
            memLabel.textContent = '幫誰代付（可單選或多選）';
            customLabel.textContent = '每個人代付金額不一樣（自訂）';
          } else {
            memLabel.textContent = selectedIds.length > 1
              ? '哪些成員各付各的（將自動建立各自支出）'
              : '誰的各自支出（各付各的）';
            customLabel.textContent = '每個人自己付的金額不一樣';
          }
          el.querySelectorAll('[data-split-member]').forEach((b) => {
            b.classList.toggle('active', selectedIds.includes(b.dataset.splitMember));
          });
          refreshCustomSplitInputs();
          updatePreview();
        };

        const loadLiveRate = async (code) => {
          if (code === 'TWD') {
            rate = 1;
            rateTag = '基準幣';
            rateTagEl.textContent = rateTag;
            updatePreview();
            return;
          }
          rateTagEl.textContent = '更新匯率中...';
          const info = await getLiveFxRateToTwd(code);
          if (currency !== code) return;
          rate = info.rate;
          rateTag = info.label;
          rateTagEl.textContent = rateTag;
          updatePreview();
        };

        curEl.addEventListener('change', () => {
          currency = curEl.value;
          rateManualEl.value = '';
          loadLiveRate(currency);
          refreshCustomSplitInputs();
        });
        amtEl.addEventListener('input', () => {
          updatePreview();
          if (isCustomSplit) refreshCustomSplitInputs();
        });
        rateManualEl.addEventListener('input', updatePreview);
        payerEl.addEventListener('change', () => {
          payerId = payerEl.value;
          if (splitMode === 'behalf' && trip.members.length > 1) {
            const others = trip.members.filter((m) => m.id !== payerId).map((m) => m.id);
            if (others.length > 0) selectedIds = [others[0]];
            syncModeUi();
          }
        });

        el.querySelectorAll('[data-exp-mode]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const prevMode = splitMode;
            splitMode = btn.dataset.expMode;
            if (splitMode === 'behalf' && trip.members.length > 1) {
              const others = trip.members.filter((m) => m.id !== payerId).map((m) => m.id);
              selectedIds = others.length > 0 ? [others[0]] : [payerId];
            } else if (splitMode === 'split') {
              if (selectedIds.length === 0 || (prevMode === 'separate' && selectedIds.length <= 1 && trip.members.length > 1)) {
                selectedIds = trip.members.map((m) => m.id);
              }
            } else if (splitMode === 'separate') {
              if (selectedIds.length === 0) selectedIds = [payerId];
            }
            syncModeUi();
          });
        });

        el.querySelectorAll('[data-split-member]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const mid = btn.dataset.splitMember;
            if (selectedIds.includes(mid)) {
              selectedIds = selectedIds.filter((x) => x !== mid);
            } else {
              selectedIds = [...selectedIds, mid];
            }
            syncModeUi();
          });
        });

        customCheck.addEventListener('change', () => {
          isCustomSplit = customCheck.checked;
          refreshCustomSplitInputs();
          updatePreview();
        });

        const delBtn = el.querySelector('#btn-del-expense');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            if (!confirm('確定要刪除這筆記帳紀錄嗎？')) return;
            trip.expenses = trip.expenses.filter((x) => x.id !== existing.id);
            saveState();
            showToast('已刪除記帳紀錄');
            const cancelBtn = el.querySelector('#modal-cancel');
            if (cancelBtn) cancelBtn.click();
            render();
          });
        }

        syncModeUi();
        if (!isEdit && currency !== 'TWD') {
          loadLiveRate(currency);
        }
      },
      onConfirm(el) {
        const effRate = currency === 'TWD'
          ? 1
          : (() => {
              const m = parseNumberClean(el.querySelector('#f-exp-rate-manual').value);
              return Number.isFinite(m) && m > 0 ? m : rate;
            })();
        const title = el.querySelector('#f-exp-title').value.trim();
        const note = el.querySelector('#f-exp-note').value.trim();
        const dateTime = el.querySelector('#f-exp-dt').value || formatNowLocalDateTime();
        const stopTitle = el.querySelector('#f-exp-stop').value || '';

        if (selectedIds.length === 0) {
          showToast('請至少選擇一位成員');
          return false;
        }

        // 各付各的（新增或編輯皆支援：單人更新原筆，多人依所選成員各自建立支出）
        if (splitMode === 'separate') {
          const created = [];
          const srcLabel = existing ? (existing.source || '手動') : '手動';
          if (isCustomSplit) {
            for (const mid of selectedIds) {
              const mAmt = parseNumberClean(customAmounts[mid]);
              if (!Number.isFinite(mAmt) || mAmt <= 0) {
                showToast(`請填寫「${getMemberName(trip, mid)}」的正確金額`);
                return false;
              }
              const twd = round2(mAmt * effRate);
              created.push({
                id: isEdit && selectedIds.length === 1 ? existing.id : uid(),
                dateTime,
                title,
                category,
                note,
                payerId: mid,
                amount: mAmt,
                currency,
                rate: effRate,
                twdAmount: twd,
                splitMode: 'separate',
                isCustomSplit: false,
                splits: [{ memberId: mid, twdAmount: twd }],
                stopTitle,
                source: srcLabel,
              });
            }
          } else {
            const perAmt = parseNumberClean(el.querySelector('#f-exp-amt').value);
            if (!Number.isFinite(perAmt) || perAmt <= 0) {
              showToast(selectedIds.length > 1 ? '請輸入每人金額' : '請輸入正確的消費金額');
              return false;
            }
            const perTwd = round2(perAmt * effRate);
            selectedIds.forEach((mid) => {
              created.push({
                id: isEdit && selectedIds.length === 1 ? existing.id : uid(),
                dateTime,
                title,
                category,
                note,
                payerId: mid,
                amount: perAmt,
                currency,
                rate: effRate,
                twdAmount: perTwd,
                splitMode: 'separate',
                isCustomSplit: false,
                splits: [{ memberId: mid, twdAmount: perTwd }],
                stopTitle,
                source: srcLabel,
              });
            });
          }

          if (isEdit) {
            const idx = trip.expenses.findIndex((x) => x.id === existing.id);
            if (idx >= 0) trip.expenses.splice(idx, 1, ...created);
            else trip.expenses.push(...created);
            showToast(created.length > 1 ? `已更新為 ${created.length} 筆「各付各的」記帳紀錄` : '已更新記帳紀錄');
          } else {
            trip.expenses.push(...created);
            showToast(created.length > 1 ? `已新增 ${created.length} 筆「各付各的」記帳紀錄` : '已加入記帳紀錄');
          }
          saveState();
          render();
          return true;
        }

        // 一起分攤 / 幫人代付
        let amount = parseNumberClean(el.querySelector('#f-exp-amt').value);
        let splits = [];
        if (isCustomSplit) {
          const customVals = [];
          let sumOrig = 0;
          for (const mid of selectedIds) {
            const v = parseNumberClean(customAmounts[mid]);
            if (!Number.isFinite(v) || v < 0) {
              showToast(`請輸入「${getMemberName(trip, mid)}」的自訂金額`);
              return false;
            }
            customVals.push({ memberId: mid, orig: v });
            sumOrig += v;
          }
          if (sumOrig <= 0) {
            showToast('自訂金額合計必須大於 0');
            return false;
          }
          if (!Number.isFinite(amount) || amount <= 0) {
            amount = round2(sumOrig);
          } else if (Math.abs(amount - sumOrig) > 0.05) {
            showToast(`自訂金額合計（${round2(sumOrig)}）與總金額（${amount}）不一致`);
            return false;
          }
          const totalTwd = round2(amount * effRate);
          let accTwd = 0;
          splits = customVals.map((cv, idx) => {
            const t = idx === customVals.length - 1 ? round2(totalTwd - accTwd) : round2(cv.orig * effRate);
            accTwd = round2(accTwd + t);
            return { memberId: cv.memberId, twdAmount: t };
          }).filter((s) => s.twdAmount > 0);
        } else {
          if (!Number.isFinite(amount) || amount <= 0) {
            showToast('請輸入正確的消費金額');
            return false;
          }
          const totalTwd = round2(amount * effRate);
          splits = distributeEqualTwd(totalTwd, selectedIds);
        }

        const totalTwd = round2(amount * effRate);
        const finalSplitMode =
          splits.length === 1 && splits[0].memberId === payerId
            ? 'separate'
            : !splits.some((s) => s.memberId === payerId)
              ? 'behalf'
              : 'split';

        const record = {
          id: existing ? existing.id : uid(),
          dateTime,
          title,
          category,
          note,
          payerId,
          amount,
          currency,
          rate: effRate,
          twdAmount: totalTwd,
          splitMode: finalSplitMode,
          isCustomSplit: splits.length > 1 ? isCustomSplit : false,
          splits,
          stopTitle,
          source: existing ? (existing.source || '手動') : '手動',
        };

        if (isEdit) {
          const idx = trip.expenses.findIndex((x) => x.id === existing.id);
          if (idx >= 0) trip.expenses[idx] = record;
          showToast('已更新記帳紀錄');
        } else {
          trip.expenses.push(record);
          showToast('已加入記帳紀錄');
        }
        saveState();
        render();
        return true;
      },
    });
  }

  // ─── 3C-2. 行程待辦事項 (TripTodoView) ───
  function ensureTripTodos(trip) {
    if (!Array.isArray(trip.todos)) {
      if (!trip.todosInitialized) {
        trip.todos = DEFAULT_TRIP_TODOS.map((item) => ({
          id: uid(),
          title: item.title,
          tag: item.tag || '行前準備',
          starred: Boolean(item.starred),
          dueDate: '',
          note: item.note || '',
          done: false,
          createdAt: new Date().toISOString(),
        }));
        trip.todosInitialized = true;
        saveState();
      } else {
        trip.todos = [];
      }
    } else if (!trip.todosInitialized) {
      trip.todosInitialized = true;
    }
    trip.todos.forEach((t) => {
      if (!t.id) t.id = uid();
      if (typeof t.done !== 'boolean') t.done = Boolean(t.done);
      if (typeof t.starred !== 'boolean') t.starred = Boolean(t.starred);
      if (typeof t.tag !== 'string') t.tag = '';
      if (typeof t.dueDate !== 'string') t.dueDate = '';
      if (typeof t.note !== 'string') t.note = '';
    });
  }

  function getTodoTagColor(tagKey) {
    const found = TODO_TAGS.find((t) => t.key === tagKey);
    return found ? found.color : '#8E8880';
  }

  function formatTodoDueBadge(dueYmd, isDone) {
    if (!dueYmd) return null;
    const today = toYMD(new Date());
    const diff = diffDaysYMD(today, dueYmd);
    if (isDone) return { text: formatMD(dueYmd), cls: '' };
    if (diff < 0) return { text: `${formatMD(dueYmd)}（已逾期 ${Math.abs(diff)} 天）`, cls: 'overdue' };
    if (diff === 0) return { text: `${formatMD(dueYmd)}（今天）`, cls: 'soon' };
    if (diff <= 3) return { text: `${formatMD(dueYmd)}（剩 ${diff} 天）`, cls: 'soon' };
    return { text: formatMD(dueYmd), cls: '' };
  }

  function renderTripTodo(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }
    ensureTripTodos(trip);

    const filter = sub.filter || 'all'; // 'all' | 'undone' | 'starred' | 'done'
    let mode = sub.mode || 'normal'; // 'normal' | 'reorder' | 'select'
    const showDone = sub.showDone !== false;
    if (!(sub.selectedTodoIds instanceof Set)) {
      sub.selectedTodoIds = new Set();
    }

    const totalCount = trip.todos.length;
    const doneCount = trip.todos.filter((t) => t.done).length;
    const undoneCount = totalCount - doneCount;
    const starredCount = trip.todos.filter((t) => t.starred && !t.done).length;
    const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    const filteredTodos = trip.todos.filter((t) => {
      if (filter === 'undone') return !t.done;
      if (filter === 'done') return t.done;
      if (filter === 'starred') return t.starred;
      return true;
    });

    if (filteredTodos.length === 0 && mode !== 'normal') {
      mode = 'normal';
      sub.mode = 'normal';
      sub.selectedTodoIds.clear();
    }

    const visibleIds = filteredTodos.map((t) => t.id);
    const visibleIdSet = new Set(visibleIds);
    [...sub.selectedTodoIds].forEach((id) => {
      if (!visibleIdSet.has(id)) sub.selectedTodoIds.delete(id);
    });

    const selectedCount = sub.selectedTodoIds.size;
    const allSelected = visibleIds.length > 0 && selectedCount === visibleIds.length;
    const selectedItems = filteredTodos.filter((t) => sub.selectedTodoIds.has(t.id));
    const allSelectedDone = selectedItems.length > 0 && selectedItems.every((t) => t.done);

    const existingTitleSet = new Set(trip.todos.map((t) => String(t.title || '').trim()));
    const missingPresetsCount = DEFAULT_TRIP_TODOS.filter((p) => !existingTitleSet.has(p.title)).length;

    const renderTodoItemHtml = (item, idxInGroup, groupLen) => {
      const isSelected = sub.selectedTodoIds.has(item.id);
      const dueBadge = formatTodoDueBadge(item.dueDate, item.done);
      const tagColor = item.tag ? getTodoTagColor(item.tag) : '';

      if (mode === 'select') {
        return `
          <button type="button" class="todo-item-card ${item.done ? 'done' : ''} ${isSelected ? 'selected' : ''}" data-todo-select="${item.id}">
            ${iconHtml(isSelected ? 'checkCircle' : 'circle', 'expense-check')}
            <div class="todo-body-btn">
              <div class="todo-title">${escapeHtml(item.title)}</div>
              ${item.note ? `<div class="todo-note-preview">${escapeHtml(item.note)}</div>` : ''}
              ${item.tag || dueBadge || item.starred ? `
                <div class="todo-meta-row">
                  ${item.tag ? `<span class="todo-tag-pill"><span class="expense-cat-dot" style="background:${tagColor};"></span><span>${escapeHtml(item.tag)}</span></span>` : ''}
                  ${dueBadge ? `<span class="todo-due-chip ${dueBadge.cls}">${iconHtml('calendar')}<span>${escapeHtml(dueBadge.text)}</span></span>` : ''}
                  ${item.starred ? `<span class="todo-tag-pill" style="color:#C9963B;">★ 重要</span>` : ''}
                </div>
              ` : ''}
            </div>
          </button>
        `;
      }

      if (mode === 'reorder') {
        return `
          <div class="todo-item-card ${item.done ? 'done' : ''}" data-todo-id="${item.id}">
            <span class="todo-drag-handle" data-todo-drag="${item.id}" aria-label="拖曳排序" title="按住拖曳調整順序">${iconHtml('grip')}</span>
            <div class="todo-body-btn">
              <div class="todo-title">${escapeHtml(item.title)}</div>
              ${item.tag || dueBadge ? `
                <div class="todo-meta-row">
                  ${item.tag ? `<span class="todo-tag-pill"><span class="expense-cat-dot" style="background:${tagColor};"></span><span>${escapeHtml(item.tag)}</span></span>` : ''}
                  ${dueBadge ? `<span class="todo-due-chip ${dueBadge.cls}">${iconHtml('calendar')}<span>${escapeHtml(dueBadge.text)}</span></span>` : ''}
                </div>
              ` : ''}
            </div>
            <div class="todo-reorder-controls">
              <button type="button" class="todo-move-btn" data-todo-up="${item.id}" aria-label="上移" ${idxInGroup === 0 ? 'disabled' : ''}>${iconHtml('chevronUp')}</button>
              <button type="button" class="todo-move-btn" data-todo-down="${item.id}" aria-label="下移" ${idxInGroup === groupLen - 1 ? 'disabled' : ''}>${iconHtml('chevronDown')}</button>
            </div>
          </div>
        `;
      }

      return `
        <div class="todo-item-card ${item.done ? 'done' : ''}" data-todo-id="${item.id}">
          <button type="button" class="todo-check-btn ${item.done ? 'checked' : ''}" data-todo-toggle="${item.id}" aria-label="${item.done ? '標記為未完成' : '標記為已完成'}">
            ${iconHtml(item.done ? 'checkCircle' : 'circle')}
          </button>
          <button type="button" class="todo-body-btn" data-todo-edit="${item.id}">
            <div class="todo-title">${escapeHtml(item.title)}</div>
            ${item.note ? `<div class="todo-note-preview">${escapeHtml(item.note)}</div>` : ''}
            ${item.tag || dueBadge ? `
              <div class="todo-meta-row">
                ${item.tag ? `<span class="todo-tag-pill"><span class="expense-cat-dot" style="background:${tagColor};"></span><span>${escapeHtml(item.tag)}</span></span>` : ''}
                ${dueBadge ? `<span class="todo-due-chip ${dueBadge.cls}">${iconHtml('calendar')}<span>${escapeHtml(dueBadge.text)}</span></span>` : ''}
              </div>
            ` : ''}
          </button>
          <button type="button" class="todo-star-btn ${item.starred ? 'starred' : ''}" data-todo-star="${item.id}" aria-label="${item.starred ? '取消重要標記' : '標記為重要'}">
            ${iconHtml(item.starred ? 'starFill' : 'star')}
          </button>
        </div>
      `;
    };

    let listHtml = '';
    if (filteredTodos.length === 0) {
      const emptyMsg =
        filter === 'done' ? '目前還沒有已完成的待辦事項。' :
        filter === 'undone' ? '太棒了！所有待辦事項都已完成。' :
        filter === 'starred' ? '目前沒有標記為「重要」的待辦事項。' :
        '目前沒有待辦事項，可從上方快速新增或點下方補齊常見行前待辦。';
      listHtml = `
        <div class="info-card" style="text-align:center;">
          <div style="font-size:15px;font-weight:650;">${filter === 'undone' && totalCount > 0 ? '全部完成' : '尚無項目'}</div>
          <div class="caption" style="margin-top:6px;">${emptyMsg}</div>
        </div>
      `;
    } else if (mode === 'normal' && filter === 'all') {
      const undoneList = filteredTodos.filter((t) => !t.done);
      const doneList = filteredTodos.filter((t) => t.done);
      listHtml = `
        ${undoneList.length > 0 ? `
          <div class="todo-list">
            ${undoneList.map((item, idx) => renderTodoItemHtml(item, idx, undoneList.length)).join('')}
          </div>
        ` : `
          <div class="info-card" style="text-align:center;padding:14px;">
            <div style="font-size:14.5px;font-weight:650;">全部待辦事項皆已完成</div>
            <div class="caption" style="margin-top:3px;">可以安心出發囉！</div>
          </div>
        `}
        ${doneList.length > 0 ? `
          <div class="todo-done-section">
            <button type="button" class="todo-done-toggle" id="btn-todo-toggle-done">
              <span>已完成（${doneList.length}）</span>
              ${iconHtml(showDone ? 'chevronUp' : 'chevronDown')}
            </button>
            ${showDone ? `
              <div class="todo-list">
                ${doneList.map((item, idx) => renderTodoItemHtml(item, idx, doneList.length)).join('')}
              </div>
            ` : ''}
          </div>
        ` : ''}
      `;
    } else {
      listHtml = `
        ${mode === 'reorder' ? '<div class="caption" style="padding:0 2px;">按住左側 ⋮⋮ 把手上下拖曳，或點擊右側 ▲▼ 調整排列順序。</div>' : ''}
        <div class="todo-list" id="todo-sortable-list">
          ${filteredTodos.map((item, idx) => renderTodoItemHtml(item, idx, filteredTodos.length)).join('')}
        </div>
      `;
    }

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(trip.title)} 待辦</div>
          <button type="button" class="sub-nav-action" id="btn-todo-open-add">+ 新增</button>
        </header>

        <div class="trip-sub-pad">
          <section class="todo-summary-card">
            <div class="todo-summary-top">
              <div class="todo-summary-title">完成進度：${doneCount} / ${totalCount} 項</div>
              <div class="todo-summary-pct">${pct}%</div>
            </div>
            <div class="todo-progress-track">
              <div class="todo-progress-fill" style="width:${pct}%;"></div>
            </div>
          </section>

          <div class="todo-quick-add">
            <input class="form-input" id="todo-quick-input" placeholder="快速新增待辦事項..." />
            <button type="button" class="todo-quick-add-btn" id="btn-todo-quick-add">${iconHtml('plus')}<span>加入</span></button>
          </div>

          <div class="todo-toolbar">
            <div class="todo-filter-pills" role="group" aria-label="待辦篩選">
              <button type="button" class="ledger-cat-chip ${filter === 'all' ? 'active' : ''}" data-todo-filter="all">全部 (${totalCount})</button>
              <button type="button" class="ledger-cat-chip ${filter === 'undone' ? 'active' : ''}" data-todo-filter="undone">未完成 (${undoneCount})</button>
              <button type="button" class="ledger-cat-chip ${filter === 'starred' ? 'active' : ''}" data-todo-filter="starred">★ 重要${starredCount > 0 ? ` (${starredCount})` : ''}</button>
              <button type="button" class="ledger-cat-chip ${filter === 'done' ? 'active' : ''}" data-todo-filter="done">已完成 (${doneCount})</button>
            </div>
            ${filteredTodos.length > 0 ? `
              <div class="todo-mode-btns">
                <button type="button" class="pill-action-btn ${mode === 'reorder' ? 'primary' : ''}" id="btn-todo-mode-reorder">
                  ${mode === 'reorder' ? '完成排序' : `${iconHtml('chevronsUpDown')}<span>排序</span>`}
                </button>
                <button type="button" class="pill-action-btn ${mode === 'select' ? 'primary' : ''}" id="btn-todo-mode-select">
                  ${mode === 'select' ? '完成' : `${iconHtml('trash')}<span>多選</span>`}
                </button>
              </div>
            ` : ''}
          </div>

          ${mode === 'select' ? `
            <div class="ledger-select-bar">
              <div class="ledger-select-left">
                <button type="button" class="pill-action-btn" id="btn-todo-select-all">${allSelected ? '取消全選' : '全選'}</button>
                <span class="ledger-select-count">已選 ${selectedCount} 筆</span>
              </div>
              <div class="todo-select-actions">
                <button type="button" class="pill-action-btn" id="btn-todo-batch-done" ${selectedCount === 0 ? 'disabled' : ''}>
                  ${allSelectedDone ? '取消完成' : '標記完成'}
                </button>
                <button type="button" class="pill-action-btn danger" id="btn-todo-batch-del" ${selectedCount === 0 ? 'disabled' : ''}>
                  ${iconHtml('trash')}<span>刪除${selectedCount > 0 ? ` (${selectedCount})` : ''}</span>
                </button>
              </div>
            </div>
          ` : ''}

          ${listHtml}

          ${mode === 'normal' ? `
            <div class="todo-footer-actions">
              ${doneCount > 0 ? `<button type="button" class="pill-action-btn danger" id="btn-todo-clear-done">${iconHtml('trash')}<span>清除已完成 (${doneCount})</span></button>` : ''}
              ${missingPresetsCount > 0 ? `<button type="button" class="pill-action-btn" id="btn-todo-restore-presets">${iconHtml('plus')}<span>補齊常見行前待辦 (+${missingPresetsCount})</span></button>` : ''}
            </div>
          ` : ''}
        </div>
      </div>
    `;

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-todo-open-add').addEventListener('click', () => openTodoModal(trip, null));

    const quickInput = document.getElementById('todo-quick-input');
    const doQuickAdd = () => {
      const title = quickInput.value.trim();
      if (!title) {
        showToast('請輸入待辦事項內容');
        quickInput.focus();
        return;
      }
      trip.todos.unshift({
        id: uid(),
        title,
        tag: '行前準備',
        starred: filter === 'starred',
        dueDate: '',
        note: '',
        done: false,
        createdAt: new Date().toISOString(),
      });
      if (sub.filter === 'done') sub.filter = 'all';
      saveState();
      showToast('已新增待辦事項');
      render();
    };
    document.getElementById('btn-todo-quick-add').addEventListener('click', doQuickAdd);
    quickInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doQuickAdd();
    });

    root.querySelectorAll('[data-todo-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sub.filter = btn.dataset.todoFilter;
        sub.selectedTodoIds.clear();
        render();
      });
    });

    const reorderBtn = document.getElementById('btn-todo-mode-reorder');
    if (reorderBtn) {
      reorderBtn.addEventListener('click', () => {
        sub.mode = sub.mode === 'reorder' ? 'normal' : 'reorder';
        sub.selectedTodoIds.clear();
        render();
      });
    }

    const selectBtn = document.getElementById('btn-todo-mode-select');
    if (selectBtn) {
      selectBtn.addEventListener('click', () => {
        sub.mode = sub.mode === 'select' ? 'normal' : 'select';
        sub.selectedTodoIds.clear();
        render();
      });
    }

    const toggleDoneBtn = document.getElementById('btn-todo-toggle-done');
    if (toggleDoneBtn) {
      toggleDoneBtn.addEventListener('click', () => {
        sub.showDone = !showDone;
        render();
      });
    }

    if (mode === 'normal') {
      root.querySelectorAll('[data-todo-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = trip.todos.find((t) => t.id === btn.dataset.todoToggle);
          if (!item) return;
          item.done = !item.done;
          saveState();
          render();
        });
      });

      root.querySelectorAll('[data-todo-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = trip.todos.find((t) => t.id === btn.dataset.todoEdit);
          if (item) openTodoModal(trip, item);
        });
      });

      root.querySelectorAll('[data-todo-star]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = trip.todos.find((t) => t.id === btn.dataset.todoStar);
          if (!item) return;
          item.starred = !item.starred;
          saveState();
          render();
        });
      });

      const clearDoneBtn = document.getElementById('btn-todo-clear-done');
      if (clearDoneBtn) {
        clearDoneBtn.addEventListener('click', () => {
          if (!confirm(`確定要清除所有已完成的 ${doneCount} 筆待辦事項嗎？`)) return;
          trip.todos = trip.todos.filter((t) => !t.done);
          saveState();
          showToast(`已清除 ${doneCount} 筆已完成待辦`);
          render();
        });
      }

      const restoreBtn = document.getElementById('btn-todo-restore-presets');
      if (restoreBtn) {
        restoreBtn.addEventListener('click', () => {
          const curTitles = new Set(trip.todos.map((t) => String(t.title || '').trim()));
          const toAdd = DEFAULT_TRIP_TODOS.filter((p) => !curTitles.has(p.title)).map((p) => ({
            id: uid(),
            title: p.title,
            tag: p.tag || '行前準備',
            starred: Boolean(p.starred),
            dueDate: '',
            note: p.note || '',
            done: false,
            createdAt: new Date().toISOString(),
          }));
          if (toAdd.length === 0) return;
          trip.todos.push(...toAdd);
          saveState();
          showToast(`已補齊 ${toAdd.length} 項常見行前待辦`);
          render();
        });
      }
    } else if (mode === 'select') {
      root.querySelectorAll('[data-todo-select]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.todoSelect;
          if (sub.selectedTodoIds.has(id)) sub.selectedTodoIds.delete(id);
          else sub.selectedTodoIds.add(id);
          render();
        });
      });

      const selAllBtn = document.getElementById('btn-todo-select-all');
      if (selAllBtn) {
        selAllBtn.addEventListener('click', () => {
          if (sub.selectedTodoIds.size === visibleIds.length) {
            sub.selectedTodoIds.clear();
          } else {
            visibleIds.forEach((id) => sub.selectedTodoIds.add(id));
          }
          render();
        });
      }

      const batchDoneBtn = document.getElementById('btn-todo-batch-done');
      if (batchDoneBtn) {
        batchDoneBtn.addEventListener('click', () => {
          if (sub.selectedTodoIds.size === 0) return;
          const nextDone = !allSelectedDone;
          trip.todos.forEach((t) => {
            if (sub.selectedTodoIds.has(t.id)) t.done = nextDone;
          });
          const cnt = sub.selectedTodoIds.size;
          saveState();
          sub.selectedTodoIds.clear();
          sub.mode = 'normal';
          showToast(nextDone ? `已將 ${cnt} 筆標記為完成` : `已將 ${cnt} 筆取消完成`);
          render();
        });
      }

      const batchDelBtn = document.getElementById('btn-todo-batch-del');
      if (batchDelBtn) {
        batchDelBtn.addEventListener('click', () => {
          const cnt = sub.selectedTodoIds.size;
          if (cnt === 0) return;
          if (!confirm(`確定要刪除選取的 ${cnt} 筆待辦事項嗎？`)) return;
          trip.todos = trip.todos.filter((t) => !sub.selectedTodoIds.has(t.id));
          saveState();
          sub.selectedTodoIds.clear();
          sub.mode = 'normal';
          showToast(`已刪除 ${cnt} 筆待辦事項`);
          render();
        });
      }
    } else if (mode === 'reorder') {
      const moveVisibleTodo = (todoId, delta) => {
        const visIdx = visibleIds.indexOf(todoId);
        const targetVisIdx = visIdx + delta;
        if (visIdx < 0 || targetVisIdx < 0 || targetVisIdx >= visibleIds.length) return;
        const targetId = visibleIds[targetVisIdx];
        const aIdx = trip.todos.findIndex((t) => t.id === todoId);
        const bIdx = trip.todos.findIndex((t) => t.id === targetId);
        if (aIdx < 0 || bIdx < 0) return;
        const [moved] = trip.todos.splice(aIdx, 1);
        const insertAt = trip.todos.findIndex((t) => t.id === targetId);
        trip.todos.splice(delta > 0 ? insertAt + 1 : insertAt, 0, moved);
        saveState();
        render();
      };

      root.querySelectorAll('[data-todo-up]').forEach((btn) => {
        btn.addEventListener('click', () => moveVisibleTodo(btn.dataset.todoUp, -1));
      });
      root.querySelectorAll('[data-todo-down]').forEach((btn) => {
        btn.addEventListener('click', () => moveVisibleTodo(btn.dataset.todoDown, 1));
      });

      // 觸控與滑鼠拖曳排序（Pointer Events，iOS Safari 穩定可用）
      const listEl = document.getElementById('todo-sortable-list');
      if (listEl) {
        listEl.querySelectorAll('[data-todo-drag]').forEach((handle) => {
          handle.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            const dragId = handle.dataset.todoDrag;
            const dragCard = handle.closest('.todo-item-card');
            if (!dragCard) return;
            dragCard.classList.add('dragging');
            let targetId = dragId;
            let insertAfter = false;

            const cards = [...listEl.querySelectorAll('.todo-item-card[data-todo-id]')];
            const onMove = (ev) => {
              const y = ev.clientY;
              cards.forEach((c) => c.classList.remove('drag-over'));
              for (const card of cards) {
                const rect = card.getBoundingClientRect();
                if (y >= rect.top && y <= rect.bottom) {
                  targetId = card.dataset.todoId;
                  insertAfter = y > rect.top + rect.height / 2;
                  if (targetId !== dragId) card.classList.add('drag-over');
                  break;
                }
              }
            };
            const finishDrag = () => {
              window.removeEventListener('pointermove', onMove);
              window.removeEventListener('pointerup', finishDrag);
              window.removeEventListener('pointercancel', finishDrag);
              dragCard.classList.remove('dragging');
              cards.forEach((c) => c.classList.remove('drag-over'));
              if (targetId && targetId !== dragId) {
                const fromIdx = trip.todos.findIndex((t) => t.id === dragId);
                if (fromIdx >= 0) {
                  const [moved] = trip.todos.splice(fromIdx, 1);
                  const toIdx = trip.todos.findIndex((t) => t.id === targetId);
                  if (toIdx >= 0) {
                    trip.todos.splice(insertAfter ? toIdx + 1 : toIdx, 0, moved);
                  } else {
                    trip.todos.push(moved);
                  }
                  saveState();
                  render();
                }
              }
            };
            window.addEventListener('pointermove', onMove);
            window.addEventListener('pointerup', finishDrag);
            window.addEventListener('pointercancel', finishDrag);
          });
        });
      }
    }
  }

  function openTodoModal(trip, existing) {
    ensureTripTodos(trip);
    const isEdit = Boolean(existing);
    let selectedTag = existing ? (existing.tag || '') : '行前準備';
    let starred = existing ? Boolean(existing.starred) : false;

    openModal({
      title: isEdit ? '編輯待辦事項' : '新增待辦事項',
      confirmText: isEdit ? '儲存' : '加入',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="f-todo-title">待辦內容</label>
          <input class="form-input" id="f-todo-title" placeholder="例：確認護照效期、預約機場接送" value="${escapeHtml(existing ? existing.title || '' : '')}" />
        </div>

        <div class="form-group">
          <label class="form-label">分類標籤</label>
          <div class="member-chips-row" id="f-todo-tags">
            ${TODO_TAGS.map((t) => `
              <button type="button" class="member-chip ${selectedTag === t.key ? 'active' : ''}" data-todo-tag="${escapeHtml(t.key)}">
                ${escapeHtml(t.key)}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-todo-due">預計完成日期（選填）</label>
          <div style="display:flex;gap:8px;align-items:center;">
            <input class="form-input" type="date" id="f-todo-due" value="${escapeHtml(existing ? existing.dueDate || '' : '')}" style="flex:1;" />
            <button type="button" class="pill-action-btn" id="btn-todo-clear-due" ${existing && existing.dueDate ? '' : 'hidden'}>清除</button>
          </div>
        </div>

        <label class="check-toggle-row">
          <input type="checkbox" id="f-todo-starred" ${starred ? 'checked' : ''} />
          <span>標記為重要事項（★）</span>
        </label>

        <div class="form-group">
          <label class="form-label" for="f-todo-note">備註（選填）</label>
          <textarea class="form-textarea" id="f-todo-note" placeholder="例：訂房代號、網站連結、注意事項...">${escapeHtml(existing ? existing.note || '' : '')}</textarea>
        </div>

        ${isEdit ? `
          <div style="margin-top:6px;">
            <button type="button" class="pill-action-btn danger" id="btn-del-todo" style="width:100%;">${iconHtml('trash')}<span>刪除此待辦事項</span></button>
          </div>
        ` : ''}
      `,
      onMount(el) {
        el.querySelectorAll('[data-todo-tag]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const val = btn.dataset.todoTag;
            selectedTag = selectedTag === val ? '' : val;
            el.querySelectorAll('[data-todo-tag]').forEach((b) => {
              b.classList.toggle('active', b.dataset.todoTag === selectedTag);
            });
          });
        });

        const dueEl = el.querySelector('#f-todo-due');
        const clearDueBtn = el.querySelector('#btn-todo-clear-due');
        if (dueEl && clearDueBtn) {
          dueEl.addEventListener('input', () => {
            clearDueBtn.hidden = !dueEl.value;
          });
          clearDueBtn.addEventListener('click', () => {
            dueEl.value = '';
            clearDueBtn.hidden = true;
          });
        }

        const starEl = el.querySelector('#f-todo-starred');
        if (starEl) {
          starEl.addEventListener('change', () => {
            starred = starEl.checked;
          });
        }

        const delBtn = el.querySelector('#btn-del-todo');
        if (delBtn && existing) {
          delBtn.addEventListener('click', () => {
            if (!confirm('確定要刪除這筆待辦事項嗎？')) return;
            trip.todos = trip.todos.filter((t) => t.id !== existing.id);
            saveState();
            showToast('已刪除待辦事項');
            const cancelBtn = el.querySelector('#modal-cancel');
            if (cancelBtn) cancelBtn.click();
            render();
          });
        }
      },
      onConfirm(el) {
        const title = el.querySelector('#f-todo-title').value.trim();
        if (!title) {
          showToast('請輸入待辦內容');
          return false;
        }
        const dueDate = el.querySelector('#f-todo-due').value || '';
        const note = el.querySelector('#f-todo-note').value.trim();

        if (isEdit) {
          existing.title = title;
          existing.tag = selectedTag;
          existing.dueDate = dueDate;
          existing.starred = starred;
          existing.note = note;
          showToast('已更新待辦事項');
        } else {
          trip.todos.unshift({
            id: uid(),
            title,
            tag: selectedTag,
            dueDate,
            starred,
            note,
            done: false,
            createdAt: new Date().toISOString(),
          });
          showToast('已新增待辦事項');
        }
        saveState();
        render();
        return true;
      },
    });
  }

  // ─── 3D. 上傳檔案自動解析並加入景點（支援 TXT / CSV / ICS / JSON / PDF / 截圖圖片） ───
  function inferStopCategory(text) {
    const t = String(text || '').toLowerCase();
    if (/機場|airport|航廈|航班|登機|narita|haneda|kansai|桃園/.test(t)) return '機場';
    if (/新幹線|車站|捷運|地鐵|火車|巴士|客運|轉乘|轉運|station|jr|express|skyliner|haruka/.test(t)) return '火車/轉運';
    if (/飯店|酒店|旅館|民宿|入住|退房|check-?in|check-?out|hotel|hostel|inn|ryokan|airbnb/.test(t)) return '住宿';
    if (/拉麵|餐廳|燒肉|壽司|咖啡|居酒屋|早餐|午餐|晚餐|甜點|下午茶|食堂|麵包|烘焙|美食|cafe|coffee|ramen|sushi|restaurant|bakery/.test(t)) return '餐廳';
    if (/神社|神宮|寺|公園|塔|展望台|博物館|美術館|樂園|城堡|海灘|溫泉|sky|tower|shrine|temple|museum|park|disney|usj/.test(t)) return '景點';
    return '地點';
  }

  function parseCsvRow(line) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i += 1; }
        else inQuotes = !inQuotes;
      } else if ((ch === ',' || ch === '\t') && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  }

  function parseItineraryLocal(rawText, fileName, trip) {
    const text = String(rawText || '').replace(/^\uFEFF/, '').trim();
    const stops = [];
    const transports = [];
    const stays = [];
    if (!text) return { stops, transports, stays };
    const ext = (fileName || '').toLowerCase().split('.').pop();

    // 1. JSON 檔案
    if (ext === 'json' || text.startsWith('{') || text.startsWith('[')) {
      try {
        const data = JSON.parse(text);
        const arr = Array.isArray(data) ? data : (Array.isArray(data.stops) ? data.stops : (Array.isArray(data.days) ? data.days : []));
        if (Array.isArray(data.days)) {
          data.days.forEach((d, dIdx) => {
            (d.stops || []).forEach((s) => {
              if (!s || !s.title) return;
              stops.push({
                dayIndex: typeof d.dayIndex === 'number' ? d.dayIndex : dIdx,
                title: String(s.title).trim(),
                category: STOP_CATEGORIES.some((c) => c.key === s.category) ? s.category : inferStopCategory(s.title),
                startTime: /^\d{1,2}:\d{2}$/.test(String(s.startTime || '')) ? String(s.startTime).padStart(5, '0') : '10:00',
                durationMinutes: Number(s.durationMinutes) > 0 ? Math.round(Number(s.durationMinutes)) : null,
                address: String(s.address || '').trim(),
                transitEstimate: String(s.transitEstimate || '').trim(),
                notes: String(s.notes || '').trim(),
              });
            });
          });
        } else if (Array.isArray(arr)) {
          arr.forEach((s) => {
            const title = String(s.title || s.name || '').trim();
            if (!title) return;
            const dIdx = typeof s.dayIndex === 'number' ? s.dayIndex : (Number(s.day) > 0 ? Number(s.day) - 1 : 0);
            stops.push({
              dayIndex: Math.max(0, dIdx),
              title,
              category: STOP_CATEGORIES.some((c) => c.key === s.category) ? s.category : inferStopCategory(title),
              startTime: /^\d{1,2}:\d{2}$/.test(String(s.startTime || s.time || '')) ? String(s.startTime || s.time).padStart(5, '0') : '10:00',
              durationMinutes: Number(s.durationMinutes) > 0 ? Math.round(Number(s.durationMinutes)) : null,
              address: String(s.address || s.location || '').trim(),
              transitEstimate: String(s.transitEstimate || '').trim(),
              notes: String(s.notes || '').trim(),
            });
          });
        }
        if (stops.length > 0) return { stops, transports, stays };
      } catch (_) {}
    }

    // 2. ICS 行事曆檔案
    if (ext === 'ics' || text.includes('BEGIN:VEVENT')) {
      const unfolded = text.replace(/\r?\n[ \t]/g, '');
      const events = unfolded.split('BEGIN:VEVENT').slice(1);
      events.forEach((ev) => {
        const block = ev.split('END:VEVENT')[0] || '';
        const getField = (k) => {
          const m = block.match(new RegExp(`^${k}(?:;[^:]*)?:(.*)$`, 'mi'));
          return m ? m[1].replace(/\\n/g, ' ').replace(/\\,/g, ',').trim() : '';
        };
        const title = getField('SUMMARY');
        if (!title) return;
        const dtStart = getField('DTSTART');
        const dtEnd = getField('DTEND');
        let dayIndex = 0;
        let startTime = '10:00';
        let durationMinutes = null;
        const dm = dtStart.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
        if (dm) {
          const ymd = `${dm[1]}-${dm[2]}-${dm[3]}`;
          dayIndex = Math.max(0, diffDaysYMD(trip.startDate, ymd));
          if (dm[4] && dm[5]) startTime = `${dm[4]}:${dm[5]}`;
          const em = dtEnd.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/);
          if (em && dm[4] && dm[5]) {
            const mins = (Number(em[4]) * 60 + Number(em[5])) - (Number(dm[4]) * 60 + Number(dm[5]));
            if (mins > 0 && mins <= 720) durationMinutes = mins;
          }
        }
        stops.push({
          dayIndex,
          title,
          category: inferStopCategory(title),
          startTime,
          durationMinutes,
          address: getField('LOCATION'),
          transitEstimate: '',
          notes: getField('DESCRIPTION').slice(0, 200),
        });
      });
      if (stops.length > 0) return { stops, transports, stays };
    }

    // 3. CSV 表格檔案
    if (ext === 'csv' || (text.includes(',') && text.split(/\r?\n/).length >= 2 && /^(day|天|日期|時間|time|標題|景點|title)/i.test(text))) {
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const header = parseCsvRow(lines[0]).map((h) => h.toLowerCase());
      const findCol = (pats) => header.findIndex((h) => pats.some((p) => h.includes(p)));
      const cDay = findCol(['day', '天', '日期', 'date']);
      const cTime = findCol(['time', '時間', '開始']);
      const cTitle = findCol(['title', 'name', '景點', '標題', '站點', '地點', '行程']);
      const cCat = findCol(['cat', '類型', '分類']);
      const cDur = findCol(['dur', '停留', '分鐘']);
      const cAddr = findCol(['addr', '地址', '位置', 'location']);
      const cNote = findCol(['note', '備註', '說明']);
      if (cTitle >= 0) {
        lines.slice(1).forEach((ln) => {
          const cols = parseCsvRow(ln);
          const title = (cols[cTitle] || '').trim();
          if (!title) return;
          let dayIndex = 0;
          if (cDay >= 0 && cols[cDay]) {
            const dv = cols[cDay];
            const ym = dv.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
            const dn = dv.match(/(\d+)/);
            if (ym) {
              dayIndex = Math.max(0, diffDaysYMD(trip.startDate, `${ym[1]}-${pad2(ym[2])}-${pad2(ym[3])}`));
            } else if (dn) {
              dayIndex = Math.max(0, Number(dn[1]) - 1);
            }
          }
          const rawTime = cTime >= 0 ? cols[cTime] : '';
          const tm = rawTime.match(/(\d{1,2}):(\d{2})/);
          const startTime = tm ? `${pad2(tm[1])}:${tm[2]}` : '10:00';
          const rawCat = cCat >= 0 ? cols[cCat] : '';
          const cat = STOP_CATEGORIES.some((c) => c.key === rawCat) ? rawCat : inferStopCategory(`${title} ${rawCat}`);
          const rawDur = cDur >= 0 ? parseInt(cols[cDur], 10) : NaN;
          stops.push({
            dayIndex,
            title,
            category: cat,
            startTime,
            durationMinutes: Number.isFinite(rawDur) && rawDur > 0 ? rawDur : null,
            address: cAddr >= 0 ? cols[cAddr] || '' : '',
            transitEstimate: '',
            notes: cNote >= 0 ? cols[cNote] || '' : '',
          });
        });
        if (stops.length > 0) return { stops, transports, stays };
      }
    }

    // 4. 一般純文字 / Markdown 行程表解析
    let currentDayIndex = 0;
    const lines = text.split(/\r?\n/);
    lines.forEach((rawLine) => {
      const line = rawLine.replace(/^[-*•\u2022\s#]+/, '').trim();
      if (!line) return;

      // 偵測天數標題：Day 2 / D2 / 第 2 天 / 2026/12/04
      const dayMatch = line.match(/^(?:day|d)\s*(\d{1,2})\b/i) || line.match(/^第\s*(\d{1,2})\s*天/);
      if (dayMatch) {
        currentDayIndex = Math.max(0, Number(dayMatch[1]) - 1);
        const rest = line.replace(dayMatch[0], '').replace(/^[:：\-—–\s]+/, '').trim();
        if (!rest || /^[\d/.\-()（）週星期一二三四五六日\s]+$/.test(rest)) return;
      }

      const dateHeading = line.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})\b/);
      if (dateHeading) {
        const ymd = `${dateHeading[1]}-${pad2(dateHeading[2])}-${pad2(dateHeading[3])}`;
        const diff = diffDaysYMD(trip.startDate, ymd);
        if (diff >= 0 && diff <= 30) currentDayIndex = diff;
        const rest = line.replace(dateHeading[0], '').replace(/^[:：\-—–\s()（）週星期一二三四五六日]+/, '').trim();
        if (!rest) return;
      }

      // 偵測時間開頭：09:30 淺草寺 / 10:00-11:30 明治神宮（地址：...）
      const timeMatch = line.match(/^(\d{1,2})[:：](\d{2})(?:\s*[-~～]\s*(\d{1,2})[:：](\d{2}))?\s*(.+)$/);
      if (timeMatch) {
        const h1 = Number(timeMatch[1]);
        const m1 = Number(timeMatch[2]);
        if (h1 >= 0 && h1 <= 23 && m1 >= 0 && m1 <= 59) {
          let dur = null;
          if (timeMatch[3] && timeMatch[4]) {
            const diffM = (Number(timeMatch[3]) * 60 + Number(timeMatch[4])) - (h1 * 60 + m1);
            if (diffM > 0 && diffM <= 720) dur = diffM;
          }
          const body = timeMatch[5].trim();
          const parts = body.split(/\s*[|｜／/]\s*/);
          const title = parts[0].trim();
          const address = parts[1] ? parts[1].replace(/^地址[:：]?\s*/, '').trim() : '';
          const notes = parts.slice(2).join(' · ').trim();
          if (title) {
            stops.push({
              dayIndex: currentDayIndex,
              title,
              category: inferStopCategory(title),
              startTime: `${pad2(h1)}:${pad2(m1)}`,
              durationMinutes: dur,
              address,
              transitEstimate: '',
              notes,
            });
          }
          return;
        }
      }

      // 無時間但用「→」串起的一日景點清單（例：淺草寺 → 晴空塔 → 澀谷 SKY）
      if (line.includes('→') || line.includes('➜')) {
        const segs = line.split(/[→➜]/).map((s) => s.trim()).filter(Boolean);
        segs.forEach((seg, idx) => {
          stops.push({
            dayIndex: currentDayIndex,
            title: seg,
            category: inferStopCategory(seg),
            startTime: `${pad2(Math.min(22, 9 + idx * 2))}:00`,
            durationMinutes: null,
            address: '',
            transitEstimate: '',
            notes: '',
          });
        });
      }
    });

    return { stops, transports, stays };
  }

  async function parseItineraryWithGemini({ text, fileBase64, mimeType, trip }) {
    const totalDays = Math.max(1, (trip.days || []).length);
    const prompt = `你是一個旅遊行程整理助手。請仔細解析這份檔案／內容，抽取出所有景點站點（stops）、交通票券資訊（transports，例如航班或新幹線車次）、以及住宿資訊（stays）。
目前行程名稱：「${trip.title}」，城市：「${trip.city || ''}」，起始日：${trip.startDate}，目前共 ${totalDays} 天（dayIndex 從 0 開始代表 D1）。

請只輸出純 JSON（不要 markdown 程式碼區塊、不要任何解釋文字），嚴格符合以下格式：
{
  "stops": [
    {
      "dayIndex": 0,
      "title": "景點或餐廳名稱",
      "category": "機場|火車/轉運|餐廳|景點|住宿|地點|其他",
      "startTime": "HH:MM",
      "durationMinutes": null,
      "address": "地址（沒有就空字串）",
      "transitEstimate": "交通預估（沒有就空字串）",
      "notes": "備註（沒有就空字串）"
    }
  ],
  "transports": [
    {
      "type": "航班|新幹線・火車|地鐵・公車|客運・接駁|租車・自駕|渡輪・其他",
      "code": "班次或車次代號",
      "from": "出發地",
      "to": "目的地",
      "date": "YYYY-MM-DD",
      "departTime": "HH:MM",
      "arriveTime": "HH:MM",
      "terminalOrSeat": "航廈或座位",
      "bookingRef": "訂位代號",
      "notes": "備註"
    }
  ],
  "stays": [
    {
      "name": "飯店名稱",
      "checkIn": "YYYY-MM-DD",
      "checkOut": "YYYY-MM-DD",
      "checkInTime": "15:00",
      "checkOutTime": "11:00",
      "address": "地址",
      "platform": "訂房平台",
      "bookingRef": "訂單編號",
      "notes": "備註"
    }
  ]
}
規則：durationMinutes 若檔案沒明確寫停留時間就填 null；所有文字使用繁體中文。${text ? `\n\n以下是行程內容：\n${text.slice(0, 14000)}` : ''}`;

    const inlineParts = fileBase64 && mimeType
      ? [{ inlineData: { mimeType, data: fileBase64 } }]
      : [];
    const raw = await askGeminiText(prompt, inlineParts);
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const startBrace = cleaned.indexOf('{');
    const endBrace = cleaned.lastIndexOf('}');
    if (startBrace < 0 || endBrace < 0) throw new Error('AI 回傳格式無法解析');
    const parsed = JSON.parse(cleaned.slice(startBrace, endBrace + 1));

    const stops = (Array.isArray(parsed.stops) ? parsed.stops : []).map((s) => ({
      dayIndex: Math.max(0, Number(s.dayIndex) || 0),
      title: String(s.title || '').trim(),
      category: STOP_CATEGORIES.some((c) => c.key === s.category) ? s.category : inferStopCategory(s.title),
      startTime: /^\d{1,2}:\d{2}$/.test(String(s.startTime || '')) ? String(s.startTime).padStart(5, '0') : '10:00',
      durationMinutes: Number(s.durationMinutes) > 0 ? Math.round(Number(s.durationMinutes)) : null,
      address: String(s.address || '').trim(),
      transitEstimate: String(s.transitEstimate || '').trim(),
      notes: String(s.notes || '').trim(),
    })).filter((s) => s.title);

    const transports = (Array.isArray(parsed.transports) ? parsed.transports : []).map((t) => ({
      type: TRANSPORT_TYPES.some((x) => x.key === t.type) ? t.type : '航班',
      code: String(t.code || '').trim(),
      from: String(t.from || '').trim(),
      to: String(t.to || '').trim(),
      date: /^\d{4}-\d{2}-\d{2}$/.test(String(t.date || '')) ? t.date : trip.startDate,
      departTime: String(t.departTime || '').trim(),
      arriveTime: String(t.arriveTime || '').trim(),
      terminalOrSeat: String(t.terminalOrSeat || '').trim(),
      bookingRef: String(t.bookingRef || '').trim(),
      notes: String(t.notes || '').trim(),
    })).filter((t) => t.from || t.to || t.code);

    const stays = (Array.isArray(parsed.stays) ? parsed.stays : []).map((st) => ({
      name: String(st.name || '').trim(),
      checkIn: /^\d{4}-\d{2}-\d{2}$/.test(String(st.checkIn || '')) ? st.checkIn : trip.startDate,
      checkOut: /^\d{4}-\d{2}-\d{2}$/.test(String(st.checkOut || '')) ? st.checkOut : trip.endDate,
      checkInTime: String(st.checkInTime || '15:00').trim(),
      checkOutTime: String(st.checkOutTime || '11:00').trim(),
      address: String(st.address || '').trim(),
      platform: String(st.platform || '').trim(),
      bookingRef: String(st.bookingRef || '').trim(),
      notes: String(st.notes || '').trim(),
    })).filter((st) => st.name);

    return { stops, transports, stays };
  }

  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const idx = dataUrl.indexOf(',');
        resolve(idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl);
      };
      reader.onerror = () => reject(new Error('無法讀取檔案'));
      reader.readAsDataURL(file);
    });
  }

  function openTripFileImportModal(trip) {
    const hasAiKey = Boolean(getGeminiApiKey());
    let selectedFile = null;
    let parsedResult = null; // { stops, transports, stays }
    const totalDays = Math.max(1, (trip.days || []).length);

    openModal({
      title: '上傳檔案自動加入景點',
      confirmText: '加入行程',
      bodyHtml: `
        <div class="form-group">
          <div class="import-drop-box">
            ${iconHtml('fileUpload')}
            <div style="font-size:13.5px;font-weight:650;" id="import-file-name">選擇行程檔案（TXT / CSV / ICS / JSON / PDF / 截圖）</div>
            <div class="caption">${hasAiKey ? '已連結 Gemini AI：支援 PDF、圖片截圖與自然語言行程表自動辨識' : '支援 TXT / CSV / ICS / JSON 免金鑰直接解析（若需辨識 PDF 或截圖，請先至「個人」設定 Gemini Key）'}</div>
            <button type="button" class="pill-action-btn primary" id="btn-pick-trip-file" style="margin-top:4px;">選擇檔案</button>
            <input type="file" id="f-trip-import-file" accept=".txt,.md,.csv,.json,.ics,.pdf,image/*" hidden />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-trip-import-text">或直接貼上行程文字（選填）</label>
          <textarea class="form-textarea" id="f-trip-import-text" style="min-height:84px;" placeholder="例：&#10;Day 1&#10;09:30 淺草寺 | 東京都台東區淺草2-3-1&#10;12:00 一蘭拉麵 淺草店&#10;Day 2&#10;10:00 明治神宮 → 原宿 → 澀谷 SKY"></textarea>
        </div>

        <button type="button" class="primary-btn" id="btn-run-parse">開始解析內容</button>

        <div id="import-parse-status" class="caption" style="margin-top:10px;text-align:center;" hidden></div>
        <div id="import-preview-area" hidden></div>
      `,
      onMount(el) {
        const fileInput = el.querySelector('#f-trip-import-file');
        const pickBtn = el.querySelector('#btn-pick-trip-file');
        const fileNameEl = el.querySelector('#import-file-name');
        const textEl = el.querySelector('#f-trip-import-text');
        const parseBtn = el.querySelector('#btn-run-parse');
        const statusEl = el.querySelector('#import-parse-status');
        const previewEl = el.querySelector('#import-preview-area');

        pickBtn.addEventListener('click', () => {
          fileInput.value = '';
          fileInput.click();
        });
        fileInput.addEventListener('change', (e) => {
          selectedFile = e.target.files && e.target.files[0] ? e.target.files[0] : null;
          fileNameEl.textContent = selectedFile ? `已選擇：${selectedFile.name}` : '選擇行程檔案（TXT / CSV / ICS / JSON / PDF / 截圖）';
        });

        const renderPreview = () => {
          if (!parsedResult) return;
          const { stops, transports, stays } = parsedResult;
          const maxDayNeeded = Math.max(totalDays, ...stops.map((s) => s.dayIndex + 1));
          const dayOpts = Array.from({ length: maxDayNeeded }, (_, i) =>
            `<option value="${i}">D${i + 1}${i >= totalDays ? '（自動延伸）' : ''}</option>`
          ).join('');

          previewEl.hidden = false;
          previewEl.innerHTML = `
            <div style="margin-top:14px;">
              <div style="font-size:13.5px;font-weight:700;margin-bottom:6px;">
                解析結果：${stops.length} 個景點${transports.length ? ` · ${transports.length} 筆交通` : ''}${stays.length ? ` · ${stays.length} 間住宿` : ''}
              </div>
              <div class="import-preview-list">
                ${stops.map((s, idx) => `
                  <label class="import-preview-row">
                    <input type="checkbox" data-imp-stop="${idx}" checked />
                    <div class="import-preview-body">
                      <div class="import-preview-top">
                        <select class="import-day-select" data-imp-day="${idx}">${dayOpts}</select>
                        <span class="meta-chip">${escapeHtml(s.startTime)}</span>
                        <span class="meta-chip">${escapeHtml(s.category)}</span>
                      </div>
                      <div class="import-preview-title">${escapeHtml(s.title)}</div>
                      ${(s.address || s.notes) ? `<div class="import-preview-meta">${escapeHtml([s.address, s.notes].filter(Boolean).join(' · '))}</div>` : ''}
                    </div>
                  </label>
                `).join('')}
                ${transports.map((tr, idx) => `
                  <label class="import-preview-row">
                    <input type="checkbox" data-imp-tr="${idx}" checked />
                    <div class="import-preview-body">
                      <div class="import-preview-top"><span class="meta-chip">交通 · ${escapeHtml(tr.type)}</span>${tr.code ? `<span class="meta-chip">${escapeHtml(tr.code)}</span>` : ''}</div>
                      <div class="import-preview-title">${escapeHtml(tr.from || '')} → ${escapeHtml(tr.to || '')}</div>
                      <div class="import-preview-meta">${escapeHtml([tr.date, tr.departTime, tr.bookingRef].filter(Boolean).join(' · '))}</div>
                    </div>
                  </label>
                `).join('')}
                ${stays.map((st, idx) => `
                  <label class="import-preview-row">
                    <input type="checkbox" data-imp-stay="${idx}" checked />
                    <div class="import-preview-body">
                      <div class="import-preview-top"><span class="meta-chip">住宿</span><span class="meta-chip">${escapeHtml(st.checkIn)}–${escapeHtml(st.checkOut)}</span></div>
                      <div class="import-preview-title">${escapeHtml(st.name)}</div>
                      ${st.address ? `<div class="import-preview-meta">${escapeHtml(st.address)}</div>` : ''}
                    </div>
                  </label>
                `).join('')}
              </div>
            </div>
          `;
          // 同步每個景點的預設天數下拉選單
          stops.forEach((s, idx) => {
            const sel = previewEl.querySelector(`[data-imp-day="${idx}"]`);
            if (sel) sel.value = String(s.dayIndex);
          });
        };

        parseBtn.addEventListener('click', async () => {
          const pasted = textEl.value.trim();
          if (!selectedFile && !pasted) {
            showToast('請先選擇檔案，或貼上行程文字');
            return;
          }
          parseBtn.disabled = true;
          parseBtn.textContent = '解析中...';
          statusEl.hidden = false;
          statusEl.textContent = '正在分析檔案內容...';
          previewEl.hidden = true;
          parsedResult = null;

          try {
            const isPdf = selectedFile && (selectedFile.type === 'application/pdf' || /\.pdf$/i.test(selectedFile.name));
            const isImg = selectedFile && selectedFile.type.startsWith('image/');

            if (isPdf || isImg) {
              if (!hasAiKey) {
                throw new Error('辨識 PDF 或截圖圖片需要 Gemini API Key，請先至「個人 → AI 功能設定」填入免費金鑰（或改上傳 TXT / CSV / ICS 檔案）');
              }
              statusEl.textContent = 'AI 正在讀取圖片／PDF 行程內容...';
              let b64 = '';
              let mime = selectedFile.type || (isPdf ? 'application/pdf' : 'image/jpeg');
              if (isImg) {
                const compressed = await compressImageFile(selectedFile, 1600, 1600, 0.85);
                b64 = compressed.split(',')[1] || '';
                mime = 'image/jpeg';
              } else {
                if (selectedFile.size > 12 * 1024 * 1024) throw new Error('PDF 檔案過大（請小於 12 MB）');
                b64 = await readFileAsBase64(selectedFile);
              }
              parsedResult = await parseItineraryWithGemini({ text: pasted, fileBase64: b64, mimeType: mime, trip });
            } else {
              let rawText = pasted;
              if (selectedFile) {
                const fileText = await selectedFile.text();
                rawText = [fileText, pasted].filter(Boolean).join('\n');
              }
              if (hasAiKey && !/\.ics$/i.test(selectedFile?.name || '')) {
                try {
                  statusEl.textContent = 'AI 正在智慧解析行程表...';
                  parsedResult = await parseItineraryWithGemini({ text: rawText, trip });
                } catch (_) {
                  statusEl.textContent = '改用內建行程解析器...';
                  parsedResult = parseItineraryLocal(rawText, selectedFile?.name || '', trip);
                }
              } else {
                parsedResult = parseItineraryLocal(rawText, selectedFile?.name || '', trip);
              }
            }

            const totalFound = (parsedResult.stops?.length || 0) + (parsedResult.transports?.length || 0) + (parsedResult.stays?.length || 0);
            if (totalFound === 0) {
              statusEl.textContent = '未偵測到可加入的景點，請確認檔案格式（例：每行含「09:30 景點名」或 CSV 欄位）或設定 Gemini Key 以解析自由格式文字。';
              parsedResult = null;
            } else {
              statusEl.textContent = '解析完成！請勾選要加入的項目，再點右上角「加入行程」。';
              renderPreview();
            }
          } catch (err) {
            statusEl.textContent = err.message || '解析失敗';
            showToast(err.message || '解析失敗');
          } finally {
            parseBtn.disabled = false;
            parseBtn.textContent = '重新解析';
          }
        });
      },
      onConfirm(el) {
        if (!parsedResult) {
          showToast('請先點「開始解析內容」預覽要加入的景點');
          return false;
        }
        const chosenStops = [];
        parsedResult.stops.forEach((s, idx) => {
          const cb = el.querySelector(`[data-imp-stop="${idx}"]`);
          const sel = el.querySelector(`[data-imp-day="${idx}"]`);
          if (cb && cb.checked) {
            chosenStops.push({ ...s, dayIndex: sel ? Number(sel.value) : s.dayIndex });
          }
        });
        const chosenTransports = parsedResult.transports.filter((_, idx) => {
          const cb = el.querySelector(`[data-imp-tr="${idx}"]`);
          return cb && cb.checked;
        });
        const chosenStays = parsedResult.stays.filter((_, idx) => {
          const cb = el.querySelector(`[data-imp-stay="${idx}"]`);
          return cb && cb.checked;
        });

        if (chosenStops.length === 0 && chosenTransports.length === 0 && chosenStays.length === 0) {
          showToast('請至少勾選一筆項目');
          return false;
        }

        // 若匯入的天數超過目前行程天數，自動延伸天數與結束日
        const maxDayIdx = chosenStops.reduce((m, s) => Math.max(m, s.dayIndex), (trip.days?.length || 1) - 1);
        const days = getSortedDays(trip);
        while (days.length <= maxDayIdx) {
          const idx = days.length;
          days.push({ id: uid(), dayIndex: idx, date: addDaysYMD(trip.startDate, idx), stops: [] });
        }
        trip.days = days;
        const lastDate = days[days.length - 1].date;
        if (lastDate > trip.endDate) trip.endDate = lastDate;

        chosenStops.forEach((s) => {
          const targetDay = trip.days.find((d) => d.dayIndex === s.dayIndex) || trip.days[0];
          targetDay.stops.push({
            id: uid(),
            title: s.title,
            category: s.category,
            startTime: s.startTime || '10:00',
            durationMinutes: s.durationMinutes,
            address: s.address || '',
            transitEstimate: s.transitEstimate || '',
            notes: s.notes || '',
          });
        });

        if (chosenTransports.length > 0) {
          if (!Array.isArray(trip.transports)) trip.transports = [];
          chosenTransports.forEach((tr) => trip.transports.push({ ...tr, id: uid() }));
        }
        if (chosenStays.length > 0) {
          if (!Array.isArray(trip.stays)) trip.stays = [];
          chosenStays.forEach((st) => trip.stays.push({ ...st, id: uid() }));
        }

        saveState();
        const parts = [];
        if (chosenStops.length) parts.push(`${chosenStops.length} 個景點`);
        if (chosenTransports.length) parts.push(`${chosenTransports.length} 筆交通`);
        if (chosenStays.length) parts.push(`${chosenStays.length} 間住宿`);
        showToast(`已成功加入 ${parts.join('、')}`);
        render();
        return true;
      },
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
            const stops = getSortedStops(day, trip);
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
    const stops = getSortedStops(currentDay, trip);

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

          ${sub.isEditing && currentDay.manualOrder ? `
            <div class="day-order-bar">
              <span>目前為手動排序（系統圖同步依此順序顯示）</span>
              <button type="button" class="text-btn" id="btn-reset-auto-order" style="font-size:12px;">恢復依時區時間排序</button>
            </div>
          ` : ''}

          <div class="timeline-list">
            ${stops.length === 0 ? `
              <div class="empty-state-center">
                <div>這一天還沒有安排景點</div>
                ${!sub.isEditing ? `<button type="button" class="text-btn" id="btn-start-edit" style="color:${color};margin-top:10px;">點此開始編輯</button>` : ''}
              </div>
            ` : stops.map((stop, idx) => {
              const isLast = idx === stops.length - 1;
              const addrUrl = googleMapsUrl(stop, trip.city);
              const effTz = inferStopUtcOffset(stop, trip);
              const showTzBadge = typeof effTz === 'number';
              return `
                <div class="timeline-row">
                  <div class="timeline-time-col">
                    <div class="timeline-time">${escapeHtml(stop.startTime || '09:00')}</div>
                    ${showTzBadge ? `<span class="timeline-tz-badge">${escapeHtml(formatUtcOffset(effTz))}</span>` : ''}
                  </div>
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
                          <button type="button" class="stop-reorder-btn" data-move-stop-up="${stop.id}" aria-label="上移景點" ${idx === 0 ? 'disabled' : ''}>${iconHtml('chevronUp')}</button>
                          <button type="button" class="stop-reorder-btn" data-move-stop-down="${stop.id}" aria-label="下移景點" ${isLast ? 'disabled' : ''}>${iconHtml('chevronDown')}</button>
                          <button type="button" class="icon-btn-edit" data-edit-stop="${stop.id}" aria-label="編輯景點">${iconHtml('pencil')}</button>
                          <button type="button" class="icon-btn-delete" data-del-stop="${stop.id}" aria-label="刪除景點">${iconHtml('minusCircle')}</button>
                        </div>
                      ` : ''}
                    </div>
                    ${!isLast ? (stop.transitEstimate ? `<div class="timeline-transit">${escapeHtml(stop.transitEstimate)}</div>` : '<div class="timeline-transit-spacer"></div>') : '<div style="height:20px;"></div>'}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
    ui.animateTimelineBody = false;

    const dayTabsEl = document.getElementById('day-tabs');
    if (dayTabsEl) {
      if (typeof sub.dayTabsScrollLeft === 'number') {
        dayTabsEl.scrollLeft = sub.dayTabsScrollLeft;
      } else {
        const activeTab = dayTabsEl.querySelector('.day-tab.active');
        if (activeTab) {
          dayTabsEl.scrollLeft = Math.max(0, activeTab.offsetLeft - (dayTabsEl.clientWidth - activeTab.offsetWidth) / 2);
          sub.dayTabsScrollLeft = dayTabsEl.scrollLeft;
        }
      }
      dayTabsEl.addEventListener('scroll', () => {
        sub.dayTabsScrollLeft = dayTabsEl.scrollLeft;
      }, { passive: true });
    }

    document.getElementById('nav-back').addEventListener('click', popView);
    document.getElementById('btn-toggle-edit').addEventListener('click', () => {
      if (dayTabsEl) sub.dayTabsScrollLeft = dayTabsEl.scrollLeft;
      sub.isEditing = !sub.isEditing;
      render();
    });

    root.querySelectorAll('[data-day-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIdx = Number(btn.dataset.dayTab);
        if (nextIdx === sub.dayIndex) return;
        if (dayTabsEl) sub.dayTabsScrollLeft = dayTabsEl.scrollLeft;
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

    const resetOrderBtn = document.getElementById('btn-reset-auto-order');
    if (resetOrderBtn) {
      resetOrderBtn.addEventListener('click', () => {
        currentDay.manualOrder = false;
        saveState();
        showToast('已恢復依時區時間自動排序');
        render();
      });
    }

    const moveStopBy = (stopId, delta) => {
      const ordered = getSortedStops(currentDay, trip);
      const pos = ordered.findIndex((s) => s.id === stopId);
      const targetPos = pos + delta;
      if (pos < 0 || targetPos < 0 || targetPos >= ordered.length) return;
      [ordered[pos], ordered[targetPos]] = [ordered[targetPos], ordered[pos]];
      currentDay.stops = ordered;
      currentDay.manualOrder = true;
      saveState();
      render();
    };

    root.querySelectorAll('[data-move-stop-up]').forEach((btn) => {
      btn.addEventListener('click', () => moveStopBy(btn.dataset.moveStopUp, -1));
    });
    root.querySelectorAll('[data-move-stop-down]').forEach((btn) => {
      btn.addEventListener('click', () => moveStopBy(btn.dataset.moveStopDown, 1));
    });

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

  function formatArcGisResult(cand) {
    if (!cand || !cand.location) return null;
    const score = Number(cand.score || 0);
    if (score < 78) return null;
    const lat = Number(cand.location.y);
    const lng = Number(cand.location.x);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    const attrs = cand.attributes || {};
    const addrType = String(attrs.Addr_type || '');
    const title = String(attrs.PlaceName || cand.address || '').trim();
    const addr = String(attrs.Place_addr || cand.address || '').trim();
    if (!title && !addr) return null;
    return {
      title: title || addr,
      subtitle: addr && addr !== title ? addr : '',
      address: addr || title,
      lat,
      lng,
      score,
      addrType,
      source: 'ArcGIS',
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
      score: 90,
      addrType: item.addresstype || item.type || '',
      source: 'OSM',
    };
  }

  async function fetchArcGisSuggestions(query, bias, iso3, signal) {
    try {
      const params = new URLSearchParams({
        SingleLine: query,
        maxLocations: '6',
        outFields: 'PlaceName,Place_addr,Addr_type,City,Region',
        forStorage: 'false',
        f: 'json',
      });
      if (bias) params.set('location', `${bias.lng.toFixed(4)},${bias.lat.toFixed(4)}`);
      if (iso3) params.set('sourceCountry', iso3);
      const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?${params.toString()}`;
      const res = await fetch(url, { signal });
      if (!res.ok) return [];
      const data = await res.json();
      const raw = (data && Array.isArray(data.candidates) ? data.candidates : [])
        .map(formatArcGisResult)
        .filter(Boolean);
      // 若有精準 POI / 門牌地址，過濾掉純行政區層級的泛泛匹配
      const specific = raw.filter((r) => !['Locality', 'Subadmin', 'Admin', 'Postal'].includes(r.addrType));
      return specific.length > 0 ? specific : raw.filter((r) => r.score >= 92);
    } catch (_) {
      return [];
    }
  }

  async function fetchNominatimSuggestions(query, iso2, bias, signal) {
    try {
      const params = new URLSearchParams({
        format: 'jsonv2',
        addressdetails: '1',
        'accept-language': 'zh-TW,ja,en',
        limit: '6',
        q: query,
      });
      if (iso2) params.set('countrycodes', iso2.toLowerCase());
      if (bias) {
        const d = 0.6;
        params.set('viewbox', `${(bias.lng - d).toFixed(4)},${(bias.lat + d).toFixed(4)},${(bias.lng + d).toFixed(4)},${(bias.lat - d).toFixed(4)}`);
      }
      const url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;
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

  async function fetchGeoapifySuggestions(query, apiKey, iso2, bias, signal) {
    try {
      const params = new URLSearchParams({
        text: query,
        lang: 'zh',
        limit: '6',
        apiKey,
      });
      if (iso2) params.set('filter', `countrycode:${iso2.toLowerCase()}`);
      if (bias) params.set('bias', `proximity:${bias.lng.toFixed(4)},${bias.lat.toFixed(4)}`);
      const url = `https://api.geoapify.com/v1/geocode/autocomplete?${params.toString()}`;
      const res = await fetch(url, { signal });
      if (!res.ok) return [];
      const data = await res.json();
      return (data && Array.isArray(data.features) ? data.features : []).map((f) => {
        const p = f.properties || {};
        const coords = (f.geometry && f.geometry.coordinates) || [];
        const lng = Number(coords[0]);
        const lat = Number(coords[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        const title = String(p.name || p.address_line1 || p.formatted || '').trim();
        const sub = String(p.address_line2 || p.formatted || '').trim();
        return {
          title,
          subtitle: sub && sub !== title ? sub : '',
          address: String(p.formatted || title).trim(),
          lat,
          lng,
          score: 98,
          source: 'Geoapify',
        };
      }).filter(Boolean);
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
    const iso2 = resolveCountryCode((trip && (trip.country || trip.city)) || '');
    const iso3 = iso2 ? (ISO2_TO_ISO3[iso2] || '') : '';

    // 1. 若使用者設定 Google Maps API Key，優先嘗試 Google Places Autocomplete
    if (cfg.provider === 'google' && cfg.googleApiKey) {
      const gList = await fetchGooglePlacesSuggestions(query, cfg.googleApiKey, bias);
      if (gList.length > 0) return gList.map((x) => ({ ...x, source: 'Google' }));
    }

    // 2. 若使用者填入 Geoapify 免費 Key（每日 3,000 次免信用卡），優先使用
    if (cfg.geoapifyKey) {
      const geoList = await fetchGeoapifySuggestions(query, cfg.geoapifyKey, iso2, bias, signal);
      if (geoList.length > 0) return geoList;
    }

    // 3. 若使用者設定 Mapbox Token，優先用 Mapbox Geocoding
    if (cfg.provider === 'mapbox' && cfg.mapboxToken) {
      const mbList = await fetchMapboxSuggestions(query, cfg.mapboxToken, bias, signal);
      if (mbList.length > 0) return mbList.map((x) => ({ ...x, source: 'Mapbox' }));
    }

    // 4. 預設免費免 Key：ArcGIS 全球商用地點服務 ＋ 國家／區域鎖定 OpenStreetMap Nominatim（移除誤搜率高的 Photon）
    const city = String((trip && trip.city) || '').trim();
    const qTokens = query.toLowerCase().split(/\s+/).filter((t) => t.length >= 2);
    const runScopedSearch = async (q, useCountryScope = true) => {
      const [arc, nom] = await Promise.all([
        fetchArcGisSuggestions(q, bias, useCountryScope ? iso3 : '', signal),
        fetchNominatimSuggestions(q, useCountryScope ? iso2 : '', bias, signal),
      ]);
      const combined = [...arc, ...nom];
      const deduped = [];
      combined.forEach((item) => {
        const dup = deduped.some((existing) => {
          const sameName = existing.title.toLowerCase() === item.title.toLowerCase();
          const near = Math.abs(existing.lat - item.lat) < 0.0008 && Math.abs(existing.lng - item.lng) < 0.0008;
          return (sameName && near) || (existing.address === item.address);
        });
        if (!dup) deduped.push(item);
      });

      const hintCity = city.toLowerCase();
      deduped.sort((a, b) => {
        const scoreOf = (x) => {
          let s = 0;
          const hay = `${x.title} ${x.subtitle} ${x.address}`.toLowerCase();
          if (hay.includes(query.toLowerCase())) s += 5;
          qTokens.forEach((tk) => { if (hay.includes(tk)) s += 2; });
          if (x.source === 'ArcGIS' && x.score >= 95) s += 2.5;
          if (hintCity && hay.includes(hintCity)) s += 2.5;
          if (bias) {
            const dist = Math.hypot(x.lat - bias.lat, x.lng - bias.lng);
            if (dist < 0.4) s += 3.5;
            else if (dist < 1.5) s += 1.5;
          }
          return s;
        };
        return scoreOf(b) - scoreOf(a);
      });
      return deduped.slice(0, 6);
    };

    // 若查詢未包含行程城市，同步嘗試「城市＋關鍵字」（解決如「晴空塔」需配「東京」才命中的問題）
    let results = await runScopedSearch(query, true);
    if (city && !query.includes(city)) {
      const hasStrong = results.some((r) => `${r.title} ${r.address}`.toLowerCase().includes(query.toLowerCase()));
      if (results.length < 3 || !hasStrong) {
        const cityResults = await runScopedSearch(`${city} ${query}`, true);
        cityResults.forEach((item) => {
          const dup = results.some((e) => Math.abs(e.lat - item.lat) < 0.0008 && Math.abs(e.lng - item.lng) < 0.0008);
          if (!dup) results.push(item);
        });
      }
    }
    // 若國家範圍內仍查無結果（例如使用者在東京行程查台灣桃園機場），自動放寬至全球搜尋
    if (results.length === 0 && (iso2 || iso3)) {
      results = await runScopedSearch(query, false);
    }
    return results.slice(0, 6);
  }

  function attachPlaceAutocomplete({ trip, titleInput, addrInput, clearBtn, searchBtn, coordBar, sugBox, initLat, initLng }) {
    let selectedLat = typeof initLat === 'number' ? initLat : null;
    let selectedLng = typeof initLng === 'number' ? initLng : null;
    let searchTimer = null;
    let searchController = null;
    let searchSeq = 0;

    const renderCoordBar = () => {
      if (typeof selectedLat === 'number' && typeof selectedLng === 'number') {
        coordBar.innerHTML = `<span class="place-coord-badge">${iconHtml('checkCircle')}<span>已鎖定地圖座標（${selectedLat.toFixed(4)}, ${selectedLng.toFixed(4)}）</span></span><button type="button" class="text-btn" data-clear-coord style="font-size:11.5px;">清除定位</button>`;
        const clearCoordBtn = coordBar.querySelector('[data-clear-coord]');
        if (clearCoordBtn) {
          clearCoordBtn.addEventListener('click', () => {
            selectedLat = null;
            selectedLng = null;
            renderCoordBar();
          });
        }
      } else {
        coordBar.innerHTML = '<span>輸入關鍵字自動搜尋 ArcGIS／OSM 地點，點選即可帶入地址與精準座標</span>';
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
        sugBox.innerHTML = '<div class="place-sug-status">找不到相符地點，建議加上城市／區名（例：新宿 一蘭），或保留手動輸入</div>';
        return;
      }

      sugBox.innerHTML = list.map((item, idx) => `
        <button type="button" class="place-sug-item" data-place-idx="${idx}">
          <span class="place-sug-icon">${iconHtml('mappin')}</span>
          <span class="place-sug-text">
            <span class="place-sug-head">
              <span class="place-sug-title">${escapeHtml(item.title)}</span>
              ${item.source ? `<span class="place-sug-src">${escapeHtml(item.source)}</span>` : ''}
            </span>
            ${item.subtitle ? `<span class="place-sug-sub">${escapeHtml(item.subtitle)}</span>` : ''}
          </span>
        </button>
      `).join('');

      sugBox.querySelectorAll('[data-place-idx]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const picked = list[Number(btn.dataset.placeIdx)];
          if (!picked) return;
          if (titleInput && !titleInput.value.trim() && picked.title) {
            titleInput.value = picked.title;
          }
          addrInput.value = picked.address || picked.title;
          if (clearBtn) clearBtn.hidden = !addrInput.value.trim();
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
      if (clearBtn) clearBtn.hidden = !val;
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

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        clearTimeout(searchTimer);
        runPlaceSearch(true);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        addrInput.value = '';
        clearBtn.hidden = true;
        selectedLat = null;
        selectedLng = null;
        renderCoordBar();
        sugBox.hidden = true;
        sugBox.innerHTML = '';
        addrInput.focus();
      });
    }

    return {
      getCoords: () => ({ lat: selectedLat, lng: selectedLng }),
      cleanup: () => {
        clearTimeout(searchTimer);
        if (searchController) {
          try { searchController.abort(); } catch (_) {}
        }
      },
    };
  }

  function openStopModal(trip, day, existingStop) {
    const isEdit = Boolean(existingStop);
    let selectedCat = existingStop ? existingStop.category : '景點';
    const rawInitDur = existingStop ? Number(existingStop.durationMinutes) : NaN;
    let duration = Number.isFinite(rawInitDur) && rawInitDur > 0 ? Math.round(rawInitDur) : null;
    let placeCtrl = null;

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

        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-stop-time">開始時間（當地）</label>
            <input class="form-input" type="time" id="f-stop-time" value="${escapeHtml(existingStop ? existingStop.startTime : '10:00')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-stop-tz">當地時區</label>
            <select class="form-input" id="f-stop-tz">
              ${(() => {
                const tripTz = resolveTripDefaultUtcOffset(trip);
                const curVal = existingStop && typeof existingStop.utcOffset === 'number' ? String(existingStop.utcOffset) : '';
                return TIMEZONE_OPTIONS.map((opt) => {
                  const lbl = opt.value === '' && typeof tripTz === 'number'
                    ? `自動判斷（預設目的地 ${formatUtcOffset(tripTz)}）`
                    : opt.label;
                  return `<option value="${opt.value}" ${opt.value === curVal ? 'selected' : ''}>${escapeHtml(lbl)}</option>`;
                }).join('');
              })()}
            </select>
          </div>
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
            <div class="place-coord-bar" id="place-coord-bar"></div>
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

        placeCtrl = attachPlaceAutocomplete({
          trip,
          titleInput: el.querySelector('#f-stop-title'),
          addrInput: el.querySelector('#f-stop-addr'),
          clearBtn: el.querySelector('#btn-addr-clear'),
          searchBtn: el.querySelector('#btn-addr-search'),
          coordBar: el.querySelector('#place-coord-bar'),
          sugBox: el.querySelector('#place-suggestions'),
          initLat: existingStop && typeof existingStop.lat === 'number' ? existingStop.lat : null,
          initLng: existingStop && typeof existingStop.lng === 'number' ? existingStop.lng : null,
        });
      },
      onConfirm(el) {
        if (placeCtrl) placeCtrl.cleanup();
        const coords = placeCtrl ? placeCtrl.getCoords() : { lat: null, lng: null };
        const selectedLat = coords.lat;
        const selectedLng = coords.lng;
        const title = el.querySelector('#f-stop-title').value.trim();
        if (!title) {
          showToast('請輸入景點標題');
          return false;
        }
        const startTime = el.querySelector('#f-stop-time').value || '10:00';
        const rawTz = el.querySelector('#f-stop-tz').value;
        const utcOffset = rawTz !== '' && Number.isFinite(Number(rawTz)) ? Number(rawTz) : null;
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
          if (utcOffset !== null) existingStop.utcOffset = utcOffset;
          else delete existingStop.utcOffset;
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
            ...(utcOffset !== null ? { utcOffset } : {}),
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
          geoapifyKey: String(parsed.geoapifyKey || '').trim(),
        };
      }
    } catch (_) {}
    return { provider: 'maplibre', mapboxToken: '', googleApiKey: '', geoapifyKey: '' };
  }

  function setMapConfig(next) {
    try {
      localStorage.setItem(MAP_CONFIG_STORAGE, JSON.stringify({
        provider: ['maplibre', 'mapbox', 'google'].includes(next.provider) ? next.provider : 'maplibre',
        mapboxToken: String(next.mapboxToken || '').trim(),
        googleApiKey: String(next.googleApiKey || '').trim(),
        geoapifyKey: String(next.geoapifyKey || '').trim(),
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
      getSortedStops(day, trip).forEach((stop, idx) => {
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

        <div class="form-group">
          <label class="form-label" for="f-geoapify-key">地點搜尋強化：Geoapify API Key（選填・免信用卡）</label>
          <input class="form-input" type="password" id="f-geoapify-key" placeholder="可留空（免費每日 3,000 次地點自動完成）" value="${escapeHtml(cfg.geoapifyKey)}" autocomplete="off" />
          <div class="caption" style="margin-top:4px;line-height:1.5;">
            不填也會自動使用免費的 <strong>ArcGIS 全球地點服務＋國家區域鎖定 OSM</strong> 雙源搜尋；若填入免費 Geoapify Key，可額外啟用高精度全球地址與店家自動完成。
          </div>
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
        const geoapifyKey = el.querySelector('#f-geoapify-key').value.trim();
        if (draftProvider === 'mapbox' && !mapboxToken) {
          showToast('請先填入 Mapbox Public Token，或改選 MapLibre');
          return false;
        }
        if (draftProvider === 'google' && !googleApiKey) {
          showToast('請先填入 Google Maps API Key，或改選 MapLibre');
          return false;
        }
        setMapConfig({ provider: draftProvider, mapboxToken, googleApiKey, geoapifyKey });
        showToast(`已儲存地圖與搜尋設定（${getMapProviderLabel(draftProvider)}）`);
        destroyMapIfAny();
        render();
        return true;
      },
    });
  }

  // ─── 7. 行李清單 (PackingView & 分類手風琴 PackingDetailView) ───
  function getPackingCategoryIcon(name) {
    const found = (state.packingCategories || []).find((c) => c.name === name);
    return found && found.icon ? found.icon : inferPackingIcon(name, true, state.packingCategories || []);
  }

  function getPackingLocationIcon(name) {
    const found = (state.packingLocations || []).find((l) => l.name === name);
    return found && found.icon ? found.icon : inferPackingIcon(name, false, state.packingLocations || []);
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
            const icon = inferPackingIcon(name, isCat, items);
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
    let manualDraftIcon = null;
    let draftPickerOpen = false;
    let editingIconIdx = null;

    openModal({
      title: '管理分類與存放位置',
      confirmText: '完成',
      bodyHtml: `
        <div class="segmented" role="tablist">
          <button type="button" class="seg-btn ${tab === 'category' ? 'active' : ''}" data-tax-tab="category">用途分類</button>
          <button type="button" class="seg-btn ${tab === 'location' ? 'active' : ''}" data-tax-tab="location">存放位置</button>
        </div>
        <div class="ios-picker-add-row">
          <button type="button" class="taxonomy-icon-preview" id="btn-tax-draft-icon" aria-label="預覽或自訂圖示" title="依名稱自動配對圖示（點擊可手動更換）"></button>
          <input class="ios-picker-add-input" id="f-tax-input" placeholder="" />
          <button type="button" class="ios-picker-add-btn" id="btn-tax-add">新增</button>
        </div>
        <div class="taxonomy-icon-picker" id="f-tax-draft-picker" hidden></div>
        <div class="caption" style="margin-top:-10px;padding-left:2px;">輸入名稱會自動配對圖示，點擊任一圖示也可手動更換。</div>
        <div class="taxonomy-list" id="f-tax-list"></div>
      `,
      onMount(el) {
        const input = el.querySelector('#f-tax-input');
        const listEl = el.querySelector('#f-tax-list');
        const draftIconBtn = el.querySelector('#btn-tax-draft-icon');
        const draftPickerEl = el.querySelector('#f-tax-draft-picker');

        const getEffectiveDraftIcon = () => {
          const isCat = tab === 'category';
          const arr = isCat ? state.packingCategories : state.packingLocations;
          return manualDraftIcon || inferPackingIcon(input.value.trim(), isCat, arr);
        };

        const renderDraftIcon = () => {
          const curIcon = getEffectiveDraftIcon();
          draftIconBtn.innerHTML = iconHtml(curIcon);
          draftIconBtn.classList.toggle('active', draftPickerOpen);
          draftPickerEl.hidden = !draftPickerOpen;
          if (draftPickerOpen) {
            draftPickerEl.innerHTML = PACKING_ICON_CHOICES.map((ic) => `
              <button type="button" class="taxonomy-icon-choice ${ic === curIcon ? 'active' : ''}" data-draft-pick-icon="${ic}" aria-label="選擇圖示 ${ic}">
                ${iconHtml(ic)}
              </button>
            `).join('');
            draftPickerEl.querySelectorAll('[data-draft-pick-icon]').forEach((btn) => {
              btn.addEventListener('click', () => {
                manualDraftIcon = btn.dataset.draftPickIcon;
                draftPickerOpen = false;
                renderDraftIcon();
              });
            });
          }
        };

        const draw = () => {
          const isCat = tab === 'category';
          const arr = isCat ? state.packingCategories : state.packingLocations;
          input.placeholder = isCat ? '輸入新用途分類名稱...' : '輸入新存放位置名稱...';
          el.querySelectorAll('[data-tax-tab]').forEach((b) => {
            b.classList.toggle('active', b.dataset.taxTab === tab);
          });
          renderDraftIcon();

          listEl.innerHTML = arr.map((opt, idx) => `
            <div class="taxonomy-row">
              <button type="button" class="taxonomy-icon-btn ${editingIconIdx === idx ? 'active' : ''}" data-tax-icon-toggle="${idx}" aria-label="更換 ${escapeHtml(opt.name)} 圖示" title="點擊更換圖示">
                ${iconHtml(opt.icon)}
              </button>
              <span class="taxonomy-name">${escapeHtml(opt.name)}</span>
              <div class="taxonomy-actions">
                <button type="button" class="taxonomy-move-btn" data-tax-move="${idx}" data-tax-dir="-1" aria-label="上移 ${escapeHtml(opt.name)}" ${idx === 0 ? 'disabled' : ''}>${iconHtml('chevronUp')}</button>
                <button type="button" class="taxonomy-move-btn" data-tax-move="${idx}" data-tax-dir="1" aria-label="下移 ${escapeHtml(opt.name)}" ${idx === arr.length - 1 ? 'disabled' : ''}>${iconHtml('chevronDown')}</button>
                ${arr.length > 1 ? `<button type="button" class="ios-picker-del" data-tax-del="${escapeHtml(opt.name)}" aria-label="刪除 ${escapeHtml(opt.name)}">${iconHtml('trash')}</button>` : ''}
              </div>
            </div>
            ${editingIconIdx === idx ? `
              <div class="taxonomy-icon-picker">
                ${PACKING_ICON_CHOICES.map((ic) => `
                  <button type="button" class="taxonomy-icon-choice ${ic === opt.icon ? 'active' : ''}" data-tax-set-icon="${idx}:${ic}" aria-label="選擇圖示 ${ic}">
                    ${iconHtml(ic)}
                  </button>
                `).join('')}
              </div>
            ` : ''}
          `).join('');

          listEl.querySelectorAll('[data-tax-icon-toggle]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const idx = Number(btn.dataset.taxIconToggle);
              editingIconIdx = editingIconIdx === idx ? null : idx;
              draftPickerOpen = false;
              draw();
            });
          });

          listEl.querySelectorAll('[data-tax-set-icon]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const [idxStr, iconKey] = btn.dataset.taxSetIcon.split(':');
              const idx = Number(idxStr);
              const targetArr = isCat ? state.packingCategories : state.packingLocations;
              if (!targetArr[idx]) return;
              targetArr[idx].icon = iconKey;
              editingIconIdx = null;
              saveState();
              draw();
              render();
            });
          });

          listEl.querySelectorAll('[data-tax-move]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const fromIdx = Number(btn.dataset.taxMove);
              const dir = Number(btn.dataset.taxDir);
              const toIdx = fromIdx + dir;
              const targetArr = isCat ? state.packingCategories : state.packingLocations;
              if (toIdx < 0 || toIdx >= targetArr.length) return;
              const [moved] = targetArr.splice(fromIdx, 1);
              targetArr.splice(toIdx, 0, moved);
              editingIconIdx = null;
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
              editingIconIdx = null;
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
          const icon = manualDraftIcon || inferPackingIcon(name, isCat, arr);
          arr.push({ name, icon });
          manualDraftIcon = null;
          draftPickerOpen = false;
          editingIconIdx = null;
          saveState();
          input.value = '';
          showToast(`已新增「${name}」`);
          draw();
          render();
        };

        draftIconBtn.addEventListener('click', () => {
          draftPickerOpen = !draftPickerOpen;
          editingIconIdx = null;
          draw();
        });

        input.addEventListener('input', () => {
          manualDraftIcon = null;
          renderDraftIcon();
        });

        el.querySelectorAll('[data-tax-tab]').forEach((btn) => {
          btn.addEventListener('click', () => {
            tab = btn.dataset.taxTab;
            manualDraftIcon = null;
            draftPickerOpen = false;
            editingIconIdx = null;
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

          <button type="button" class="settings-row-btn" id="btn-clear-cache">
            <span class="settings-row-left">${iconHtml('refresh')}<span>清除快取（字體與離線暫存）</span></span>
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
    document.getElementById('btn-clear-cache').addEventListener('click', async () => {
      if (!confirm('確定要清除所有快取嗎？\n將清除字體快取、離線程式快取、地圖座標與天氣暫存。\n\n你的行程、行李清單、頭貼、字體選擇與設定完全不會受到影響。')) {
        return;
      }
      // 先確保本機資料完整落盤
      saveState(state);
      try {
        await idbSetState(JSON.stringify(state));
      } catch (_) {}

      showToast('正在清除字體與離線快取...');
      try {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((k) => caches.delete(k)));
        }
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map((r) => r.unregister()));
        }
        try { localStorage.removeItem(GEOCACHE_KEY); } catch (_) {}
        try { localStorage.removeItem(WEATHER_CACHE_KEY); } catch (_) {}
        try { localStorage.removeItem(FX_CACHE_KEY); } catch (_) {}
        try {
          sessionStorage.removeItem('transittrip_working_text_model');
          sessionStorage.removeItem('transittrip_skip_image_models');
        } catch (_) {}
        showToast('快取已清除（個人資料完整保留），正在重新整理...');
        const cleanUrl = `${location.origin}${location.pathname}?_c=${Date.now()}`;
        setTimeout(() => location.replace(cleanUrl), 450);
      } catch (_) {
        showToast('清除快取時發生異常，請稍後再試');
      }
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
        transports: Array.isArray(t.transports) ? t.transports : [],
        stays: Array.isArray(t.stays) ? t.stays : [],
        members: Array.isArray(t.members) ? t.members : [],
        expenses: Array.isArray(t.expenses) ? t.expenses : [],
        settlements: Array.isArray(t.settlements) ? t.settlements : [],
        weatherReport: t.weatherReport || null,
        days: getSortedDays(t).map((d) => ({
          dayIndex: d.dayIndex,
          date: parseYMD(d.date).toISOString(),
          manualOrder: Boolean(d.manualOrder),
          stops: getSortedStops(d, t).map((s) => {
            const [hh, mm] = (s.startTime || '09:00').split(':').map(Number);
            const dt = parseYMD(d.date);
            dt.setHours(hh || 0, mm || 0, 0, 0);
            const dur = Number(s.durationMinutes);
            return {
              title: s.title,
              category: s.category || '其他',
              startTime: dt.toISOString(),
              ...(typeof s.utcOffset === 'number' && Number.isFinite(s.utcOffset) ? { utcOffset: s.utcOffset } : {}),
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
                manualOrder: Boolean(d.manualOrder),
                stops: (d.stops || []).map((s) => {
                  const dur = Number(s.durationMinutes);
                  return {
                    id: uid(),
                    title: s.title || '未命名站點',
                    category: s.category || '其他',
                    startTime: normalizeHHMM(s.startTime),
                    ...(typeof s.utcOffset === 'number' && Number.isFinite(s.utcOffset) ? { utcOffset: s.utcOffset } : {}),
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
            transports: Array.isArray(t.transports) ? t.transports.map((tr) => ({ ...tr, id: tr.id || uid() })) : [],
            stays: Array.isArray(t.stays) ? t.stays.map((st) => ({ ...st, id: st.id || uid() })) : [],
            ...(Array.isArray(t.members) && t.members.length ? { members: t.members.map((m) => ({ ...m, id: m.id || uid() })) } : {}),
            ...(Array.isArray(t.expenses) && t.expenses.length ? { expenses: t.expenses.map((e) => ({ ...e, id: e.id || uid() })) } : {}),
            ...(Array.isArray(t.settlements) && t.settlements.length ? { settlements: t.settlements.map((s) => ({ ...s, id: s.id || uid() })) } : {}),
            ...(t.weatherReport && t.weatherReport.weather ? { weatherReport: t.weatherReport } : {}),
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

  // 清理強制更新／清快取後網址列的 ?_u= / ?_c= 參數，保持網址乾淨
  if ((location.search.includes('_u=') || location.search.includes('_c=')) && window.history && history.replaceState) {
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
