/* TransitTrip PWA — 完整移植自 iOS SwiftUI TransitTrip */
(() => {
  'use strict';

  const STORAGE_KEY = 'transittrip_state_v1';
  const GEOCACHE_KEY = 'transittrip_geocache_v1';
  const APP_VERSION = 'v1.2';
  const APP_BUILD_TIME = '2026/11/28 00:45';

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
      appearance: 'system',
      dismissedPwaTip: false,
      trips: [
        {
          id: uid(),
          title: '東京 5 日',
          city: '東京',
          country: '日本',
          startDate: today,
          endDate: end,
          isPinned: true,
          createdAt: new Date().toISOString(),
          days,
        },
      ],
      packingLists: [
        {
          id: uid(),
          name: '東京 5 日秋季行李',
          createdAt: new Date().toISOString(),
          items: [
            { id: uid(), name: '護照與機票', isPacked: false, createdAt: 1 },
            { id: uid(), name: '日幣現金 / 西瓜卡', isPacked: false, createdAt: 2 },
            { id: uid(), name: '行動電源與充電線', isPacked: false, createdAt: 3 },
            { id: uid(), name: '薄外套', isPacked: false, createdAt: 4 },
          ],
        },
      ],
    };
  }

  // ─── 狀態管理與持久化 ───
  let state = loadState();

  // UI 暫態（不需存入 localStorage）
  const ui = {
    activeTab: 'home',
    stack: [], // 子頁面導航堆疊
    navTransition: 'none', // 'push' | 'pop' | 'tab' | 'none'
    animateTimelineBody: false,
    animateSystemDay: null,
    searchText: '',
    isSelecting: false,
    selectedTripIds: new Set(),
    expandedDaysByTrip: new Map(), // tripId -> Set(dayIndex)
    leafletMap: null,
    toastTimer: null,
    backupMessage: '',
    tabBarMounted: false,
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.trips) && Array.isArray(parsed.packingLists)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn('讀取本機資料失敗，將載入範例資料', err);
    }
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }

  function saveState(next = state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      console.error('儲存本機資料失敗', err);
      showToast('儲存失敗：瀏覽器空間不足');
    }
  }

  // 確保切換背景或關閉前資料已同步
  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveState();
  });
  window.addEventListener('pagehide', () => saveState());

  // ─── 主題外觀同步（含 iOS 狀態列 theme-color） ───
  const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

  function applyAppearance() {
    const mode = state.appearance || 'system';
    document.documentElement.setAttribute('data-theme', mode);
    const isDark = mode === 'dark' || (mode === 'system' && darkMedia.matches);
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#1A1917' : '#F5F1E8');
    }
    const appleBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (appleBar) {
      appleBar.setAttribute('content', isDark ? 'black-translucent' : 'default');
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
    if (ui.leafletMap) {
      try {
        ui.leafletMap.remove();
      } catch (_) {}
      ui.leafletMap = null;
    }
  }

  function switchTab(tabKey) {
    if (ui.activeTab === tabKey && ui.stack.length === 0) return;
    destroyMapIfAny();
    ui.activeTab = tabKey;
    ui.stack = [];
    ui.isSelecting = false;
    ui.selectedTripIds.clear();
    ui.navTransition = 'tab';
    render();
    window.scrollTo(0, 0);
  }

  function pushView(viewObj) {
    destroyMapIfAny();
    ui.stack.push(viewObj);
    ui.navTransition = 'push';
    render();
    window.scrollTo(0, 0);
  }

  function popView() {
    destroyMapIfAny();
    ui.stack.pop();
    ui.navTransition = 'pop';
    render();
    window.scrollTo(0, 0);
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

    const initial = (state.userName || 'K').trim().charAt(0).toUpperCase() || 'K';
    const showTip = !isStandalonePWA() && !state.dismissedPwaTip;

    root.innerHTML = `
      <div class="page-pad">
        <header class="home-greeting">
          <div class="avatar-sm">${escapeHtml(initial)}</div>
          <div>
            <div class="caption">${getGreeting()}</div>
            <div class="greeting-name">${escapeHtml(state.userName || 'K')}</div>
          </div>
        </header>

        ${ongoing ? `
          <section class="ongoing-block">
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
                <div class="trip-square">${iconHtml(trip.isPinned ? 'pin' : 'minus')}</div>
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

    openModal({
      title: isEdit ? '編輯行程' : '新增行程',
      confirmText: isEdit ? '儲存' : '建立',
      bodyHtml: `
        <div class="form-group">
          <label class="form-label" for="f-trip-title">行程名稱</label>
          <input class="form-input" id="f-trip-title" placeholder="例：京都 5 日" value="${escapeHtml(isEdit ? existingTrip.title : '')}" required />
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" for="f-trip-country">國家（個人頁統計）</label>
            <input class="form-input" id="f-trip-country" placeholder="例：日本" value="${escapeHtml(isEdit ? existingTrip.country : '')}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="f-trip-city">城市（選填）</label>
            <input class="form-input" id="f-trip-city" placeholder="例：京都" value="${escapeHtml(isEdit ? existingTrip.city : '')}" />
          </div>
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

        if (isEdit) {
          const newCount = Math.max(1, diffDaysYMD(startDate, endDate) + 1);
          const removedStops = oldDays.slice(newCount).reduce((acc, d) => acc + (d.stops ? d.stops.length : 0), 0);
          if (removedStops > 0 && !confirm(`縮短天數會移除最後幾天內的 ${removedStops} 個景點站點，確定要儲存嗎？`)) {
            return false;
          }

          existingTrip.title = title;
          existingTrip.country = country;
          existingTrip.city = city;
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
          return true;
        }

        const trip = {
          id: uid(),
          title,
          city,
          country,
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
                        <div class="timeline-duration">${formatDuration(stop.durationMinutes)}</div>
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

  function openStopModal(trip, day, existingStop) {
    const isEdit = Boolean(existingStop);
    let selectedCat = existingStop ? existingStop.category : '景點';
    let duration = existingStop ? Number(existingStop.durationMinutes || 60) : 60;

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
          <label class="form-label">停留時間</label>
          <div class="stepper-row">
            <span id="f-duration-label">${duration} 分鐘（${formatDuration(duration)}）</span>
            <div class="stepper-controls">
              <button type="button" class="stepper-btn" id="btn-dur-minus">−</button>
              <button type="button" class="stepper-btn" id="btn-dur-plus">＋</button>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="f-stop-addr">詳細地點 / 地址</label>
          <input class="form-input" id="f-stop-addr" placeholder="輸入地址可讓地圖頁自動定位" value="${escapeHtml(existingStop ? existingStop.address : '')}" />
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

        const label = el.querySelector('#f-duration-label');
        const updateDur = () => {
          label.textContent = `${duration} 分鐘（${formatDuration(duration)}）`;
        };
        el.querySelector('#btn-dur-minus').addEventListener('click', () => {
          duration = Math.max(15, duration - 15);
          updateDur();
        });
        el.querySelector('#btn-dur-plus').addEventListener('click', () => {
          duration = Math.min(480, duration + 15);
          updateDur();
        });
      },
      onConfirm(el) {
        const title = el.querySelector('#f-stop-title').value.trim();
        if (!title) {
          showToast('請輸入景點標題');
          return false;
        }
        const startTime = el.querySelector('#f-stop-time').value || '10:00';
        const address = el.querySelector('#f-stop-addr').value.trim();
        const transitEstimate = el.querySelector('#f-stop-transit').value.trim();
        const notes = el.querySelector('#f-stop-notes').value.trim();

        if (isEdit) {
          const addrChanged = existingStop.address !== address || existingStop.title !== title;
          existingStop.title = title;
          existingStop.category = selectedCat;
          existingStop.startTime = startTime;
          existingStop.durationMinutes = duration;
          existingStop.address = address;
          existingStop.transitEstimate = transitEstimate;
          existingStop.notes = notes;
          if (addrChanged) {
            delete existingStop.lat;
            delete existingStop.lng;
          }
          showToast('已更新景點');
        } else {
          day.stops.push({
            id: uid(),
            title,
            category: selectedCat,
            startTime,
            durationMinutes: duration,
            transitEstimate,
            address,
            notes,
          });
          showToast(`已加入「${title}」`);
        }
        saveState();
        render();
        return true;
      },
    });
  }

  // ─── 6. 行程地圖頁 (TripMapView — Leaflet + OpenStreetMap + 導航連結) ───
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

  async function geocodeQuery(query) {
    const cache = loadGeoCache();
    if (cache[query]) return cache[query];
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

  function renderTripMap(root, sub) {
    const trip = findTrip(sub.tripId);
    if (!trip) {
      popView();
      return;
    }

    const days = getSortedDays(trip);
    const activeDayFilter = sub.filterDayIndex; // null = 全部

    const visibleEntries = [];
    days.forEach((day) => {
      if (activeDayFilter !== null && day.dayIndex !== activeDayFilter) return;
      getSortedStops(day).forEach((stop) => {
        visibleEntries.push({ day, stop, color: dayColor(day.dayIndex) });
      });
    });

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(trip.title)} 地圖</div>
          <div class="sub-nav-action"></div>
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
          <div id="trip-leaflet-map"></div>
          <div class="map-status-pill" id="map-status-pill">正在載入地圖與景點座標...</div>
        </div>

        <div class="map-stop-list">
          ${visibleEntries.length === 0 ? '<div class="empty-state-center">此篩選條件下尚無景點。</div>' : visibleEntries.map(({ day, stop, color }) => `
            <div class="map-stop-item">
              <div class="map-stop-badge" style="background:${color};">D${day.dayIndex + 1}</div>
              <div class="map-stop-info">
                <div class="map-stop-title">${escapeHtml(stop.title)}</div>
                <div class="map-stop-sub">${escapeHtml(stop.startTime)} · ${escapeHtml(stop.address || stop.category)}</div>
              </div>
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
    root.querySelectorAll('[data-map-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sub.filterDayIndex = btn.dataset.mapDay === 'all' ? null : Number(btn.dataset.mapDay);
        destroyMapIfAny();
        render();
      });
    });

    initTripLeafletMap(trip, visibleEntries);
  }

  async function initTripLeafletMap(trip, entries) {
    const statusEl = document.getElementById('map-status-pill');
    const container = document.getElementById('trip-leaflet-map');
    if (!container) return;

    if (typeof window.L === 'undefined') {
      if (statusEl) statusEl.textContent = '目前離線中：可使用下方清單一鍵開啟 Apple / Google 地圖導航';
      return;
    }

    const map = window.L.map(container, { zoomControl: true }).setView([35.6812, 139.7671], 11);
    ui.leafletMap = map;

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const bounds = [];
    const linesByDay = new Map();
    let uncachedCount = 0;

    for (const item of entries) {
      if (ui.leafletMap !== map) return; // 使用者已離開地圖頁
      let lat = item.stop.lat;
      let lng = item.stop.lng;

      if (typeof lat !== 'number' || typeof lng !== 'number') {
        const query = item.stop.address ? item.stop.address : `${item.stop.title} ${trip.city || ''}`.trim();
        if (uncachedCount > 0) {
          await new Promise((r) => setTimeout(r, 650)); // 禮貌限速 Nominatim
        }
        const pt = await geocodeQuery(query);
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
        bounds.push([lat, lng]);
        if (!linesByDay.has(item.day.dayIndex)) {
          linesByDay.set(item.day.dayIndex, { color: item.color, coords: [] });
        }
        linesByDay.get(item.day.dayIndex).coords.push([lat, lng]);

        const pinIcon = window.L.divIcon({
          className: '',
          html: `<div class="transit-pin" style="background:${item.color};">D${item.day.dayIndex + 1}</div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const popupHtml = `
          <div style="font-family:-apple-system,sans-serif;min-width:150px;">
            <strong style="font-size:13px;">D${item.day.dayIndex + 1} ${escapeHtml(item.stop.title)}</strong><br/>
            <span style="font-size:11px;color:#666;">${escapeHtml(item.stop.startTime)} · ${escapeHtml(item.stop.category)}</span>
            <div style="margin-top:6px;display:flex;gap:8px;">
              <a href="${appleMapsUrl(item.stop, trip.city)}" target="_blank" rel="noopener noreferrer" style="font-size:11px;">Apple 地圖</a>
              <a href="${googleMapsUrl(item.stop, trip.city)}" target="_blank" rel="noopener noreferrer" style="font-size:11px;">Google 地圖</a>
            </div>
          </div>
        `;
        window.L.marker([lat, lng], { icon: pinIcon }).addTo(map).bindPopup(popupHtml);
      }
    }

    if (ui.leafletMap !== map) return;

    linesByDay.forEach(({ color, coords }) => {
      if (coords.length > 1) {
        window.L.polyline(coords, { color, weight: 3, opacity: 0.72, dashArray: '6, 6' }).addTo(map);
      }
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
      if (statusEl) statusEl.style.display = 'none';
    } else if (statusEl) {
      statusEl.textContent = entries.length === 0 ? '尚無可顯示的景點' : '尚未解析出座標，請填寫完整地址或直接點下方導航';
    }
  }

  // ─── 7. 行李清單 (PackingView & PackingDetailView) ───
  function renderPacking(root) {
    const lists = [...state.packingLists].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    root.innerHTML = `
      <div>
        <header class="page-header">
          <h1 class="page-title">行李清單</h1>
          <div class="header-actions">
            <button type="button" class="text-btn" id="btn-add-packing">新增</button>
          </div>
        </header>

        ${lists.length === 0 ? `
          <div class="empty-state-center">尚無行李清單，點選右上角「新增」建立。</div>
        ` : `
          <div class="packing-list-wrap">
            ${lists.map((list) => {
              const total = (list.items || []).length;
              const packed = (list.items || []).filter((i) => i.isPacked).length;
              return `
                <div class="packing-list-card">
                  <button type="button" class="packing-list-main" data-open-packing="${list.id}">
                    <div class="packing-list-name">${escapeHtml(list.name)}</div>
                    <div class="caption">已準備 ${packed} / ${total} 項</div>
                  </button>
                  <button type="button" class="icon-btn-delete" data-del-packing="${list.id}" aria-label="刪除清單">
                    ${iconHtml('trash')}
                  </button>
                  <button type="button" data-open-packing="${list.id}" aria-label="開啟清單">
                    ${iconHtml('chevronRight', 'chevron')}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    document.getElementById('btn-add-packing').addEventListener('click', () => {
      openModal({
        title: '新增行李清單',
        confirmText: '建立',
        bodyHtml: `
          <div class="form-group">
            <label class="form-label" for="f-pack-name">清單名稱</label>
            <input class="form-input" id="f-pack-name" placeholder="例：北海道冬季裝備" />
          </div>
        `,
        onConfirm(el) {
          const name = el.querySelector('#f-pack-name').value.trim();
          if (!name) {
            showToast('請輸入清單名稱');
            return false;
          }
          state.packingLists.unshift({
            id: uid(),
            name,
            createdAt: new Date().toISOString(),
            items: [],
          });
          saveState();
          showToast(`已建立「${name}」`);
          render();
          return true;
        },
      });
    });

    root.querySelectorAll('[data-open-packing]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pushView({ view: 'packingDetail', listId: btn.dataset.openPacking });
      });
    });

    root.querySelectorAll('[data-del-packing]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const list = findPackingList(btn.dataset.delPacking);
        if (!list) return;
        if (!confirm(`確定要刪除「${list.name}」嗎？`)) return;
        state.packingLists = state.packingLists.filter((l) => l.id !== list.id);
        saveState();
        showToast('已刪除行李清單');
        render();
      });
    });
  }

  function renderPackingDetail(root, sub) {
    const list = findPackingList(sub.listId);
    if (!list) {
      popView();
      return;
    }

    const sortedItems = [...(list.items || [])].sort((a, b) => {
      if (Boolean(a.isPacked) !== Boolean(b.isPacked)) return a.isPacked ? 1 : -1;
      return (a.createdAt || 0) - (b.createdAt || 0);
    });

    root.innerHTML = `
      <div>
        <header class="sub-nav">
          <button type="button" class="sub-nav-back" id="nav-back">${iconHtml('chevronLeft')}<span>返回</span></button>
          <div class="sub-nav-title">${escapeHtml(list.name)}</div>
          <div class="sub-nav-action"></div>
        </header>

        <form class="packing-add-row" id="packing-add-form">
          <input class="packing-add-input" id="packing-item-input" placeholder="新增行李項目..." />
          <button type="submit" class="packing-add-btn">加入</button>
        </form>

        <div class="packing-list-wrap">
          ${sortedItems.length === 0 ? '<div class="empty-state-center">清單目前是空的，上方輸入項目並點「加入」。</div>' : sortedItems.map((item) => `
            <div class="packing-item-row">
              <button type="button" class="packing-item-toggle" data-toggle-item="${item.id}">
                <span style="color:${item.isPacked ? DAY_PALETTE[2] : 'var(--text-2)'};display:inline-flex;">
                  ${iconHtml(item.isPacked ? 'checkCircle' : 'circle')}
                </span>
                <span class="packing-item-text ${item.isPacked ? 'packed' : ''}">${escapeHtml(item.name)}</span>
              </button>
              <button type="button" class="icon-btn-delete" data-del-item="${item.id}" aria-label="刪除項目">
                ${iconHtml('trash')}
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    document.getElementById('nav-back').addEventListener('click', popView);

    document.getElementById('packing-add-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('packing-item-input');
      const name = input.value.trim();
      if (!name) return;
      list.items.push({ id: uid(), name, isPacked: false, createdAt: Date.now() });
      saveState();
      render();
      const nextInput = document.getElementById('packing-item-input');
      if (nextInput) nextInput.focus();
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

    root.querySelectorAll('[data-del-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        list.items = list.items.filter((i) => i.id !== btn.dataset.delItem);
        saveState();
        render();
      });
    });
  }

  // ─── 8. 個人頁 (ProfileView) ───
  function renderProfile(root) {
    const uniqueCountries = new Set(
      state.trips.map((t) => (t.country || '').trim()).filter(Boolean)
    ).size;
    const initial = (state.userName || 'K').trim().charAt(0).toUpperCase() || 'K';

    root.innerHTML = `
      <div class="page-pad">
        <div class="profile-head">
          <div class="avatar-lg">${escapeHtml(initial)}</div>
          <div class="profile-name">${escapeHtml(state.userName || 'K')}</div>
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

    const checkBtn = document.getElementById('btn-check-update');
    if (checkBtn) {
      checkBtn.addEventListener('click', async () => {
        showToast('正在檢查最新版本...');
        try {
          if ('serviceWorker' in navigator) {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg) await reg.update();
          }
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          }
          setTimeout(() => location.reload(), 350);
        } catch (_) {
          location.reload();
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

  function exportBackupJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      userName: state.userName || 'K',
      trips: state.trips.map((t) => ({
        title: t.title,
        city: t.city || '',
        country: t.country || '',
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
            return {
              title: s.title,
              category: s.category || '其他',
              startTime: dt.toISOString(),
              durationMinutes: Number(s.durationMinutes || 60),
              transitEstimate: s.transitEstimate || '',
              address: s.address || '',
              notes: s.notes || '',
              lat: typeof s.lat === 'number' ? s.lat : undefined,
              lng: typeof s.lng === 'number' ? s.lng : undefined,
            };
          }),
        })),
      })),
      packingLists: state.packingLists.map((l) => ({
        name: l.name,
        items: (l.items || []).map((i) => ({ name: i.name, isPacked: Boolean(i.isPacked) })),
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
        state.trips = data.trips.map((t) => {
          const sDate = normalizeYMD(t.startDate);
          const eDate = normalizeYMD(t.endDate);
          const days = Array.isArray(t.days) && t.days.length > 0
            ? t.days.map((d, idx) => ({
                id: uid(),
                dayIndex: typeof d.dayIndex === 'number' ? d.dayIndex : idx,
                date: normalizeYMD(d.date || addDaysYMD(sDate, idx)),
                stops: (d.stops || []).map((s) => ({
                  id: uid(),
                  title: s.title || '未命名站點',
                  category: s.category || '其他',
                  startTime: normalizeHHMM(s.startTime),
                  durationMinutes: Number(s.durationMinutes || 60),
                  transitEstimate: s.transitEstimate || '',
                  address: s.address || '',
                  notes: s.notes || '',
                  ...(typeof s.lat === 'number' && typeof s.lng === 'number' ? { lat: s.lat, lng: s.lng } : {}),
                })),
              }))
            : buildDaysRange(sDate, eDate);
          return {
            id: uid(),
            title: t.title || '未命名行程',
            city: t.city || '',
            country: t.country || '',
            startDate: sDate,
            endDate: eDate,
            isPinned: Boolean(t.isPinned),
            createdAt: new Date().toISOString(),
            days,
          };
        });

        state.packingLists = data.packingLists.map((l, lIdx) => ({
          id: uid(),
          name: l.name || '未命名清單',
          createdAt: new Date(Date.now() - lIdx * 1000).toISOString(),
          items: (l.items || []).map((item, iIdx) => ({
            id: uid(),
            name: item.name || '',
            isPacked: Boolean(item.isPacked),
            createdAt: iIdx + 1,
          })),
        }));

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

  // ─── 共用 Bottom Sheet Modal ───
  function openModal({ title, confirmText, bodyHtml, onMount, onConfirm }) {
    const root = document.getElementById('modal-root');
    root.classList.remove('closing');
    root.hidden = false;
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

  // ─── 註冊離線 Service Worker ───
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // 啟動
  render();
})();
