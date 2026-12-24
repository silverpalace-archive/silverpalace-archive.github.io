(() => {
  'use strict';

  const STORAGE_KEY = 'silver_palace_gacha_store_v1';
  // 旧版首次打开就会自动存下深色主题，分不清是不是用户选的，所以改版后换了新键
  const THEME_KEY = 'silver_palace_gacha_theme_v2';
  const FIRST_ROWS = 10;
  const MORE_ROWS = 100;

  // 角色名（国服简体和英文）→ 素材文件名，头像在 assets/avatars/，立绘在 assets/roles/
  const CHAR_SLUG_MAP = {
    灰姑娘: 'cinderella', Cinderella: 'cinderella',
    库拉蒂: 'kuladi', Gratia: 'kuladi',
    摩戈: 'moge', Morgane: 'moge',
    馨西亚二世: 'xinxia', 'Cynthia II': 'xinxia',
    汀思黎: 'tingsili', Tinsley: 'tingsili',
    雷可司: 'leikesi', Rex: 'leikesi',
    红蔷薇: 'hongqiangwei', 'Red Rose': 'hongqiangwei',
    侦探: 'detective', Detective: 'detective',
    格林: 'gelin', Grimm: 'gelin',
    劳伦: 'laolun', Lorin: 'laolun',
    法索: 'fasuo', Firtho: 'fasuo',
    边沁: 'bianqin', Bentham: 'bianqin',
    尔阁: 'erge', Argos: 'erge',
    考狄莱: 'kaodilai', Cordelia: 'kaodilai',
    蓝舌: 'lanshe', Skink: 'lanshe',
    梭闪: 'suoshan', Susan: 'suoshan',
    古科: 'guke', Gucia: 'guke',
    咯噔队长: 'gedeng', 'Captain Kaboom': 'gedeng',
    阿芙: 'afu', Alf: 'afu',
    菲斯: 'feisi', Feys: 'feisi',
    绊生: 'bansheng',
    // 官网上的另一种写法
    厄什栗: 'cinderella', 馨西亚: 'xinxia',
  };

  // 官方立绘在首屏的摆放，长度都以多数立绘的画布高度 1392px 为 1
  // x：人物中线到图片左边的距离；k：图片高度，默认 1；y：整体上移
  const ROLE_ART = {
    detective: { x: 0.51 },
    'detective-m': { x: 0.53 },
    afu: { x: 0.58 },
    bansheng: { x: 0.51 },
    bianqin: { x: 0.6 },
    cinderella: { x: 0.575 },
    erge: { x: 0.54 },
    fasuo: { x: 0.29, k: 0.879 },
    feisi: { x: 0.53 },
    gedeng: { x: 0.64, k: 1.205, y: 0.06 },
    gelin: { x: 0.56 },
    guke: { x: 0.53 },
    hongqiangwei: { x: 0.54 },
    kaodilai: { x: 0.4 },
    kuladi: { x: 0.51 },
    lanshe: { x: 0.55 },
    laolun: { x: 0.412, k: 0.876 },
    leikesi: { x: 0.58 },
    moge: { x: 0.69 },
    suoshan: { x: 0.52 },
    tingsili: { x: 0.53 },
    xinxia: { x: 0.443, k: 0.905 },
  };

  // 全部 71 种动机的官方名称（国服简体和英文）→ 卡面文件编号，图在 assets/motives/
  const MOTIVE_ART_MAP = {
    // 3★，18 种
    硬币之谜: '12031001', 'The Coin Mystery': '12031001',
    尖啸之谜: '12031002', 'The Bellowing Mystery': '12031002',
    功勋之谜: '12031003', 'The Unsung Merit Mystery': '12031003',
    醇厚之谜: '12032001', 'The Richness Mystery': '12032001',
    螯肢之谜: '12032002', 'The Pincers Mystery': '12032002',
    重金之谜: '12032003', 'The Sealed Fortune Mystery': '12032003',
    异类之谜: '12033001', 'The Aberrant Mystery': '12033001',
    狂速之谜: '12033002', 'The Furious Speed Mystery': '12033002',
    断尾之谜: '12033003', 'The Tailbreak Mystery': '12033003',
    守护之谜: '12034001', 'The Protection Mystery': '12034001',
    婉歌之谜: '12034002', 'The Soft Songs Mystery': '12034002',
    秘教之谜: '12034003', 'The Shadowed Cult Mystery': '12034003',
    铅弹之谜: '12035001', 'The Bullet Mystery': '12035001',
    刃风之谜: '12035002', 'The Blade Wind Mystery': '12035002',
    炮声之谜: '12035003', 'The Cannon Fire Mystery': '12035003',
    糊涂之谜: '12036001', 'The Fatuity Mystery': '12036001',
    馥郁之谜: '12036002', 'The Rich Fragrance Mystery': '12036002',
    宝匣之谜: '12036003', 'The Treasure Casket Mystery': '12036003',

    // 4★，39 种
    求知欲之谜: '12041001', 'The Curiosity Mystery': '12041001',
    洞若观火之谜: '12041002', 'The Lucidity Mystery': '12041002',
    白银失窃之谜: '12041005', 'The Stolen Silver Mystery': '12041005',
    堇花凋零之谜: '12041008', 'The Withering Violets Mystery': '12041008',
    // 这两张卡面的编号和游戏里的动机编号不一致，以画面为准
    围猎者之谜: '12041009', 'The Hunted Hunter Mystery': '12041009',
    雏鸟破壳之谜: '12041010', 'The Hatching Fledgling Mystery': '12041010',
    心跳率之谜: '12042001', 'The Heart Rate Mystery': '12042001',
    形式主义之谜: '12042002', 'The Formalism Mystery': '12042002',
    野家族之谜: '12042003', 'The Wild Ones Mystery': '12042003',
    死体苏生之谜: '12042004', 'The Resurrection Mystery': '12042004',
    无声雨之谜: '12042005', 'The Silent Rain Mystery': '12042005',
    生死相依之谜: '12042006', 'The Entwined Fates Mystery': '12042006',
    昔日身影之谜: '12042008', 'The Remembered Figure Mystery': '12042008',
    死者降灵之谜: '12042009', 'The Conjuring Mystery': '12042009',
    办公室之谜: '12043001', 'The Office Mystery': '12043001',
    机械造物之谜: '12043002', 'The Mechanical Creations Mystery': '12043002',
    不朽皮囊之谜: '12043003', 'The Undying Flesh Mystery': '12043003',
    劳作群蜂之谜: '12043004', 'The Toiling Bees Mystery': '12043004',
    异鳞漂泊之谜: '12043005', 'The Scaled Sojourner Mystery': '12043005',
    地下棺椁之谜: '12043007', 'The Buried Coffin Mystery': '12043007',
    繁盛辉光之谜: '12044001', 'The Prosperity Mystery': '12044001',
    青春期之谜: '12044002', 'The Adolescence Mystery': '12044002',
    旧日圣人之谜: '12044003', 'The Bygone Saint Mystery': '12044003',
    塔间振翅之谜: '12044005', 'The Wingbeats Among Towers Mystery': '12044005',
    新生庆典之谜: '12044006', 'The Rite of Awakening Mystery': '12044006',
    焚尽灰姑娘之谜: '12044008', 'The Burned to Cinders Mystery': '12044008',
    象牙塔之谜: '12045001', 'The Ivory Tower Mystery': '12045001',
    小大人之谜: '12045002', 'The Would-Be Adult Mystery': '12045002',
    细针脚之谜: '12045003', 'The Fine Stitches Mystery': '12045003',
    空铠甲之谜: '12045004', 'The Empty Armour Mystery': '12045004',
    思维宫殿之谜: '12045005', 'The Mind Palace Mystery': '12045005',
    始圣母之谜: '12045006', 'The Primordial Mother Mystery': '12045006',
    永恒号之谜: '12045007', 'The Evermore Mystery': '12045007',
    假真心之谜: '12046001', 'The Duplicity Mystery': '12046001',
    闪光灯之谜: '12046002', 'The Flashbulb Mystery': '12046002',
    庆典冷饮之谜: '12046003', 'The Festival Drinks Mystery': '12046003',
    小聪明之谜: '12046004', 'The Clever Tricks Mystery': '12046004',
    无魂者之谜: '12046005', 'The Soulless Mystery': '12046005',
    狩猎眼之谜: '12046008', 'The Hunting Eye Mystery': '12046008',

    // 5★，14 种
    镜中你我之谜: '12051001', 'The Doppelganger Mystery': '12051001',
    秩序与罚之谜: '12051002', 'The Ordinance Mystery': '12051002',
    小飞侠之谜: '12051003', 'The Peter Pan Mystery': '12051003',
    骑士精神之谜: '12052001', 'The Chivalry Mystery': '12052001',
    灰姑娘之谜: '12052002', 'The Cinderella Mystery': '12052002',
    石中流火之谜: '12053001', 'The Burning Stone Mystery': '12053001',
    小红帽之谜: '12053002', 'The Little Red Riding Hood Mystery': '12053002',
    隐秘齿轮之谜: '12053003', 'The Unrecognised Gear Mystery': '12053003',
    小美人鱼之谜: '12054001', 'The Little Mermaid Mystery': '12054001',
    血洗礼之谜: '12055001', 'The Bloodbath Mystery': '12055001',
    爱与死之谜: '12055002', 'The Love and Death Mystery': '12055002',
    白雪公主之谜: '12055003', 'The Snow White Mystery': '12055003',
    午间梦之谜: '12056001', 'The Daydream Mystery': '12056001',
    睡美人之谜: '12056002', 'The Sleeping Beauty Mystery': '12056002',
  };

  // 圆形头像默认取卡面正中，这几张的人物偏在一侧，按百分比左右挪
  const MOTIVE_FOCUS = { 12053001: 81, 12053003: 4, 12055001: 76, 12055002: 70 };

  // 国际服的记录是繁体，先逐字转成简体再查上面两张表，只收录这些名字用到的字
  const TRAD_TO_SIMP = {
    亞: '亚', 俠: '侠', 倫: '伦', 偵: '侦', 盡: '尽', 勳: '勋', 勛: '勋', 勞: '劳', 嘯: '啸',
    蘇: '苏', 甦: '苏', 圍: '围', 塗: '涂', 夢: '梦', 宮: '宫', 寶: '宝', 幣: '币', 庫: '库',
    彈: '弹', 恆: '恒', 愛: '爱', 慶: '庆', 慾: '欲', 斷: '断', 槨: '椁', 機: '机', 殼: '壳',
    無: '无', 燈: '灯', 爾: '尔', 獵: '猎', 異: '异', 砲: '炮', 祕: '秘', 禮: '礼', 竊: '窃',
    紅: '红', 細: '细', 絆: '绊', 維: '维', 罰: '罚', 義: '义', 聖: '圣', 聰: '聪', 聲: '声',
    腳: '脚', 與: '与', 舊: '旧', 萊: '莱', 薔: '蔷', 藍: '蓝', 號: '号', 觀: '观', 謎: '谜',
    護: '护', 輝: '辉', 輪: '轮', 辦: '办', 邊: '边', 針: '针', 鉛: '铅', 銀: '银', 鎧: '铠',
    鏡: '镜', 長: '长', 閃: '闪', 間: '间', 閣: '阁', 隊: '队', 隱: '隐', 雛: '雏', 靈: '灵',
    類: '类', 風: '风', 飛: '飞', 飲: '饮', 騎: '骑', 體: '体', 魚: '鱼', 鱗: '鳞', 鳥: '鸟',
    齒: '齿',
  };

  // 每一抽出五星的概率，数字来自官方 2026-12-19 的工作室信笺；首演剧目的信笺里没写，取自玩家攻略
  // base 是基础概率，peak 是必得前一抽的概率，off 是限时池里歪出常驻五星的概率
  // 第 66 抽起逐抽递增，每一抽涨多少官方没有写，ramp 是按官方给的综合概率倒推出来的
  const ODDS = {
    limitedRole: { base: 0.004, peak: 0.3, ramp: 1.88, off: 0.004 },
    limitedMotive: { base: 0.004, peak: 0.144, ramp: 1.15, off: 0.004 },
    standard: { base: 0.008, peak: 0.358, ramp: 1, off: 0 },
    debut: { base: 0.008, peak: 0.008, ramp: 1, off: 0 },
  };

  // 《白银之城》5 个卡池的规则与横幅
  // 限时池的保底是必得当期限定 5★，歪了不重置，出了当期限定才从头数
  // 固定剧目累计满 pickAt 抽，可以在「启幕自荐」自选一名五星角色，只能选一次
  const POOL_CONFIGS = [
    {
      id: '2001',
      name: '限时剧目',
      deco: 'Repertoire',
      subtitle: '限定角色',
      banner: './assets/banner-2001.webp',
      hardPity: 100,
      odds: ODDS.limitedRole,
      hasLimitedUp: true,
      maxTotalPulls: null,
    },
    {
      id: '3001',
      name: '限时独白',
      deco: 'Monologue',
      subtitle: '限定动机',
      banner: './assets/banner-3001.webp',
      hardPity: 80,
      odds: ODDS.limitedMotive,
      hasLimitedUp: true,
      maxTotalPulls: null,
    },
    {
      id: '1001',
      name: '固定剧目',
      deco: 'Repertoire',
      subtitle: '常驻角色',
      banner: './assets/banner-1001.webp',
      hardPity: 80,
      odds: ODDS.standard,
      hasLimitedUp: false,
      pickAt: 200,
      maxTotalPulls: null,
    },
    {
      id: '1002',
      name: '固定独白',
      deco: 'Monologue',
      subtitle: '常驻动机',
      banner: './assets/banner-1002.webp',
      hardPity: 80,
      odds: ODDS.standard,
      hasLimitedUp: false,
      maxTotalPulls: null,
    },
    {
      id: '4001',
      name: '首演剧目',
      deco: 'Repertoire',
      subtitle: '新手角色',
      banner: './assets/banner-4001.webp',
      hardPity: 50,
      odds: ODDS.debut,
      hasLimitedUp: false,
      maxTotalPulls: 50,
    },
  ];

  const POOL_MAP = Object.fromEntries(POOL_CONFIGS.map((p) => [p.id, p]));

  // 限时剧目、限时独白每一期的名字和当期限定，来自官方的版本日历和卡池公告，两个卡池同一天换期
  // from 是开始时的服务器时间，和记录里的时间一致，下一期开始时上一期就结束；tint 是官方日历上这一期的底色，\u200b 是名字太长时换行的地方
  // cover 是这一期在「破幕」里的封面，没写就沿用上一期的，最早一期用卡池自己的 banner
  // 1 月 25 日随版本更新换期，官方没写几点。停服更新时抽不了，写 6 点不会分错
  // 官方公布新一期后，加在最后一行前面。最后一行是已公布的日程到哪天为止，在那以后抽的先单独归成一期
  const PERIODS = [
    {
      from: '2026-12-14 00:00:00',
      tint: '#a55f2b',
      shows: {
        2001: { title: '蝼蚁的复仇', up: '灰姑娘' },
        3001: { title: '她心、炉芯', up: '石中流火之谜' },
      },
    },
    {
      from: '2027-01-04 12:00:00',
      tint: '#984145',
      shows: {
        2001: { title: '血色圣像\u200b枝头的玫瑰', up: '红蔷薇', cover: 'banner-2001-20270104.webp' },
        3001: { title: '蔷薇战争', up: '血洗礼之谜', cover: 'banner-3001-20270104.webp' },
      },
    },
    {
      from: '2027-01-25 06:00:00',
      tint: '#4a6fa9',
      shows: {
        2001: { title: '暮色晨星', up: '绊生', cover: 'banner-2001-20270125.webp' },
        // 这一期的限定动机官方还没公布，封面先用主视觉里的绊生
        3001: { title: '无愿无回', cover: 'banner-3001-20270125.webp' },
      },
    },
    { from: '2027-02-18 06:00:00' },
  ];

  // 评价档位：同样的抽数，手气排在前 max 以内就落在这一档
  const VERDICTS = [
    { max: 0.2, cn: '白银眷顾', en: 'Silver Blessed' },
    { max: 0.5, cn: '稳健破幕', en: 'Sharp Deduction' },
    { max: 0.8, cn: '循迹而行', en: 'Steady Trail' },
    { max: 1, cn: '迷雾深潜', en: 'Deep Fog' },
  ];
  const NO_VERDICT = { cn: '静待破幕', en: 'Awaiting Curtain' };

  const LUCK_NAMES = { lucky: '欧', normal: '平', unlucky: '非' };

  const STAR_FILTERS = [
    { id: 'high', label: '4★ 以上', test: (r) => r.star >= 4 },
    { id: '5', label: '5★', test: (r) => r.star === 5 },
    { id: '5up', label: '5★ UP', test: (r) => r.star === 5 && r.isUp },
    { id: '4', label: '4★', test: (r) => r.star === 4 },
    { id: '3', label: '3★', test: (r) => r.star === 3 },
    { id: 'all', label: '全部', test: () => true },
  ];

  const NO_VALUE = '–';
  const SPARK = '<svg aria-hidden="true"><use href="#i-spark" /></svg>';

  const isNarrow = window.matchMedia('(max-width: 980px)');
  const isPhone = window.matchMedia('(max-width: 619px)');

  const state = {
    store: { activeUid: '', accounts: {} },
    analysis: null,
    fivePool: '',
    fiveFrom: 0,
    periodAt: 0,
    filterPool: 'all',
    filterStar: 'high',
    sortDesc: true,
    searchQuery: '',
    shownRows: FIRST_ROWS,
  };

  const el = {
    navLinks: document.getElementById('nav-links'),
    account: document.getElementById('account'),
    btnAccount: document.getElementById('btn-account'),
    accountLabel: document.getElementById('account-label'),
    accountMenu: document.getElementById('account-menu'),
    accountList: document.getElementById('account-list'),
    accountUpdated: document.getElementById('account-updated'),
    btnExport: document.getElementById('btn-export'),
    btnClear: document.getElementById('btn-clear'),
    btnImport: document.getElementById('btn-import'),
    btnCopySummary: document.getElementById('btn-copy-summary'),
    btnTheme: document.getElementById('btn-theme'),
    hero: document.getElementById('hero'),
    heroSky: document.getElementById('hero-sky'),
    heroDeco: document.getElementById('hero-deco'),
    figure: document.getElementById('figure'),
    emptyState: document.getElementById('empty-state'),
    overview: document.getElementById('overview'),
    verdict: document.getElementById('verdict'),
    luckRank: document.getElementById('luck-rank'),
    dateRange: document.getElementById('date-range'),
    gauge: document.getElementById('gauge'),
    stats: document.getElementById('stats'),
    fives: document.getElementById('fives'),
    legend: document.getElementById('legend'),
    fivesPager: document.getElementById('fives-pager'),
    fivesPage: document.getElementById('fives-page'),
    fivesBody: document.getElementById('fives-body'),
    fivesTabs: document.getElementById('fives-tabs'),
    fivesPanel: document.getElementById('fives-panel'),
    fivesDeco: document.getElementById('fives-deco'),
    fivesList: document.getElementById('fives-list'),
    fivesNone: document.getElementById('fives-none'),
    pity: document.getElementById('pity'),
    dashboard: document.getElementById('dashboard'),
    paperDraft: document.getElementById('paper-draft'),
    poolCards: document.getElementById('pool-cards'),
    poolRest: document.getElementById('pool-rest'),
    calendar: document.getElementById('calendar'),
    calendarPager: document.getElementById('calendar-pager'),
    secRecords: document.getElementById('sec-records'),
    starTabs: document.getElementById('star-tabs'),
    poolFilter: document.getElementById('pool-filter'),
    btnSort: document.getElementById('btn-sort'),
    searchInput: document.getElementById('search-input'),
    records: document.getElementById('records'),
    btnMore: document.getElementById('btn-more'),
    btnLess: document.getElementById('btn-less'),
    importDialog: document.getElementById('import-dialog'),
    btnCloseImport: document.getElementById('btn-close-import'),
    importText: document.getElementById('import-text'),
    importError: document.getElementById('import-error'),
    btnConfirmImport: document.getElementById('btn-confirm-import'),
    fileInput: document.getElementById('file-input'),
    dropOverlay: document.getElementById('drop-overlay'),
    toast: document.getElementById('toast'),
  };

  // ---------- 工具函数 ----------

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeCnKey(name) {
    return String(name || '')
      .trim()
      .replace(/./g, (ch) => TRAD_TO_SIMP[ch] || ch);
  }

  function isMotive(item) {
    return /动机|動機|motive/i.test(item.type) || Boolean(resolveMotiveArt(item.name));
  }

  function resolveSlug(name) {
    const key = normalizeCnKey(name);
    return CHAR_SLUG_MAP[key] || CHAR_SLUG_MAP[key.split(/[·・\s]/)[0]] || null;
  }

  function resolveMotiveArt(name) {
    const id = MOTIVE_ART_MAP[normalizeCnKey(name)];
    return id ? `./assets/motives/${id}.webp` : null;
  }

  function resolveThumb(item) {
    if (isMotive(item)) return resolveMotiveArt(item.name);
    const slug = resolveSlug(item.name);
    return slug ? `./assets/avatars/${slug}.webp` : null;
  }

  // 动机没有立绘，新角色的立绘也可能还没收录
  function resolveRole(item) {
    const slug = isMotive(item) ? null : resolveSlug(item.name);
    return ROLE_ART[slug] ? slug : null;
  }

  function showToast(msg, type = 'success') {
    el.toast.textContent = msg;
    el.toast.classList.toggle('error', type === 'error');
    el.toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.toast.hidden = true;
    }, 5200);
  }

  // 数据整个换掉以后直接回到首屏，不走平滑滚动
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function formatPct(num, total, digits = 2) {
    return `${(total ? (num / total) * 100 : 0).toFixed(digits)}%`;
  }

  function formatRegion(region) {
    if (/^cn$/i.test(region)) return '国服';
    return /^global$/i.test(region) ? '国际服' : `国际服 ${region.toUpperCase()}`;
  }

  function formatAvg(value) {
    return value == null ? NO_VALUE : value.toFixed(1);
  }

  function average(list, key) {
    return list.length ? list.reduce((sum, item) => sum + item[key], 0) / list.length : null;
  }

  function dateSpan(rows) {
    let minDate = '';
    let maxDate = '';
    for (const { date } of rows) {
      if (!minDate || date < minDate) minDate = date;
      if (date > maxDate) maxDate = date;
    }
    return { minDate, maxDate };
  }

  // 同一年内的记录不写年份，同一天的只写一次。isBrief 时跨年的只写到月，手机上才和评价排得下一行
  function formatSpan({ minDate, maxDate }, isBrief = false) {
    const isSameYear = minDate.slice(0, 4) === maxDate.slice(0, 4);
    const end = isBrief && !isSameYear ? 7 : 10;
    const [from, to] = [minDate, maxDate].map((date) => date.slice(isSameYear ? 5 : 0, end));
    return from === to ? from : `${from} 至 ${to}`;
  }

  function levelToStar(level) {
    const lv = Number(level);
    if (lv >= 3) return 5;
    if (lv >= 1) return 4;
    return 3;
  }

  function isUpLevel(level) {
    const lv = Number(level);
    return lv === 4 || lv === 2;
  }

  // ---------- 概率 ----------

  // 这一轮第 n 抽出五星的概率，限时池只算当期限定
  function hitRate({ hardPity, odds }, n) {
    if (n >= hardPity) return 1;
    if (n <= 65) return odds.base;
    return odds.base + (odds.peak - odds.base) * ((n - 65) / (hardPity - 66)) ** odds.ramp;
  }

  // 已经垫了 from 抽，再抽 count 抽以内出五星的概率，withOff 时把歪的也算上
  function chanceWithin(pool, from, count, withOff = false) {
    let miss = 1;
    for (let n = from + 1; n <= from + count; n++) {
      miss *= Math.max(1 - hitRate(pool, n) - (withOff ? pool.odds.off : 0), 0);
    }
    return 1 - miss;
  }

  // 一个五星来得早不早：最早出的四分之一是欧，最晚出的四分之一是非，中间一半是平
  // 正好同一抽出的人算一半，不然首演剧目里吃满保底的多数人都会算成非
  function rateLuck(pool, cost, withOff) {
    const earlier = (chanceWithin(pool, 0, cost - 1, withOff) + chanceWithin(pool, 0, cost, withOff)) / 2;
    if (earlier <= 0.25) return 'lucky';
    return earlier <= 0.75 ? 'normal' : 'unlucky';
  }

  // 按概率抽同样多抽，出 0 到 max 个五星各有多大可能
  // at 的一行是一种已垫抽数，一列是一种五星个数；多出的最后一行给出过五星、不再有保底的新手池
  function spreadOf(pool, max) {
    const { hardPity, odds, maxTotalPulls, total } = pool;
    const rates = Array.from({ length: hardPity }, (_, row) => hitRate(pool, row + 1)).concat(odds.base);
    const cols = max + 2;
    let at = new Float64Array(rates.length * cols);
    at[0] = 1;
    for (let i = 0; i < total; i++) {
      const next = new Float64Array(at.length);
      rates.forEach((hit, row) => {
        const off = Math.min(odds.off, 1 - hit);
        const afterHit = (maxTotalPulls ? hardPity : 0) * cols;
        const afterMiss = Math.min(row + 1, hardPity) * cols;
        for (let n = 0; n <= max; n++) {
          const p = at[row * cols + n];
          if (p < 1e-15) continue;
          next[afterHit + n + 1] += p * hit;
          next[afterMiss + n + 1] += p * off;
          next[afterMiss + n] += p * (1 - hit - off);
        }
      });
      at = next;
    }
    const spread = new Array(max + 1).fill(0);
    at.forEach((p, i) => {
      if (i % cols <= max) spread[i % cols] += p;
    });
    return spread;
  }

  // 和按概率抽了同样多抽的人比，五星比你少、一样多、比你多的各占多少
  function compareLuck(pools, total5) {
    let all = [1];
    for (const pool of pools) {
      const spread = spreadOf(pool, total5);
      all = spread.map((_, n) => spread.reduce((sum, p, i) => sum + p * (all[n - i] || 0), 0));
    }
    const same = all[total5] || 0;
    const less = all.slice(0, total5).reduce((sum, p) => sum + p, 0);
    return { less, same, more: Math.max(1 - less - same, 0) };
  }

  // ---------- 主题切换 ----------

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const label = theme === 'noir' ? '切换到浅色（白银卷宗）' : '切换到深色（暗夜剧场）';
    el.btnTheme.title = label;
    el.btnTheme.setAttribute('aria-label', label);
  }

  function buildPowerShellCommand() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      const baseDir = new URL('./', window.location.href).href;
      const scriptUrl = new URL('./fetch_gacha.ps1', baseDir).href;
      return `$env:SP_WEB_URL="${baseDir}"; $wc=New-Object Net.WebClient; $wc.Encoding=[Text.Encoding]::UTF8; iex $wc.DownloadString("${scriptUrl}")`;
    }
    return 'powershell -ExecutionPolicy Bypass -File .\\fetch_gacha.ps1';
  }

  // ---------- 本地存储 ----------

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.accounts) {
          state.store = parsed;
        }
      }
    } catch {
      state.store = { activeUid: '', accounts: {} };
    }
  }

  function saveStore() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.store));
  }

  // ---------- 压缩码解码 (SP1: / SPT1:) ----------

  async function decodeCompressedToken(token) {
    const match = token.trim().match(/^(?:SP1|SPT1):([A-Za-z0-9+/=_-]+)$/);
    if (!match) {
      throw new Error('无法识别的导入码格式');
    }
    let b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) b64 += '=';

    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

    if (typeof DecompressionStream === 'undefined') {
      throw new Error('浏览器版本太旧，读不了导入码，请改用 JSON 文件导入');
    }

    const ds = new DecompressionStream('gzip');
    const writer = ds.writable.getWriter();
    const writePromise = writer.write(bytes).then(() => writer.close());
    writePromise.catch(() => {});

    const reader = ds.readable.getReader();
    const chunks = [];
    let totalLen = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      totalLen += value.byteLength;
    }
    await writePromise;

    const merged = new Uint8Array(totalLen);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder('utf-8').decode(merged));
  }

  // ---------- 数据标准化与有序重叠合并 ----------

  function normalizeRecord(raw, fallbackPoolName) {
    if (!raw || typeof raw !== 'object') return null;
    const item_name = String(raw.item_name ?? raw.n ?? '').trim();
    const date = String(raw.date ?? raw.d ?? '').trim();
    if (!item_name || !date) return null;
    return {
      pool_type_name: String(raw.pool_type_name ?? raw.p ?? fallbackPoolName ?? ''),
      item_name,
      item_type_name: String(raw.item_type_name ?? raw.t ?? ''),
      date,
      level: Number(raw.level ?? raw.l ?? 0),
    };
  }

  // 本站的文件按卡池编号存成对象。silverpalace-toolkit 导出的 1.1 版是数组，1.0 版只有一个卡池，直接写在最外层
  function listPools(payload) {
    if (Array.isArray(payload?.pools)) return payload.pools.map((pool) => [pool?.pool_id, pool]);
    if (payload?.pools && typeof payload.pools === 'object') return Object.entries(payload.pools);
    return Array.isArray(payload?.records) ? [[payload.pool_id, payload]] : null;
  }

  function normalizeImportPayload(payload) {
    const entries = listPools(payload);
    if (!entries) {
      throw new Error('内容不是《白银之城》的破幕记录');
    }
    if (entries.some(([poolId]) => !/^\d{4,}$/.test(poolId))) {
      throw new Error('认不出这份记录里的卡池，没有导入');
    }

    // toolkit 只用在国际服，文件里不写是哪个区
    const isToolkit = payload.game === 'silver-palace';
    const roleId = String(payload.role_id || payload.uid || 'unknown');
    const region = String(payload.region || (isToolkit ? '' : 'cn'));
    const exportedAt = String(payload.exported_at || new Date().toISOString());
    const pools = {};

    for (const [poolId, poolObj] of entries) {
      if (!poolObj || !Array.isArray(poolObj.records)) continue;
      const fallbackName = poolObj.pool_name || POOL_MAP[poolId]?.name || `卡池 ${poolId}`;
      const normalized = [];
      for (const r of poolObj.records) {
        const rec = normalizeRecord(r, fallbackName);
        if (rec) normalized.push(rec);
      }
      pools[poolId] = {
        pool_id: String(poolId),
        pool_name: fallbackName,
        records: normalized,
      };
    }

    if (Object.keys(pools).length === 0) {
      throw new Error('里面没有找到破幕记录');
    }

    return { role_id: roleId, region, exported_at: exportedAt, pools };
  }

  // 同一条记录换个语言导出，名字就不一样，所以只比时间和星级
  function recSig(r) {
    return `${r.date}|${r.level}`;
  }

  function findSubarrayIndex(haystack, needle) {
    if (!needle.length || needle.length > haystack.length) return -1;
    outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
      for (let j = 0; j < needle.length; j++) {
        if (haystack[i + j] !== needle[j]) continue outer;
      }
      return i;
    }
    return -1;
  }

  function findSuffixPrefixOverlap(firstSigs, secondSigs) {
    const maxLen = Math.min(firstSigs.length, secondSigs.length);
    for (let len = maxLen; len >= 1; len--) {
      let match = true;
      const offset = firstSigs.length - len;
      for (let i = 0; i < len; i++) {
        if (firstSigs[offset + i] !== secondSigs[i]) {
          match = false;
          break;
        }
      }
      if (match) return len;
    }
    return 0;
  }

  function mergePoolRecords(oldRecs, newRecs) {
    if (!oldRecs || oldRecs.length === 0) return { merged: [...newRecs], added: newRecs.length };
    if (!newRecs || newRecs.length === 0) return { merged: [...oldRecs], added: 0 };

    const oldSigs = oldRecs.map(recSig);
    const newSigs = newRecs.map(recSig);

    if (findSubarrayIndex(oldSigs, newSigs) !== -1) {
      return { merged: [...oldRecs], added: 0 };
    }
    if (findSubarrayIndex(newSigs, oldSigs) !== -1) {
      return { merged: [...newRecs], added: newRecs.length - oldRecs.length };
    }

    const ovNewOld = findSuffixPrefixOverlap(newSigs, oldSigs);
    const ovOldNew = findSuffixPrefixOverlap(oldSigs, newSigs);

    if (ovNewOld > 0 && ovNewOld >= ovOldNew) {
      const merged = [...newRecs, ...oldRecs.slice(ovNewOld)];
      return { merged, added: merged.length - oldRecs.length };
    }
    if (ovOldNew > 0) {
      const merged = [...oldRecs, ...newRecs.slice(ovOldNew)];
      return { merged, added: merged.length - oldRecs.length };
    }

    const merged = newRecs[0].date >= oldRecs[0].date ? [...newRecs, ...oldRecs] : [...oldRecs, ...newRecs];
    return { merged, added: newRecs.length };
  }

  function upsertAccountData(normalized) {
    const uid = normalized.role_id;
    const existing = state.store.accounts[uid] || {
      role_id: uid,
      region: normalized.region,
      updated_at: normalized.exported_at,
      pools: {},
    };

    let totalAdded = 0;
    for (const [poolId, incoming] of Object.entries(normalized.pools)) {
      const prevRecs = existing.pools[poolId]?.records || [];
      const { merged, added } = mergePoolRecords(prevRecs, incoming.records);
      totalAdded += added;
      existing.pools[poolId] = {
        pool_id: poolId,
        pool_name: incoming.pool_name || existing.pools[poolId]?.pool_name || POOL_MAP[poolId]?.name || poolId,
        records: merged,
      };
    }

    existing.region = normalized.region || existing.region || 'global';
    existing.updated_at = normalized.exported_at || new Date().toISOString();
    state.store.accounts[uid] = existing;
    state.store.activeUid = uid;
    saveStore();

    return { uid, totalAdded };
  }

  // ---------- 核心统计分析 ----------

  // 这一抽在第几期：已经开始的里面最后一期
  function findPeriod(date) {
    return Math.max(PERIODS.filter((p) => date >= p.from).length - 1, 0);
  }

  // 限时池的封面跟着当期换
  function findBanner(pool, now) {
    const covers = PERIODS.filter((p) => now >= p.from).map((p) => p.shows?.[pool.id]?.cover);
    const cover = covers.filter(Boolean).pop();
    return cover ? `./assets/${cover}` : pool.banner;
  }

  function analyzePool(poolId, rawPool) {
    const cfg = POOL_MAP[poolId] || {
      id: poolId,
      name: `卡池 ${poolId}`,
      deco: '',
      subtitle: '其他',
      banner: './assets/banner-1001.webp',
      hardPity: 80,
      odds: ODDS.standard,
      hasLimitedUp: false,
      maxTotalPulls: null,
    };
    const name = rawPool?.pool_name || cfg.name;
    let pity5 = 0;
    let pity4 = 0;
    // 这一轮保底已经垫了多少抽，中途歪在哪几抽
    let mainPity = 0;
    let offAt = [];

    // 原始记录由新到旧，保底要从最早的一抽数起
    const rows = [...(rawPool?.records || [])].reverse().map((rec, index) => {
      const row = {
        poolId,
        poolName: name,
        seq: index + 1,
        date: rec.date,
        name: rec.item_name,
        type: rec.item_type_name,
        star: levelToStar(rec.level),
        isUp: isUpLevel(rec.level),
        isOff: false,
        pity: null,
        cost: null,
        offAt: [],
        luck: '',
        period: cfg.hasLimitedUp ? findPeriod(rec.date) : null,
        held: 0,
      };
      pity5 += 1;
      pity4 += 1;
      mainPity += 1;

      if (row.star === 5) {
        // pity 从上一个五星数起，用来算五星平均；cost 从这一轮保底的头数起，歪了接着数
        row.pity = pity5;
        row.cost = mainPity;
        row.offAt = offAt;
        row.isOff = cfg.hasLimitedUp && !row.isUp;
        row.luck = rateLuck(cfg, mainPity, row.isOff);
        if (row.isOff) {
          offAt = [...offAt, mainPity];
        } else {
          offAt = [];
          mainPity = 0;
        }
        pity5 = 0;
      } else if (row.star === 4) {
        pity4 = 0;
      }
      // 抽完这一抽，保底垫了多少
      row.held = mainPity;
      return row;
    });

    const fiveStars = rows.filter((r) => r.star === 5).reverse();
    const limitedUps = cfg.hasLimitedUp ? fiveStars.filter((f) => f.isUp) : [];
    const count4 = rows.filter((r) => r.star === 4).length;

    return {
      ...cfg,
      ...dateSpan(rows),
      name,
      rows,
      total: rows.length,
      isFinished: Boolean(cfg.maxTotalPulls) && rows.length >= cfg.maxTotalPulls,
      fiveStars,
      limitedUps,
      count4,
      avgPity5: average(fiveStars, 'pity'),
      avgUpPity: average(limitedUps, 'cost'),
      avgPity4: count4 ? rows.length / count4 : null,
      currentPity4: pity4,
      mainPity,
    };
  }

  // 限时池按期归拢：每一期两个卡池各抽了多少、出了哪些五星
  function groupByPeriod(pools, now) {
    const limited = pools.filter((p) => p.hasLimitedUp);
    const periods = PERIODS.map(({ from, tint, shows }, index) => {
      const to = PERIODS[index + 1]?.from;
      const lanes = limited.map((pool) => {
        const rows = pool.rows.filter((r) => r.period === index);
        const { title = `新一期${pool.name}`, up = '' } = shows?.[pool.id] || {};
        return { id: `${pool.id}@${index}`, pool, title, up, rows, fives: rows.filter((r) => r.star === 5).reverse() };
      });
      const total = lanes.reduce((sum, lane) => sum + lane.rows.length, 0);
      return { from, to, tint, lanes, total, isNamed: Boolean(shows), isOver: now >= to, isAhead: now < from };
    }).filter((p) => p.isNamed || p.total);

    // 从抽过的第一期排起，没抽过就从当期排起；至少排三期，日历才铺得满
    const first = periods.findIndex((p) => p.total || !p.isOver);
    return periods.slice(Math.max(Math.min(first < 0 ? periods.length : first, periods.length - 3), 0));
  }

  function analyzeAccount(account) {
    const poolIds = [
      ...POOL_CONFIGS.map((c) => c.id),
      ...Object.keys(account.pools).filter((id) => !POOL_MAP[id]),
    ];
    const pools = poolIds.map((id) => analyzePool(id, account.pools[id]));
    const rows = pools.flatMap((p) => p.rows);
    const fives = pools
      .flatMap((p) => p.fiveStars)
      .sort((x, y) => y.date.localeCompare(x.date) || y.seq - x.seq);
    const limitedFives = pools.filter((p) => p.hasLimitedUp).flatMap((p) => p.fiveStars);
    const limitedUps = pools.flatMap((p) => p.limitedUps);
    const span = dateSpan(rows);
    // 现在的服务器时间（东八区）。电脑时间不准时，以记录里最晚的一抽为准
    const clock = new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
    const now = clock > span.maxDate ? clock : span.maxDate;

    return {
      ...span,
      now,
      roleId: account.role_id,
      region: account.region || 'cn',
      updatedAt: account.updated_at || '',
      pools,
      periods: groupByPeriod(pools, now),
      rows,
      fives,
      total: rows.length,
      total5: fives.length,
      total4: rows.filter((r) => r.star === 4).length,
      avgPity5: average(fives, 'pity'),
      avgUpPity: average(limitedUps, 'cost'),
      limitedFiveCount: limitedFives.length,
      limitedUpCount: limitedUps.length,
      luck: compareLuck(pools, fives.length),
    };
  }

  // ---------- 首屏背景与立绘 ----------

  // 等高线、星屑、沙丘，按首屏实际大小绘制
  function drawSky() {
    const w = el.hero.clientWidth;
    const h = el.hero.clientHeight;
    const narrow = isNarrow.matches;

    let lines = '';
    for (let i = 0; i < 34; i++) {
      const depth = i / 33;
      const base = h * 0.42 + depth ** 1.3 * h * 0.44;
      const amp = 5 + depth * 30;
      const points = [];
      for (let x = -24; x <= w + 24; x += 24) {
        const swell = Math.sin(x * 0.0042 + i * 0.17) * amp * Math.sin((x / w) * 3 + i * 0.06);
        const ripple = Math.sin(x * 0.012 + i * 0.1) * amp * 0.24;
        points.push(`${x} ${(base + swell + ripple).toFixed(1)}`);
      }
      lines += `<path d="M${points.join('L')}" stroke-opacity="${(0.05 + 0.13 * depth).toFixed(3)}" />`;
    }

    // 固定种子，重绘时星屑不会乱跳
    let seed = 7;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let dust = '';
    for (let i = 0; i < (narrow ? 34 : 88); i++) {
      const x = random() * w;
      const y = 70 + random() ** 0.8 * h * 0.72;
      const r = 0.6 + random() * 1.5;
      const opacity = (0.3 + random() * 0.6).toFixed(2);
      const behindText = narrow ? y > h * 0.3 || (w > 600 && x < w * 0.58) : x < w * 0.56 && y > 90;
      if (behindText) continue;
      dust +=
        i % 11 === 0
          ? `<path d="M${x} ${y - 4}l3.5 4-3.5 4-3.5-4z" fill="none" stroke="#efdc9c" stroke-opacity="${opacity}" />`
          : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${i % 3 ? '#f3e3a8' : '#d9dbf4'}" fill-opacity="${opacity}" />`;
    }

    const farDune = `M0 ${h * 0.875}C${w * 0.16} ${h * 0.81} ${w * 0.3} ${h * 0.86} ${w * 0.46} ${h * 0.855}S${w * 0.74} ${h * 0.79} ${w} ${h * 0.85}V${h}H0z`;
    const nearDune = `M0 ${h * 0.93}C${w * 0.2} ${h * 0.87} ${w * 0.36} ${h * 0.95} ${w * 0.56} ${h * 0.92}S${w * 0.84} ${h * 0.88} ${w} ${h * 0.935}V${h}H0z`;
    const dunes = narrow
      ? ''
      : `<path d="${farDune}" fill="url(#dune-far)" fill-opacity=".75" /><path d="${nearDune}" fill="url(#dune-near)" />`;

    el.heroSky.setAttribute('viewBox', `0 0 ${w} ${h}`);
    el.heroSky.innerHTML = `
      <defs>
        <linearGradient id="dune-far" x2="0" y2="1"><stop stop-color="#cfd0e0" /><stop offset="1" stop-color="#bfc1d2" /></linearGradient>
        <linearGradient id="dune-near" x2="0" y2="1"><stop stop-color="#eaeaf2" /><stop offset=".7" stop-color="var(--bg)" /></linearGradient>
      </defs>
      <g fill="none" stroke="#cfd3f2">${lines}</g>
      ${dunes}${dust}`;
  }

  // 纸面顶部的制图线稿，竖线贴着内容区两侧
  function drawDraft() {
    const w = el.dashboard.clientWidth;
    if (!w) return;
    const left = Math.max((w - 1200) / 2 - 42, 12);
    const right = w - left;
    const star = (x) => `M${x - 17} 46h34M${x} 29v34M${x - 5.7} 40.3l11.4 11.4M${x + 5.7} 40.3l-11.4 11.4`;

    el.paperDraft.setAttribute('viewBox', `0 0 ${w} 520`);
    el.paperDraft.innerHTML = `
      <g fill="none" stroke="currentColor">
        <path d="M0 46H${w * 0.55}M${left} 10V330M${right} 46V240" stroke-opacity=".55" />
        <path d="M${w * 0.41} 34v62${star(left)}${star(right)}" />
        <circle cx="${left}" cy="46" r="58" stroke-opacity=".28" />
        <circle cx="${left}" cy="46" r="84" stroke-dasharray="2 4" stroke-opacity=".34" />
      </g>`;
  }

  function showFigure(slug, name) {
    if (el.figure.dataset.slug === slug) return;
    el.figure.dataset.slug = slug;
    const { x, k = 1, y = 0 } = ROLE_ART[slug];
    const img = new Image();
    img.src = `./assets/roles/${slug}.webp`;
    img.alt = name;
    img.style.cssText = `--x: ${x}; --k: ${k}; --y: ${y}`;
    // 解码完再替换，换角色时画面不会先空一下
    const swap = () => {
      if (el.figure.dataset.slug === slug) el.figure.replaceChildren(img);
    };
    img.decode().then(swap, swap);
  }

  function showDetective() {
    showFigure(Math.random() < 0.5 ? 'detective' : 'detective-m', '侦探');
  }

  // ---------- 渲染：总览 ----------

  function renderThumb(item, label = '') {
    const url = resolveThumb(item);
    const cls = isMotive(item) ? 'thumb' : 'thumb round';
    const title = label ? ` title="${escHtml(label)}"` : '';
    const focus = MOTIVE_FOCUS[MOTIVE_ART_MAP[normalizeCnKey(item.name)]];
    const style = focus ? ` style="object-position: ${focus}%"` : '';
    return url
      ? `<span class="${cls}"${title}><img src="${url}" alt="${escHtml(label)}"${style} loading="lazy" /></span>`
      : `<span class="${cls} thumb-text"${title}>${escHtml(String(item.name).slice(0, 1))}</span>`;
  }

  function renderAccountMenu(a) {
    const updated = new Date(a.updatedAt);
    const time = Number.isNaN(updated.getTime())
      ? ''
      : updated.toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        });

    el.accountLabel.textContent = `UID ${a.roleId}`;
    el.btnAccount.setAttribute('aria-label', `账号 UID ${a.roleId}`);
    el.accountUpdated.textContent = `${formatRegion(a.region)}${time ? `，更新于 ${time}` : ''}`;
    el.accountList.innerHTML = Object.entries(state.store.accounts)
      .map(([uid, acc]) => {
        const total = Object.values(acc.pools || {}).reduce((s, p) => s + (p.records?.length || 0), 0);
        const current = uid === state.store.activeUid ? 'aria-current="true"' : '';
        return `<li><button type="button" data-uid="${escHtml(uid)}" ${current}>UID ${escHtml(uid)}<small>${total} 抽</small></button></li>`;
      })
      .join('');
  }

  // 三种说法里挑占比最大的那种，抽得少的时候才不会说出“多过 0%”
  function describeLuck({ less, same, more }) {
    const pct = (part) => `${Math.min(Math.max(Math.round(part * 100), 1), 99)}%`;
    if (same > less && same > more) return `五星和 ${pct(same)} 的侦探一样多`;
    return less >= more ? `五星多过 ${pct(less)} 的侦探` : `五星少于 ${pct(more)} 的侦探`;
  }

  function renderVerdict(a) {
    const { less, same, more } = a.luck;
    // 一样多的人里算排在正中间
    const rank = Math.min(more + same / 2, 1);
    const verdict = a.total5 ? VERDICTS.find((v) => rank <= v.max) : NO_VERDICT;
    el.verdict.textContent = verdict.cn;
    el.heroDeco.textContent = verdict.en;
    el.dateRange.hidden = !a.total;
    el.dateRange.textContent = formatSpan(a, true);
    el.luckRank.hidden = !a.total5;
    el.luckRank.innerHTML = `${SPARK}${describeLuck(a.luck)}${SPARK}`;
    el.luckRank.title = `按官方公布的概率推算，同样抽 ${a.total} 抽，五星比你少的人占 ${formatPct(less, 1, 1)}，一样多的占 ${formatPct(same, 1, 1)}，比你多的占 ${formatPct(more, 1, 1)}`;

    const marker = a.total5 ? `<b style="left:${(rank * 100).toFixed(2)}%"></b>` : '';
    el.gauge.innerHTML =
      VERDICTS.map((v, i) => {
        const from = i ? VERDICTS[i - 1].max : 0;
        const range = i ? `前 ${from * 100}% 到 ${v.max * 100}%` : `前 ${v.max * 100}%`;
        return `
          <div class="${v === verdict ? 'on' : ''}" style="flex:${v.max - from} 0 0" title="手气排在${range}">${v.cn}</div>`;
      }).join('') + marker;
    el.gauge.setAttribute('aria-label', a.total5 ? `${describeLuck(a.luck)}，属于${verdict.cn}` : '还没有五星');
  }

  function renderStats(a) {
    const winRate = a.limitedFiveCount ? formatPct(a.limitedUpCount, a.limitedFiveCount, 0) : NO_VALUE;
    const items = [
      ['五星平均', formatAvg(a.avgPity5), a.total5 ? '抽' : '', '平均多少抽出一个五星，歪的也算'],
      ['UP 平均', formatAvg(a.avgUpPity), a.limitedUpCount ? '抽' : '', '限时池里平均多少抽出一个当期限定'],
      ['不歪率', winRate, '', `限时池共 ${a.limitedFiveCount} 个五星，其中 ${a.limitedUpCount} 个是当期限定`],
      ['五星', a.total5, '', `出率 ${formatPct(a.total5, a.total)}`],
      ['四星', a.total4, '', `出率 ${formatPct(a.total4, a.total)}`],
      ['累计破幕', a.total, '', '所有卡池加起来的抽数'],
    ];
    el.stats.innerHTML = items
      .map(
        ([label, value, unit, note]) => `
        <div title="${note}">
          <dt>${label}</dt>
          <dd>${value}${unit ? `<small>${unit}</small>` : ''}</dd>
        </div>`
      )
      .join('');
  }

  function renderUpTag(f) {
    if (f.isUp) return '<span class="plaque tag up">UP</span>';
    return f.isOff ? '<span class="plaque tag off">歪</span>' : '';
  }

  function renderFive(f) {
    const name = escHtml(f.name);
    // 国际服动机名都是 The … Mystery，栏里只留中间
    const shortName = escHtml(f.name.replace(/^The (.+) Mystery$/, '$1'));
    const offNote = f.offAt.length ? `，第 ${f.offAt.join('、')} 抽歪过` : '';
    const marks = f.offAt.map((n) => `<b style="left:${Math.min(n, 100)}%"></b>`).join('');
    const attrs = `class="five ${f.luck}" style="--p:${Math.min(f.cost / 100, 1)}" title="${name}，${f.cost} 抽${offNote}，${escHtml(f.date.slice(0, 10))}"`;
    const body = `
      ${renderThumb(f)}
      <span class="five-name"><span>${shortName}</span>${renderUpTag(f)}</span>
      <b class="five-cost">${f.cost}</b>
      <span class="five-bar"><i></i>${marks}</span>`;

    // 有立绘的可以点，点了换右边的角色
    if (!resolveRole(f)) return `<li><div ${attrs}>${body}</div></li>`;
    const mark = f.isUp ? ' UP' : f.isOff ? ' 歪' : '';
    const label = `${name}${mark}，${f.cost} 抽${offNote}，${LUCK_NAMES[f.luck]}`;
    return `<li><button type="button" ${attrs} data-five="${state.analysis.fives.indexOf(f)}" aria-label="${label}">${body}</button></li>`;
  }

  const poolsWithFive = () => state.analysis.pools.filter((p) => p.fiveStars.length);

  // 立绘优先用最近的当期限定，没有就用最近一个有立绘的
  const findFeatured = (fives) => fives.find((f) => f.isUp && resolveRole(f)) || fives.find(resolveRole);

  // 五星登场：一个卡池一张页签，点开后由近到远列
  function renderFives(a) {
    const pools = poolsWithFive();
    el.legend.hidden = !pools.length;
    el.fivesBody.hidden = !pools.length;
    el.fivesNone.hidden = Boolean(pools.length);
    el.fivesPager.hidden = true;

    el.fivesTabs.className = `fives-tabs tabs-${Math.min(pools.length, 6)}`;
    el.fivesTabs.innerHTML = pools
      .map((p) => {
        const avg = p.limitedUps.length
          ? `<small class="up-avg">UP <span>平均 </span>${formatAvg(p.avgUpPity)} 抽</small>`
          : `<small><span>平均 </span>${formatAvg(p.avgPity5)} 抽</small>`;
        return `
        <button class="plaque" type="button" role="tab" id="five-tab-${escHtml(p.id)}" data-pool="${escHtml(p.id)}" aria-controls="fives-panel" title="${p.fiveStars.length} 个五星">
          <b>${escHtml(p.name)}</b>${avg}
        </button>`;
      })
      .join('');

    const featured = findFeatured(a.fives);
    if (pools.length) openFivePool(featured ? featured.poolId : pools[0].id);
    if (!featured) showDetective();
  }

  function openFivePool(poolId) {
    const { fiveStars, deco } = state.analysis.pools.find((p) => p.id === poolId);
    state.fivePool = poolId;
    state.fiveFrom = 0;
    for (const tab of el.fivesTabs.children) {
      const isOn = tab.dataset.pool === poolId;
      tab.setAttribute('aria-selected', String(isOn));
      tab.tabIndex = isOn ? 0 : -1;
      if (isOn) el.fivesPanel.setAttribute('aria-labelledby', tab.id);
    }
    const nameWidth = Math.max(...fiveStars.map((f) => f.name.length * 15.5 + (f.isUp || f.isOff ? 45 : 0)));
    el.fivesList.style.setProperty('--name-w', `${Math.min(Math.max(nameWidth, 92), 142)}px`);
    el.fivesList.innerHTML = fiveStars.map(renderFive).join('');
    el.fivesDeco.textContent = deco;
    layoutFives();

    // 右边的立绘跟着卡池换，动机池没有立绘就保持不动
    const featured = findFeatured(fiveStars);
    if (featured) selectFive(featured);
  }

  // 一列放不下的卡池排成两列，两列还放不下就翻页
  function layoutFives(turn = 0) {
    if (!state.fivePool) return;
    const pools = poolsWithFive();
    // 页签竖着排，右边的行数不能比页签少
    const rows = isPhone.matches ? 8 : Math.max(window.innerHeight < 820 ? 4 : 6, pools.length);
    const pageSize = (p) => (isPhone.matches || p.fiveStars.length <= rows ? rows : rows * 2);
    const longest = Math.max(...pools.map((p) => p.fiveStars.length));
    const height = Math.max(Math.min(longest, rows), isPhone.matches ? 1 : pools.length);

    const items = [...el.fivesList.children];
    const size = pageSize(pools.find((p) => p.id === state.fivePool));
    const pages = Math.ceil(items.length / size);
    const page = (Math.floor(state.fiveFrom / size) + turn + pages) % pages;
    state.fiveFrom = page * size;
    items.forEach((li, i) => {
      li.hidden = Math.floor(i / size) !== page;
      li.style.setProperty('--i', i % size);
    });

    el.fivesTabs.setAttribute('aria-orientation', isPhone.matches ? 'horizontal' : 'vertical');
    el.fivesList.classList.toggle('split', size > rows);
    el.fives.style.setProperty('--rows', height);
    // 列表下面空出两行以上才垫英文暗纹
    el.fivesDeco.hidden = height - Math.min(items.length - state.fiveFrom, size) < 2;
    // 只要有一个卡池要翻页就留出位置，切换时版面不会跳
    el.fivesPager.hidden = pools.every((p) => p.fiveStars.length <= pageSize(p));
    el.fivesPager.classList.toggle('idle', pages === 1);
    el.fives.classList.toggle('paged', !el.fivesPager.hidden);
    el.fivesPage.textContent = `${page + 1} / ${pages}`;
  }

  function selectFive(five) {
    const index = String(state.analysis.fives.indexOf(five));
    el.fivesList.querySelectorAll('[data-five]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.five === index));
    });
    showFigure(resolveRole(five), five.name);
  }

  const isPicking = (p) => Boolean(p.pickAt) && p.total < p.pickAt;

  // 离保底还远就看十连，最后十抽看下一抽
  function renderNext(p, left) {
    const count = left > 10 ? 10 : 1;
    const chance = Math.round(chanceWithin(p, p.mainPity, count) * 100);
    const pick = isPicking(p) ? `<span class="pity-pick">启幕自荐<b>${p.total} / ${p.pickAt}</b></span>` : '';
    return `
            <div class="pity-next">
              <span title="按官方公布的概率推算，第 66 抽以后是估算">${count > 1 ? `再 ${count} 抽` : '下一抽'}<span class="long">出${p.hasLimitedUp ? ' UP' : '五星'}</span><b>${chance}%</b></span>${pick}
            </div>`;
  }

  function renderPity(a) {
    // 新手池抽完或已经出过 5★ 就不再有保底可看
    const pools = a.pools.filter(
      (p) => p.total && (!p.maxTotalPulls || (!p.isFinished && !p.fiveStars.length))
    );
    const nearest = pools.reduce(
      (best, p) => (p.mainPity / p.hardPity > best.mainPity / best.hardPity ? p : best),
      pools[0]
    );

    el.pity.hidden = !pools.length;
    el.pity.className = `pity pity-${pools.length}${pools.length > 3 ? ' many' : ''}`;
    el.pity.style.setProperty('--n', Math.min(Math.max(pools.length, 3), 5));
    el.pity.innerHTML = pools
      .map((p) => {
        const left = Math.max(p.hardPity - p.mainPity, 0);
        const width = Math.min((p.mainPity / p.hardPity) * 100, 100).toFixed(1);
        const title = p.hasLimitedUp ? ` title="歪了不重置，出了当期限定才从头数"` : '';
        return `
          <div class="plaque ${p === nearest ? 'cream' : ''}"${title}>
            <div class="pity-row">
              <div>
                <h2>${escHtml(p.name)}</h2>
                <p>已垫 ${p.mainPity} / ${p.hardPity}</p>
              </div>
              <div class="pity-left">
                <span class="long">${p.hasLimitedUp ? '距 UP 保底' : '距五星保底'}</span><span class="short">还差</span><b>${left}</b>抽
              </div>
            </div>
            <div class="pity-bar"><i style="width:${width}%"></i></div>${renderNext(p, left)}
          </div>`;
      })
      .join('');
  }

  // ---------- 渲染：破幕 ----------

  // 一排五星头像，下面写花了多少抽，点了去记录里找
  // lead 是排在最前面的虚线圈；start 是这一期的第一抽，这一轮保底要是更早就开始了，悬停时会说明
  function renderFaces(fives, { limit, lead = '', empty, start = 1 }) {
    const more = fives.length - limit;
    const faces = fives.slice(0, limit).map((f) => {
      const name = escHtml(f.name);
      const before = start - 1 - (f.seq - f.cost);
      const label = `${name}，${f.cost} 抽${before > 0 ? `，其中 ${before} 抽是这一期之前垫的` : ''}，在记录里查看`;
      return `
          <button class="${f.isOff ? 'is-off' : ''}" type="button" data-find="${name}" title="${label}" aria-label="${label}">
            ${renderThumb(f)}
            <b>${f.cost}${f.isOff ? '<em>歪</em>' : ''}</b>
          </button>`;
    });
    return `
            <div class="pool-fives">
              ${lead}${faces.join('') || `<p>${empty}</p>`}
              ${more > 0 ? `<span>还有 ${more} 个</span>` : ''}
            </div>`;
  }

  function renderPoolCard(p, banner) {
    const fourStars = new Map([...p.rows].reverse().filter((r) => r.star === 4).map((r) => [r.name, r]));
    const fourImages = [...fourStars.values()].filter(resolveThumb).slice(0, 6);
    const avg = p.hasLimitedUp ? p.avgUpPity : p.avgPity5;
    const facts = [
      [p.hasLimitedUp ? 'UP 平均' : '五星平均', avg == null ? NO_VALUE : `${formatAvg(avg)} 抽`],
      isPicking(p)
        ? ['启幕自荐', `${p.total} / ${p.pickAt}`]
        : ['五星出率', formatPct(p.fiveStars.length, p.total)],
      ['四星平均', p.count4 ? `${formatAvg(p.avgPity4)} 抽` : NO_VALUE],
      ['四星保底', `${p.currentPity4} / 10`],
    ];

    const sinceLast =
      p.fiveStars.length && !p.isFinished
        ? `<div class="pool-since" title="上一个${p.hasLimitedUp ? '当期限定' : '五星'}之后又抽了 ${p.mainPity} 抽"><i>当前</i><b>${p.mainPity}</b></div>`
        : '';

    return `
      <article class="pool-card">
        <div class="pool-face">
          <div class="pool-art" style="background-image:url('${banner}')"></div>
          <div class="pool-info">
            <div class="pool-line">
              <span>${escHtml(formatSpan(p))}</span>
              <span class="plaque tag up">${escHtml(p.subtitle)}</span>
            </div>
            <svg class="pool-notch" viewBox="0 0 280 9" preserveAspectRatio="xMinYMin slice" aria-hidden="true">
              <path d="M5 0l6 6 5-4 6 5 7-7zM33 0l5 5 6-5z" />
            </svg>
            <h3>${escHtml(p.name)}<span>${p.total}<small>抽</small></span></h3>
            <dl class="pool-facts">
              ${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}
            </dl>
            ${renderFaces(p.fiveStars, { limit: 7, lead: sinceLast, empty: '还没有五星登场' })}
            <div class="pool-fours">
              ${fourImages
                .map((r) => {
                  const name = escHtml(r.name);
                  return `<img src="${resolveThumb(r)}" alt="${name}" title="4★ ${name}" loading="lazy" />`;
                })
                .join('')}
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderPoolRow(p) {
    let text = '尚未破幕';
    if (p.total) {
      const cap = p.maxTotalPulls ? ` / ${p.maxTotalPulls}` : '';
      const avg = p.fiveStars.length ? `，平均 ${formatAvg(p.avgPity5)} 抽` : '';
      text = `${p.isFinished ? `${p.total} 抽已抽完` : `已抽 ${p.total}${cap} 抽`}，五星 ${p.fiveStars.length} 个${avg}`;
    }
    return `
      <li>
        <b>${escHtml(p.name)}</b>
        <span>${text}</span>
        <div>${p.fiveStars.map((f) => renderThumb(f, `${f.name}，${f.cost} 抽`)).join('')}</div>
      </li>`;
  }

  function renderPools(a) {
    // 长期开放的池子用卡片，抽数有限的新手池和没抽过的列在下面
    const used = a.pools.filter((p) => p.total);
    const ongoing = used.filter((p) => !p.maxTotalPulls);
    const cards = ongoing.length ? ongoing : used;
    const rest = a.pools.filter((p) => !cards.includes(p)).sort((x, y) => y.total - x.total);

    el.poolCards.className = `pool-grid cards-${cards.length}`;
    el.poolCards.innerHTML = cards.map((p) => renderPoolCard(p, findBanner(p, a.now))).join('');
    el.poolRest.hidden = !rest.length;
    el.poolRest.innerHTML = rest.map(renderPoolRow).join('');
  }

  // ---------- 渲染：日历 ----------

  function renderLane({ isOver, isAhead }, lane) {
    const { id, up, rows, fives } = lane;
    const title = escHtml(lane.title);
    const face = up ? renderThumb({ name: up, type: '' }, up) : '';
    const count = rows.length;
    const show = count
      ? `<button class="show" type="button" data-scope="${escHtml(id)}" title="在记录里查看「${title}」" aria-label="${title}，${count} 抽，在记录里查看">${face}<b>${title}</b><span>${count}<small>抽</small></span></button>`
      : `<div class="show">${face}<b>${title}</b></div>`;

    if (!count) {
      const idle = isAhead ? up && `<span class="plaque tag up">UP</span><b>${up}</b>` : isOver ? '没有破幕' : '尚未破幕';
      return `<div class="lane">${show}<p>${idle}</p></div>`;
    }
    const { held } = rows[count - 1];
    const [label, note] = isOver
      ? ['已垫', `这一期结束时垫了 ${held} 抽，下一期接着算`]
      : ['当前', `已经垫了 ${held} 抽，抽到当期限定才重新算`];
    const lead = held || !isOver ? `<div class="pool-since" title="${note}"><i>${label}</i><b>${held}</b></div>` : '';
    const empty = isOver ? '没有五星登场' : '还没有五星登场';
    return `<div class="lane">${show}${renderFaces(fives, { limit: 9, lead, empty, start: rows[0].seq })}</div>`;
  }

  // 照官方的版本活动日历排：一期一列，限时剧目和限时独白各占一行
  function renderCalendar(a) {
    const names = a.periods[0].lanes
      .map(({ pool }) => `<div class="lane-name"><span>${escHtml(pool.name)}</span></div>`)
      .join('');
    const columns = a.periods.map((p) => {
      const flag = p.from.slice(5, 10).replace('-', '/');
      const isNow = !p.isAhead && !p.isOver;
      return `
        <section class="period ${p.isAhead ? 'ahead' : isNow ? 'now' : ''}" style="--tint:${p.tint || 'var(--tag)'}">
          <h3 title="${p.from.slice(0, 10)}${p.to ? ` 至 ${p.to.slice(0, 10)}` : ' 起'}"><span>${flag}</span>${isNow ? '<b class="plaque cream tag">当期</b>' : ''}</h3>
          ${p.lanes.map((lane) => renderLane(p, lane)).join('')}
        </section>`;
    });
    el.calendar.innerHTML = `<i></i>${names}${columns.join('')}`;

    // 先翻到最近抽过的一期，没抽过就翻到当期
    const pulled = a.periods.map((p) => p.total > 0).lastIndexOf(true);
    state.periodAt = pulled < 0 ? a.periods.filter((p) => !p.isAhead).length - 1 : pulled;
    layoutCalendar();
  }

  // 一页放几期：电脑三期，平板两期，手机一期。三期时后面留一期，能看到接下来是谁
  function layoutCalendar(turn = 0) {
    const cols = isPhone.matches ? 1 : isNarrow.matches ? 2 : 3;
    const ahead = cols > 2 ? 1 : 0;
    const columns = [...el.calendar.querySelectorAll('.period')];
    const last = columns.length - cols;
    const clamp = (n) => Math.min(Math.max(n, 0), last);
    const from = clamp(clamp(state.periodAt + 1 + ahead - cols) + turn * cols);
    if (turn) state.periodAt = from + cols - 1 - ahead;
    columns.forEach((node, i) => {
      node.hidden = i < from || i >= from + cols;
      node.style.setProperty('--at', i - from + 2);
    });
    // 没开场的那几期窄一些
    const widths = columns.slice(from, from + cols).map((node) => (node.classList.contains('ahead') ? '1fr' : '1.45fr'));
    el.calendar.style.setProperty('--cols', widths.join(' '));
    const [earlier, later] = el.calendarPager.children;
    earlier.setAttribute('aria-disabled', String(from <= 0));
    later.setAttribute('aria-disabled', String(from >= last));
    el.calendarPager.hidden = last <= 0;
  }

  // ---------- 渲染：记录 ----------

  function resetFilters() {
    state.filterPool = 'all';
    state.filterStar = 'high';
    state.searchQuery = '';
    state.shownRows = FIRST_ROWS;
  }

  function renderRecord(r, start) {
    const title = PERIODS[r.period]?.shows?.[r.poolId]?.title;
    const detail = `第 ${r.seq} 抽，${r.type || '类型未知'}，${title ? `「${title}」，` : ''}${r.date}`;
    const mark = r.isUp ? ' UP' : r.isOff ? ' 歪' : '';
    const star =
      r.star === 5
        ? `<span class="plaque cream tag">${SPARK}5★${mark}${SPARK}</span>`
        : `${r.star}★${mark}`;
    return `
      <li class="star-${r.star}" title="${escHtml(detail)}">
        <i class="record-pin"></i>
        ${renderThumb(r)}
        <span class="record-name">${escHtml(r.name)}</span>
        <span class="record-star">${star}</span>
        <span class="record-pool">${escHtml(r.poolName)}</span>
        <span class="record-cost">${r.cost ? `${r.cost}<small>抽</small>` : ''}</span>
        <span class="record-date">${escHtml(r.date.slice(start, 16))}</span>
      </li>`;
  }

  function renderRecords() {
    const a = state.analysis;
    if (!a) return;

    // 限时池还可以只看一期，写成“卡池@第几期”
    const [poolId, period] = state.filterPool.split('@');
    const inPool = a.rows.filter(
      (r) => (poolId === 'all' || r.poolId === poolId) && (!period || r.period === Number(period))
    );
    const query = state.searchQuery.trim().toLowerCase();
    const starFilter = STAR_FILTERS.find((f) => f.id === state.filterStar);
    const dir = state.sortDesc ? -1 : 1;
    const matched = inPool
      .filter(starFilter.test)
      .filter((r) => !query || r.name.toLowerCase().includes(query) || r.type.toLowerCase().includes(query))
      .sort((x, y) => {
        if (x.date !== y.date) return x.date < y.date ? -dir : dir;
        if (x.poolId !== y.poolId) return x.poolId.localeCompare(y.poolId);
        return (x.seq - y.seq) * dir;
      });

    el.starTabs.innerHTML = STAR_FILTERS.map(
      (f) => `
        <button class="plaque" type="button" data-star="${f.id}" aria-pressed="${f.id === state.filterStar}">${f.label}<span>${inPool.filter(f.test).length}</span></button>`
    ).join('');
    const runs = a.periods.flatMap((p) => p.lanes.filter((lane) => lane.rows.length)).reverse();
    el.poolFilter.innerHTML = [{ id: 'all', name: '全部卡池', total: a.total }, ...a.pools.filter((p) => p.total)]
      .flatMap((p) => [
        [p.id, p.name, p.total],
        ...runs.filter((lane) => lane.pool === p).map((lane) => [lane.id, `「${lane.title}」`, lane.rows.length]),
      ])
      .map(([id, name, total]) => `<option value="${escHtml(id)}">${escHtml(name)}（${total}）</option>`)
      .join('');
    el.poolFilter.value = state.filterPool;
    el.btnSort.textContent = state.sortDesc ? '最新在前 ↓' : '最早在前 ↑';
    if (el.searchInput.value !== state.searchQuery) el.searchInput.value = state.searchQuery;

    // 记录跨年时带上年份
    const start = a.minDate.slice(0, 4) === a.maxDate.slice(0, 4) ? 5 : 0;
    const empty = query ? `没有找到“${escHtml(state.searchQuery.trim())}”` : '这个条件下没有记录';
    el.records.innerHTML =
      matched
        .slice(0, state.shownRows)
        .map((r) => renderRecord(r, start))
        .join('') || `<li class="none">${empty}</li>`;

    const rest = matched.length - state.shownRows;
    el.btnMore.hidden = rest <= 0;
    el.btnMore.textContent =
      rest > MORE_ROWS ? `再显示 ${MORE_ROWS} 条，还有 ${rest} 条` : `展开其余 ${rest} 条`;
    el.btnLess.hidden = Math.min(state.shownRows, matched.length) <= FIRST_ROWS;
  }

  function openRecords(filter) {
    resetFilters();
    Object.assign(state, filter);
    renderRecords();
    el.secRecords.scrollIntoView();
  }

  // ---------- 渲染：整页 ----------

  function renderAll() {
    const account = state.store.accounts[state.store.activeUid];
    const a = account ? analyzeAccount(account) : null;
    state.analysis = a;
    state.fivePool = '';
    resetFilters();

    el.emptyState.hidden = Boolean(a);
    for (const node of [el.overview, el.dashboard, el.navLinks, el.account, el.btnCopySummary]) {
      node.hidden = !a;
    }

    if (!a) {
      el.heroDeco.textContent = 'Silver Palace';
      showDetective();
      return;
    }

    renderAccountMenu(a);
    renderVerdict(a);
    renderStats(a);
    renderFives(a);
    renderPity(a);
    renderPools(a);
    renderCalendar(a);
    renderRecords();
    trackNav();
  }

  // 导航高亮跟着滚动位置走
  function trackNav() {
    const links = [...el.navLinks.querySelectorAll('.nav-item')];
    const line = window.innerHeight * 0.4;
    const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
    const passed = links.filter((link) => {
      const section = link.hash === '#top' ? el.hero : document.querySelector(link.hash);
      return atEnd || section.getBoundingClientRect().top < line;
    });
    const current = passed[passed.length - 1] || links[0];
    links.forEach((link) => {
      link.classList.toggle('active', link === current);
      link.setAttribute('aria-current', String(link === current));
    });
  }

  // ---------- 文本战绩摘要 ----------

  async function copyTextSummary() {
    const a = state.analysis;
    if (!a) return;

    const lines = [
      `【白银之城 · 破幕战绩】UID ${a.roleId}（${formatRegion(a.region)}）`,
      `总计 ${a.total} 抽｜5★ ${a.total5} 个（均 ${a.total5 ? formatAvg(a.avgPity5) : '-'} 抽，出率 ${formatPct(a.total5, a.total)}）｜4★ ${a.total4} 个`,
    ];
    for (const p of a.pools) {
      if (p.total === 0) continue;
      const items = [...p.fiveStars]
        .reverse()
        .map((f) => `${f.name}${p.hasLimitedUp ? (f.isUp ? '[UP]' : '[歪]') : ''}(${f.cost})`)
        .join('、');
      lines.push(
        `- ${p.name}：${p.total} 抽｜已垫 ${p.mainPity}/${p.hardPity}${items ? `｜5★：${items}` : ''}`
      );
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('战绩文字已复制，可以直接粘贴分享');
    } catch {
      showToast('浏览器不允许写入剪贴板，没有复制成功', 'error');
    }
  }

  async function copyCommand(btn) {
    const code = btn.parentElement.querySelector('[data-command]');
    try {
      await navigator.clipboard.writeText(code.textContent);
      btn.textContent = '已复制';
    } catch {
      window.getSelection().selectAllChildren(code);
      btn.textContent = '请按 Ctrl+C';
    }
    clearTimeout(btn._timer);
    btn._timer = setTimeout(() => {
      btn.textContent = '复制命令';
    }, 2400);
  }

  // ---------- 导入导出 ----------

  function openImport() {
    el.importText.value = '';
    el.importError.hidden = true;
    el.importDialog.showModal();
    // 触屏上不自动聚焦，免得一打开就弹出键盘
    if (window.matchMedia('(pointer: fine)').matches) el.importText.focus();
  }

  // 弹窗开着时消息条会被挡住，错误直接写在弹窗里
  function reportImportError(err) {
    const msg = `导入失败：${err.message || err}`;
    if (el.importDialog.open) {
      el.importError.textContent = msg;
      el.importError.hidden = false;
    } else {
      showToast(msg, 'error');
    }
  }

  async function parseImportText(text) {
    const isToken = /^(?:SP1|SPT1):/.test(text);
    try {
      return isToken ? await decodeCompressedToken(text) : JSON.parse(text);
    } catch (err) {
      if (isToken && typeof DecompressionStream === 'undefined') throw err;
      throw new Error(isToken ? '导入码不完整，请重新复制一次' : '内容不是完整的 JSON，也不是 SP1 开头的导入码');
    }
  }

  async function importRawText(rawText) {
    try {
      const trimmed = String(rawText || '').trim();
      if (!trimmed) throw new Error('还没有粘贴内容');

      const { uid, totalAdded } = upsertAccountData(normalizeImportPayload(await parseImportText(trimmed)));
      renderAll();
      if (el.importDialog.open) el.importDialog.close();
      scrollToTop();
      showToast(
        totalAdded > 0
          ? `已导入 UID ${uid}，新增 ${totalAdded} 条，现在共 ${state.analysis.total} 抽`
          : `UID ${uid} 没有新记录，现在共 ${state.analysis.total} 抽`
      );
    } catch (err) {
      reportImportError(err);
    }
  }

  async function importFromFile(file) {
    try {
      await importRawText(await file.text());
    } catch (err) {
      reportImportError(err);
    }
  }

  async function checkUrlHashImport() {
    const m = window.location.hash.match(/^#import=(.+)$/);
    if (!m) return;
    history.scrollRestoration = 'manual';
    history.replaceState(null, '', window.location.pathname + window.location.search);
    let token = m[1];
    try {
      token = decodeURIComponent(token);
    } catch {
      // 链接被截断时解不开，交给后面统一报错
    }
    await importRawText(token);
  }

  function exportCurrentAccount() {
    const uid = state.store.activeUid;
    const acc = state.store.accounts[uid];
    if (!acc) return;

    const totalCount = Object.values(acc.pools).reduce((s, p) => s + p.records.length, 0);
    const payload = {
      format: 'silver-palace-gacha-raw',
      version: 1,
      exported_at: new Date().toISOString(),
      region: acc.region || 'cn',
      role_id: acc.role_id,
      total_count: totalCount,
      pools: Object.fromEntries(
        Object.entries(acc.pools).map(([pid, p]) => [
          pid,
          { pool_id: pid, pool_name: p.pool_name, count: p.records.length, records: p.records },
        ])
      ),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `silverpalace_gacha_${uid}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`已导出 UID ${uid} 的 JSON 备份，共 ${totalCount} 抽`);
  }

  function clearCurrentAccount() {
    const uid = state.store.activeUid;
    if (!uid) return;
    if (!window.confirm(`确定删除这个浏览器里保存的 UID ${uid} 的记录吗？已导出的 JSON 文件不受影响。`)) return;
    delete state.store.accounts[uid];
    state.store.activeUid = Object.keys(state.store.accounts)[0] || '';
    saveStore();
    toggleAccountMenu(false);
    renderAll();
    scrollToTop();
    showToast(`已删除 UID ${uid} 的记录`);
  }

  // ---------- 事件绑定 ----------

  function toggleAccountMenu(open) {
    el.accountMenu.hidden = !open;
    el.btnAccount.setAttribute('aria-expanded', String(open));
  }

  function bindAccountEvents() {
    el.btnAccount.addEventListener('click', () => toggleAccountMenu(el.accountMenu.hidden));
    document.addEventListener('click', (e) => {
      if (!el.account.contains(e.target)) toggleAccountMenu(false);
    });
    el.account.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || el.accountMenu.hidden) return;
      toggleAccountMenu(false);
      el.btnAccount.focus();
    });

    el.accountList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-uid]');
      if (!btn) return;
      toggleAccountMenu(false);
      el.btnAccount.focus();
      if (btn.dataset.uid === state.store.activeUid) return;
      state.store.activeUid = btn.dataset.uid;
      saveStore();
      renderAll();
    });
    el.btnExport.addEventListener('click', () => {
      toggleAccountMenu(false);
      exportCurrentAccount();
    });
    el.btnClear.addEventListener('click', clearCurrentAccount);
  }

  function bindImportEvents() {
    el.btnImport.addEventListener('click', openImport);
    document.querySelectorAll('[data-open-import]').forEach((btn) => btn.addEventListener('click', openImport));
    document.querySelectorAll('[data-pick-file]').forEach((btn) => {
      btn.addEventListener('click', () => el.fileInput.click());
    });
    document.querySelectorAll('[data-copy-command]').forEach((btn) => {
      btn.addEventListener('click', () => copyCommand(btn));
    });

    el.btnCloseImport.addEventListener('click', () => el.importDialog.close());
    // 按下和松开都在弹窗外才关闭，免得拖选文字时误关
    let pressedOutside = false;
    el.importDialog.addEventListener('pointerdown', (e) => {
      pressedOutside = e.target === el.importDialog;
    });
    el.importDialog.addEventListener('click', (e) => {
      if (pressedOutside && e.target === el.importDialog) el.importDialog.close();
    });
    el.btnConfirmImport.addEventListener('click', () => importRawText(el.importText.value));

    el.fileInput.addEventListener('change', () => {
      const file = el.fileInput.files?.[0];
      if (file) importFromFile(file);
      el.fileInput.value = '';
    });

    document.addEventListener('paste', (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const text = (e.clipboardData?.getData('text') || '').trim();
      if (!text.startsWith('{') && !/^(?:SP1|SPT1):/.test(text)) return;
      e.preventDefault();
      importRawText(text);
    });

    let dragDepth = 0;
    const hasFiles = (e) => Boolean(e.dataTransfer?.types?.includes('Files'));
    window.addEventListener('dragenter', (e) => {
      if (!hasFiles(e)) return;
      dragDepth += 1;
      el.dropOverlay.hidden = false;
    });
    window.addEventListener('dragover', (e) => {
      if (hasFiles(e)) e.preventDefault();
    });
    window.addEventListener('dragleave', (e) => {
      if (!hasFiles(e)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) el.dropOverlay.hidden = true;
    });
    window.addEventListener('drop', (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth = 0;
      el.dropOverlay.hidden = true;
      const file = e.dataTransfer.files?.[0];
      if (file) importFromFile(file);
    });
  }

  function bindRecordEvents() {
    el.starTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-star]');
      if (!btn) return;
      state.filterStar = btn.dataset.star;
      state.shownRows = FIRST_ROWS;
      renderRecords();
      el.starTabs.querySelector('[aria-pressed="true"]').focus();
    });
    el.poolFilter.addEventListener('change', () => {
      state.filterPool = el.poolFilter.value;
      state.shownRows = FIRST_ROWS;
      renderRecords();
    });
    el.btnSort.addEventListener('click', () => {
      state.sortDesc = !state.sortDesc;
      renderRecords();
    });
    el.searchInput.addEventListener('input', () => {
      state.searchQuery = el.searchInput.value;
      state.shownRows = FIRST_ROWS;
      renderRecords();
    });
    el.btnMore.addEventListener('click', () => {
      state.shownRows += MORE_ROWS;
      renderRecords();
    });
    el.btnLess.addEventListener('click', () => {
      state.shownRows = FIRST_ROWS;
      renderRecords();
      el.secRecords.scrollIntoView();
    });
  }

  function bindEvents() {
    bindAccountEvents();
    bindImportEvents();
    bindRecordEvents();

    el.btnCopySummary.addEventListener('click', copyTextSummary);
    el.btnTheme.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'noir' ? 'dossier' : 'noir';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });

    el.fivesTabs.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-pool]');
      if (tab && tab.dataset.pool !== state.fivePool) openFivePool(tab.dataset.pool);
    });
    el.fivesTabs.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const tabs = [...el.fivesTabs.children];
      const at = tabs.indexOf(document.activeElement);
      const to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at - 1, ArrowLeft: at - 1, Home: 0, End: -1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const tab = tabs.at(to % tabs.length);
      tab.focus();
      openFivePool(tab.dataset.pool);
    });
    el.fivesPager.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-turn]');
      if (btn) layoutFives(Number(btn.dataset.turn));
    });
    el.fivesList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-five]');
      if (btn) selectFive(state.analysis.fives[btn.dataset.five]);
    });
    el.dashboard.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-find], [data-scope]');
      if (!btn) return;
      const { find, scope } = btn.dataset;
      openRecords(find ? { filterStar: '5', searchQuery: find } : { filterPool: scope });
    });
    el.calendarPager.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-turn]');
      if (btn) layoutCalendar(Number(btn.dataset.turn));
    });

    window.addEventListener('resize', () => {
      layoutFives();
      if (state.analysis) layoutCalendar();
    });
    window.addEventListener('scroll', () => state.analysis && trackNav(), { passive: true });

    // 首屏高度会随内容展开变化，背景跟着重画
    const backdrop = new ResizeObserver(() => {
      drawSky();
      drawDraft();
    });
    backdrop.observe(el.hero);
    backdrop.observe(el.dashboard);
  }

  // ---------- 初始化 ----------
  applyTheme(document.documentElement.dataset.theme);
  document.querySelectorAll('[data-command]').forEach((node) => {
    node.textContent = buildPowerShellCommand();
  });
  loadStore();
  bindEvents();
  renderAll();
  checkUrlHashImport();
})();
