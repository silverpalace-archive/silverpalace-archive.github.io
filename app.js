(() => {
  'use strict';

  const STORAGE_KEY = 'silver_palace_gacha_store_v1';
  const THEME_KEY = 'silver_palace_gacha_theme_v1';
  const PAGE_SIZE = 50;

  // 21 位角色官方头像映射表（含简体/繁体/别称兼容）
  const CHAR_AVATAR_MAP = {
    灰姑娘: './assets/avatars/cinderella.webp',
    厄什栗: './assets/avatars/cinderella.webp',
    Cinderella: './assets/avatars/cinderella.webp',
    库拉蒂: './assets/avatars/kuladi.webp',
    庫拉蒂: './assets/avatars/kuladi.webp',
    摩戈: './assets/avatars/moge.webp',
    馨西亚二世: './assets/avatars/xinxia.webp',
    馨西亚: './assets/avatars/xinxia.webp',
    馨西亞二世: './assets/avatars/xinxia.webp',
    馨西亞: './assets/avatars/xinxia.webp',
    汀思黎: './assets/avatars/tingsili.webp',
    雷可司: './assets/avatars/leikesi.webp',
    红蔷薇: './assets/avatars/hongqiangwei.webp',
    紅薔薇: './assets/avatars/hongqiangwei.webp',
    绊生: './assets/avatars/bansheng.webp',
    絆生: './assets/avatars/bansheng.webp',
    格林: './assets/avatars/gelin.webp',
    劳伦警长: './assets/avatars/laolun.webp',
    劳伦: './assets/avatars/laolun.webp',
    勞倫: './assets/avatars/laolun.webp',
    侦探: './assets/avatars/detective.webp',
    偵探: './assets/avatars/detective.webp',
    法索: './assets/avatars/fasuo.webp',
    法索医生: './assets/avatars/fasuo.webp',
    边沁: './assets/avatars/bianqin.webp',
    邊沁: './assets/avatars/bianqin.webp',
    尔阁: './assets/avatars/erge.webp',
    爾閣: './assets/avatars/erge.webp',
    尔阁酒保: './assets/avatars/erge.webp',
    考狄莱: './assets/avatars/kaodilai.webp',
    考狄萊: './assets/avatars/kaodilai.webp',
    蓝舌: './assets/avatars/lanshe.webp',
    藍舌: './assets/avatars/lanshe.webp',
    梭闪: './assets/avatars/suoshan.webp',
    梭閃: './assets/avatars/suoshan.webp',
    缩闪: './assets/avatars/suoshan.webp',
    古科: './assets/avatars/guke.webp',
    咯噔队长: './assets/avatars/gedeng.webp',
    咯噔隊長: './assets/avatars/gedeng.webp',
    阿芙: './assets/avatars/afu.webp',
    阿芙女仆: './assets/avatars/afu.webp',
    阿福: './assets/avatars/afu.webp',
    菲斯: './assets/avatars/feisi.webp',
  };

  // 全部 71 张官方动机（3★/4★/5★）卡面映射表（兼容简/繁/英）
  const MOTIVE_ART_MAP = {
    // --- 3★ 动机（全部 18 种精确对应） ---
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

    // --- 4★ 动机（实测卡池全命中 + 其余图鉴全映射） ---
    探求者之谜: '12041001', 好奇之谜: '12041001', 'The Curiosity Mystery': '12041001',
    洞察眼之谜: '12041002', 清明之谜: '12041002', 'The Lucidity Mystery': '12041002',
    失窃银币之谜: '12041005', 被盗银币之谜: '12041005', 'The Stolen Silver Mystery': '12041005',
    包围者之谜: '12041007', 猎人与猎物之谜: '12041007', 'The Hunted Hunter Mystery': '12041007',
    枯萎紫罗兰之谜: '12041008', 凋零紫罗兰之谜: '12041008', 'The Withering Violets Mystery': '12041008',
    破壳雏鸟之谜: '12041009', 雏鸟孵化之谜: '12041009', 'The Hatching Fledgling Mystery': '12041009',
    心跳率之谜: '12042001', 'The Heart Rate Mystery': '12042001',
    形式主义之谜: '12042002', 'The Formalism Mystery': '12042002',
    野家族之谜: '12042003', 疑似家族之谜: '12042003', 'The Wild Ones Mystery': '12042003',
    死体苏生之谜: '12042004', 死者苏生之谜: '12042004', 'The Resurrection Mystery': '12042004',
    无声雨之谜: '12042005', 'The Silent Rain Mystery': '12042005',
    生死同契之谜: '12042006', 生死不可分之谜: '12042006', 'The Entwined Fates Mystery': '12042006',
    往日面影之谜: '12042008', 昔日身影之谜: '12042008', 'The Remembered Figure Mystery': '12042008',
    降灵之谜: '12042009', 死者降灵之谜: '12042009', 'The Conjuring Mystery': '12042009',
    办公室之谜: '12043001', 'The Office Mystery': '12043001',
    机巧之谜: '12043002', 机械造物之谜: '12043002', 'The Mechanical Creations Mystery': '12043002',
    不朽肉体之谜: '12043003', 不朽之躯之谜: '12043003', 'The Undying Flesh Mystery': '12043003',
    劳作蜜蜂之谜: '12043004', 勤劳蜜蜂之谜: '12043004', 'The Toiling Bees Mystery': '12043004',
    异鳞漂泊之谜: '12043005', 'The Scaled Sojourner Mystery': '12043005',
    地下棺椁之谜: '12043007', 'The Buried Coffin Mystery': '12043007',
    繁荣之谜: '12044001', 繁荣光辉之谜: '12044001', 'The Prosperity Mystery': '12044001',
    青春期之谜: '12044002', 思春期之谜: '12044002', 'The Adolescence Mystery': '12044002',
    昔日圣人之谜: '12044003', 'The Bygone Saint Mystery': '12044003',
    穿塔之翼之谜: '12044005', 渡塔之翼之谜: '12044005', 'The Wingbeats Among Towers Mystery': '12044005',
    新生祝典之谜: '12044006', 觉醒仪式之谜: '12044006', 'The Rite of Awakening Mystery': '12044006',
    燃尽灰烬之谜: '12044008', 归灰之谜: '12044008', 'The Burned to Cinders Mystery': '12044008',
    象牙塔之谜: '12045001', 'The Ivory Tower Mystery': '12045001',
    早熟孩童之谜: '12045002', 'The Would-Be Adult Mystery': '12045002',
    细密针脚之谜: '12045003', 'The Fine Stitches Mystery': '12045003',
    空铠甲之谜: '12045004', 空壳铠甲之谜: '12045004', 'The Empty Armour Mystery': '12045004',
    思维殿堂之谜: '12045005', 心灵宫殿之谜: '12045005', 'The Mind Palace Mystery': '12045005',
    始圣母之谜: '12045006', 'The Primordial Mother Mystery': '12045006',
    永恒号之谜: '12045007', 'The Evermore Mystery': '12045007',
    假真心之谜: '12046001', 伪心之谜: '12046001', 'The Duplicity Mystery': '12046001',
    闪光灯之谜: '12046002', 'The Flashbulb Mystery': '12046002',
    祝典咖啡之谜: '12046003', 庆典饮品之谜: '12046003', 'The Festival Drinks Mystery': '12046003',
    小聪明之谜: '12046004', 巧计之谜: '12046004', 'The Clever Tricks Mystery': '12046004',
    无魂者之谜: '12046005', 'The Soulless Mystery': '12046005',
    狩猎之眼之谜: '12046008', 猎眼之谜: '12046008', 'The Hunting Eye Mystery': '12046008',

    // --- 5★ 动机（含限定专武「石中流火之谜」及常驻 5★ 全映射） ---
    镜中双影之谜: '12051001', 双生影之谜: '12051001', 分身之谜: '12051001', 'The Doppelganger Mystery': '12051001',
    秩序与罚之谜: '12051002', 条例之谜: '12051002', 'The Ordinance Mystery': '12051002',
    彼得潘之谜: '12051003', 'The Peter Pan Mystery': '12051003',
    骑士精神之谜: '12052001', 骑士道之谜: '12052001', 'The Chivalry Mystery': '12052001',
    灰姑娘之谜: '12052002', 'The Cinderella Mystery': '12052002',
    石中流火之谜: '12053001', 'The Burning Stone Mystery': '12053001',
    小红帽之谜: '12053002', 'The Little Red Riding Hood Mystery': '12053002',
    隐藏齿轮之谜: '12053003', 隐匿齿轮之谜: '12053003', 'The Unrecognised Gear Mystery': '12053003',
    人鱼公主之谜: '12054001', 小美人鱼之谜: '12054001', 人鱼之谜: '12054001', 'The Little Mermaid Mystery': '12054001',
    血之洗礼之谜: '12055001', 血洗之谜: '12055001', 'The Bloodbath Mystery': '12055001',
    爱与死之谜: '12055002', 'The Love and Death Mystery': '12055002',
    白雪公主之谜: '12055003', 白雪之谜: '12055003', 'The Snow White Mystery': '12055003',
    白昼梦之谜: '12056001', 'The Daydream Mystery': '12056001',
    睡美人之谜: '12056002', 'The Sleeping Beauty Mystery': '12056002',
  };

  // 常见繁体字到简体字归一表（便于国际服繁体抽卡记录自动命中素材）
  const TRAD_TO_SIMP = {
    謎: '谜', 幣: '币', 嘯: '啸', 勳: '勋', 異: '异', 類: '类', 斷: '断',
    守: '守', 護: '护', 鉛: '铅', 彈: '弹', 風: '风', 砲: '炮', 聲: '声',
    塗: '涂', 寶: '宝', 辦: '办', 室: '室', 鱗: '鳞', 聖: '圣', 無: '无',
    偽: '伪', 義: '义', 騎: '骑', 齒: '齿', 輪: '轮', 魚: '鱼', 愛: '爱',
    晝: '昼', 夢: '梦', 鏡: '镜', 雙: '双', 罰: '罚', 燈: '灯', 鎧: '铠',
  };

  // 《白银之城》5 个卡池规则与剧目海报配置
  const POOL_CONFIGS = [
    {
      id: '2001',
      act: 'ACT I · 2001',
      name: '限时剧目',
      subtitle: '限定角色 UP 池',
      banner: './assets/banner-2001.webp',
      hardPity: 100,
      hasLimitedUp: true,
      offBannerKeepsUpPity: true,
      maxTotalPulls: null,
    },
    {
      id: '3001',
      act: 'ACT II · 3001',
      name: '限时独白',
      subtitle: '限定动机 UP 池',
      banner: './assets/banner-3001.webp',
      hardPity: 80,
      hasLimitedUp: true,
      offBannerKeepsUpPity: false,
      maxTotalPulls: null,
    },
    {
      id: '1001',
      act: 'ACT III · 1001',
      name: '固定剧目',
      subtitle: '常驻角色池',
      banner: './assets/banner-1001.webp',
      hardPity: 80,
      hasLimitedUp: false,
      offBannerKeepsUpPity: false,
      maxTotalPulls: null,
    },
    {
      id: '1002',
      act: 'ACT IV · 1002',
      name: '固定独白',
      subtitle: '常驻动机池',
      banner: './assets/banner-1002.webp',
      hardPity: 80,
      hasLimitedUp: false,
      offBannerKeepsUpPity: false,
      maxTotalPulls: null,
    },
    {
      id: '4001',
      act: 'PROLOGUE · 4001',
      name: '首演剧目',
      subtitle: '新手角色池',
      banner: './assets/banner-4001.webp',
      hardPity: 50,
      hasLimitedUp: false,
      offBannerKeepsUpPity: false,
      maxTotalPulls: 50,
    },
  ];

  const POOL_MAP = Object.fromEntries(POOL_CONFIGS.map((p) => [p.id, p]));

  const state = {
    store: { activeUid: '', accounts: {} },
    filterPool: 'all',
    filterRarity: 'all',
    sortDesc: true,
    searchQuery: '',
    currentPage: 1,
    analysis: null,
  };

  const el = {
    dropOverlay: document.getElementById('drop-overlay'),
    navLinks: document.getElementById('nav-links'),
    accountSelect: document.getElementById('account-select'),
    fileInput: document.getElementById('file-input'),
    btnPasteModal: document.getElementById('btn-paste-modal'),
    btnEmptyPaste: document.getElementById('btn-empty-paste'),
    psCmdCode: document.getElementById('ps-cmd-code'),
    btnCopyCmd: document.getElementById('btn-copy-cmd'),
    btnCopySummary: document.getElementById('btn-copy-summary'),
    btnExport: document.getElementById('btn-export'),
    btnTheme: document.getElementById('btn-theme'),
    btnClear: document.getElementById('btn-clear'),
    toast: document.getElementById('toast'),
    emptyState: document.getElementById('empty-state'),
    dashboard: document.getElementById('dashboard'),
    metaUid: document.getElementById('meta-uid'),
    metaRegion: document.getElementById('meta-region'),
    metaRange: document.getElementById('meta-range'),
    metaUpdated: document.getElementById('meta-updated'),
    stampEn: document.getElementById('stamp-en'),
    stampCn: document.getElementById('stamp-cn'),
    kpiGrid: document.getElementById('kpi-grid'),
    fiveStarGallery: document.getElementById('five-star-gallery'),
    histHint: document.getElementById('hist-hint'),
    rarityBreakdown: document.getElementById('rarity-breakdown'),
    poolShare: document.getElementById('pool-share'),
    pityHistogram: document.getElementById('pity-histogram'),
    poolCards: document.getElementById('pool-cards'),
    tableCountHint: document.getElementById('table-count-hint'),
    poolFilterTabs: document.getElementById('pool-filter-tabs'),
    rarityFilterTabs: document.getElementById('rarity-filter-tabs'),
    btnSortOrder: document.getElementById('btn-sort-order'),
    searchInput: document.getElementById('search-input'),
    historyTbody: document.getElementById('history-tbody'),
    pagination: document.getElementById('pagination'),
    pasteModal: document.getElementById('paste-modal'),
    pasteModalBackdrop: document.getElementById('paste-modal-backdrop'),
    pasteTextarea: document.getElementById('paste-textarea'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    btnCancelModal: document.getElementById('btn-cancel-modal'),
    btnConfirmPaste: document.getElementById('btn-confirm-paste'),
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

  function resolveAvatar(name) {
    if (!name) return null;
    if (CHAR_AVATAR_MAP[name]) return CHAR_AVATAR_MAP[name];
    const base = String(name).split(/[·・\s]/)[0];
    return CHAR_AVATAR_MAP[base] || null;
  }

  function resolveMotiveArt(name) {
    if (!name) return null;
    const id = MOTIVE_ART_MAP[name] || MOTIVE_ART_MAP[normalizeCnKey(name)];
    return id ? `./assets/motives/${id}.webp` : null;
  }

  function renderMotiveSvg(starClass) {
    return `
      <svg class="motive-glyph ${starClass}" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 2.5L15.2 8.8L21.5 12L15.2 15.2L12 21.5L8.8 15.2L2.5 12L8.8 8.8L12 2.5Z" stroke="currentColor" stroke-width="1.5"/>
        <circle cx="12" cy="12" r="2.2" fill="currentColor"/>
      </svg>`;
  }

  function renderItemThumb(name, itemType, star, sizeCls = '', wrapSlot = false) {
    const starClass = star === 5 ? 'r5' : star === 4 ? 'r4' : 'r3';
    const isMotive = String(itemType || '').includes('动机') || String(itemType || '').includes('動機');
    let innerHtml = '';

    if (isMotive) {
      const motiveUrl = resolveMotiveArt(name);
      innerHtml = motiveUrl
        ? `<span class="motive-thumb ${sizeCls} ${starClass}"><img src="${motiveUrl}" alt="${escHtml(name)}" loading="lazy" /></span>`
        : `<span class="motive-thumb ${sizeCls} ${starClass}" title="动机">${renderMotiveSvg(starClass)}</span>`;
    } else {
      const avatarUrl = resolveAvatar(name);
      if (avatarUrl) {
        innerHtml = `<span class="avatar-thumb ${sizeCls} ${starClass}"><img src="${avatarUrl}" alt="${escHtml(name)}" loading="lazy" /></span>`;
      } else {
        const ch = String(name || '?').slice(0, 1);
        innerHtml = `<span class="avatar-thumb ${sizeCls} ${starClass}"><span class="avatar-monogram">${escHtml(ch)}</span></span>`;
      }
    }

    return wrapSlot ? `<span class="thumb-slot">${innerHtml}</span>` : innerHtml;
  }

  function showToast(msg, type = 'success') {
    el.toast.textContent = msg;
    el.toast.className = `toast ${type}`;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 5200);
  }

  function formatPct(num, total) {
    if (!total) return '0.00%';
    return `${((num / total) * 100).toFixed(2)}%`;
  }

  function formatAvg(sum, count) {
    if (!count) return '-';
    return (sum / count).toFixed(1);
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

  function pityLuckClass(pity, hardPity) {
    const ratio = pity / (hardPity || 80);
    if (ratio <= 0.38) return 'lucky';
    if (ratio <= 0.78) return 'normal';
    return 'unlucky';
  }

  function computeVerdict(avgPity5, total5) {
    if (!total5 || avgPity5 == null) {
      return { en: 'AWAITING CURTAIN', cn: '静待破幕' };
    }
    if (avgPity5 <= 35) {
      return { en: 'SILVER BLESSED', cn: '白银眷顾' };
    }
    if (avgPity5 <= 52) {
      return { en: 'SHARP DEDUCTION', cn: '稳健破幕' };
    }
    if (avgPity5 <= 66) {
      return { en: 'STEADY TRAIL', cn: '循迹而行' };
    }
    return { en: 'DEEP FOG', cn: '迷雾深潜' };
  }

  // ---------- 主题切换 ----------

  function applyTheme(theme) {
    const t = theme === 'dossier' ? 'dossier' : 'noir';
    document.documentElement.setAttribute('data-theme', t);
    localStorage.setItem(THEME_KEY, t);
    if (el.btnTheme) {
      el.btnTheme.title =
        t === 'noir'
          ? '当前：暗夜剧场（点击切换为「白银卷宗」浅色纸面）'
          : '当前：白银卷宗（点击切换为「暗夜剧场」深色主题）';
    }
  }

  function buildPowerShellCommand() {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      const baseDir = new URL('./', window.location.href).href;
      const scriptUrl = new URL('./fetch_gacha.ps1', baseDir).href;
      return `$env:SP_WEB_URL="${baseDir}"; $wc=New-Object Net.WebClient; $wc.Encoding=[Text.Encoding]::UTF8; iex $wc.DownloadString("${scriptUrl}")`;
    }
    return 'powershell -ExecutionPolicy Bypass -File .\\fetch_gacha.ps1';
  }

  function initPowerShellCommandBox() {
    if (!el.psCmdCode) return;
    el.psCmdCode.textContent = buildPowerShellCommand();
  }

  function initTheme() {
    applyTheme(localStorage.getItem(THEME_KEY) || 'noir');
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
      throw new Error('当前浏览器不支持 GZip 解压，请改用 JSON 文件导入');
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

  function normalizeImportPayload(payload) {
    if (!payload || typeof payload !== 'object' || !payload.pools || typeof payload.pools !== 'object') {
      throw new Error('JSON 缺少 pools 字段，请确认是白银之城抽卡记录导出文件');
    }

    const roleId = String(payload.role_id || 'unknown');
    const region = String(payload.region || 'cn');
    const exportedAt = String(payload.exported_at || new Date().toISOString());
    const pools = {};

    for (const [poolId, poolObj] of Object.entries(payload.pools)) {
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
      throw new Error('导入数据中未找到有效的卡池记录');
    }

    return { role_id: roleId, region, exported_at: exportedAt, pools };
  }

  function recSig(r) {
    return `${r.date}|${r.item_name}|${r.item_type_name}|${r.level}`;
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

    existing.region = normalized.region || existing.region;
    existing.updated_at = normalized.exported_at || new Date().toISOString();
    state.store.accounts[uid] = existing;
    state.store.activeUid = uid;
    saveStore();

    return { uid, totalAdded };
  }

  // ---------- 核心统计分析 ----------

  function analyzeAccount(account) {
    const poolIds = [
      ...POOL_CONFIGS.map((c) => c.id),
      ...Object.keys(account.pools).filter((id) => !POOL_MAP[id]),
    ];

    const poolAnalyses = [];
    const allRowsChrono = [];
    const allFivePities = [];
    const fiveStarMap = new Map();

    let grandTotal = 0;
    let total5 = 0;
    let total5Up = 0;
    let total5Off = 0;
    let total5Std = 0;
    let total4 = 0;
    let total3 = 0;
    let sumPity5All = 0;
    let limitedUpPullSum = 0;
    let limitedUpCount = 0;
    let limitedFiveCount = 0;
    let minDate = '';
    let maxDate = '';

    for (const poolId of poolIds) {
      const cfg = POOL_MAP[poolId] || {
        id: poolId,
        act: `ACT · ${poolId}`,
        name: account.pools[poolId]?.pool_name || `卡池 ${poolId}`,
        subtitle: '其他剧目',
        banner: './assets/banner-1001.webp',
        hardPity: 80,
        hasLimitedUp: false,
        offBannerKeepsUpPity: false,
        maxTotalPulls: null,
      };
      const rawPool = account.pools[poolId];
      const rawRecords = rawPool?.records || [];
      const poolName = rawPool?.pool_name || cfg.name;

      const chrono = [...rawRecords].reverse();
      let pity5 = 0;
      let upPity5 = 0;
      let pity4 = 0;
      let count5 = 0;
      let count5Up = 0;
      let count5Off = 0;
      let count4 = 0;
      let count3 = 0;
      let sumPity5 = 0;
      const fiveStars = [];

      chrono.forEach((rec, index) => {
        const seq = index + 1;
        const star = levelToStar(rec.level);
        const up = isUpLevel(rec.level);

        pity5 += 1;
        upPity5 += 1;
        pity4 += 1;

        if (!minDate || rec.date < minDate) minDate = rec.date;
        if (!maxDate || rec.date > maxDate) maxDate = rec.date;

        let pullCost5 = null;
        let pullCostUp = null;

        if (star === 5) {
          count5 += 1;
          pullCost5 = pity5;
          sumPity5 += pity5;
          allFivePities.push({ pity: pity5, hardPity: cfg.hardPity, poolId, name: rec.item_name });

          if (cfg.hasLimitedUp) {
            limitedFiveCount += 1;
            if (up) {
              count5Up += 1;
              pullCostUp = upPity5;
              limitedUpPullSum += upPity5;
              limitedUpCount += 1;
              upPity5 = 0;
            } else {
              count5Off += 1;
              if (!cfg.offBannerKeepsUpPity) {
                upPity5 = 0;
              }
            }
          }

          // 汇总 5★ 获录角色展廊
          const entry = fiveStarMap.get(rec.item_name) || {
            name: rec.item_name,
            type: rec.item_type_name,
            count: 0,
            isLimitedUp: false,
            minPity: Infinity,
            pitySum: 0,
            lastDate: '',
          };
          entry.count += 1;
          if (up) entry.isLimitedUp = true;
          entry.minPity = Math.min(entry.minPity, pity5);
          entry.pitySum += pity5;
          if (rec.date > entry.lastDate) entry.lastDate = rec.date;
          fiveStarMap.set(rec.item_name, entry);

          fiveStars.push({
            seq,
            name: rec.item_name,
            type: rec.item_type_name,
            date: rec.date,
            level: rec.level,
            isUp: up,
            isOffBanner: cfg.hasLimitedUp && !up,
            pity: pity5,
            upPity: pullCostUp,
          });
          pity5 = 0;
        } else if (star === 4) {
          count4 += 1;
          pity4 = 0;
        } else {
          count3 += 1;
        }

        allRowsChrono.push({
          poolId,
          poolName,
          seq,
          date: rec.date,
          item_name: rec.item_name,
          item_type_name: rec.item_type_name,
          level: rec.level,
          star,
          isUp: up,
          hasLimitedUp: cfg.hasLimitedUp,
          pityCost: pullCost5,
        });
      });

      grandTotal += chrono.length;
      total5 += count5;
      total5Up += count5Up;
      total5Off += count5Off;
      if (!cfg.hasLimitedUp) total5Std += count5;
      total4 += count4;
      total3 += count3;
      sumPity5All += sumPity5;

      poolAnalyses.push({
        ...cfg,
        name: poolName,
        total: chrono.length,
        count5,
        count5Up,
        count5Off,
        count4,
        count3,
        currentPity5: pity5,
        currentUpPity5: cfg.offBannerKeepsUpPity ? upPity5 : pity5,
        currentPity4: pity4,
        avgPity5: count5 ? sumPity5 / count5 : null,
        avgPity4: count4 ? chrono.length / count4 : null,
        fiveStars,
      });
    }

    const fiveStarRoster = [...fiveStarMap.values()].sort((a, b) => {
      if (a.isLimitedUp !== b.isLimitedUp) return a.isLimitedUp ? -1 : 1;
      if (a.count !== b.count) return b.count - a.count;
      return b.lastDate.localeCompare(a.lastDate);
    });

    return {
      roleId: account.role_id,
      region: account.region || 'cn',
      updatedAt: account.updated_at || '',
      grandTotal,
      total5,
      total5Up,
      total5Off,
      total5Std,
      total4,
      total3,
      avgPity5All: total5 ? sumPity5All / total5 : null,
      avgUpPity: limitedUpCount ? limitedUpPullSum / limitedUpCount : null,
      limitedFiveCount,
      limitedUpCount,
      minDate,
      maxDate,
      pools: poolAnalyses,
      allFivePities,
      fiveStarRoster,
      allRowsChrono,
    };
  }

  // ---------- 渲染函数 ----------

  function renderAccountSelector() {
    const uids = Object.keys(state.store.accounts);
    const hasAccount = uids.length > 0;
    el.accountSelect.classList.toggle('hidden', !hasAccount);
    el.btnCopySummary.classList.toggle('hidden', !hasAccount);
    el.btnExport.classList.toggle('hidden', !hasAccount);
    el.btnClear.classList.toggle('hidden', !hasAccount);

    if (!hasAccount) return;

    el.accountSelect.innerHTML = uids
      .map((uid) => {
        const acc = state.store.accounts[uid];
        const total = Object.values(acc.pools || {}).reduce((s, p) => s + (p.records?.length || 0), 0);
        const sel = uid === state.store.activeUid ? 'selected' : '';
        return `<option value="${escHtml(uid)}" ${sel}>UID ${escHtml(uid)} (${total} 抽)</option>`;
      })
      .join('');
  }

  function renderKpis(a) {
    const upSub =
      a.limitedFiveCount > 0
        ? `UP 率 ${formatPct(a.limitedUpCount, a.limitedFiveCount)}（${a.limitedUpCount} UP · ${a.total5Off} 歪）`
        : '暂无限定 5★';

    const cards = [
      {
        label: '总抽数',
        value: `${a.grandTotal}`,
        sub: `${a.pools.filter((p) => p.total > 0).length} 个卡池有记录`,
        cls: '',
        valCls: '',
      },
      {
        label: '5★ 出货',
        value: `${a.total5}`,
        sub: `出率 ${formatPct(a.total5, a.grandTotal)}`,
        cls: 'accent-gold',
        valCls: 'gold',
      },
      {
        label: '5★ 均抽',
        value: a.avgPity5All ? `${a.avgPity5All.toFixed(1)} 抽` : '-',
        sub: a.total5 ? `含限定与常驻` : '暂无出金',
        cls: '',
        valCls: a.avgPity5All && a.avgPity5All <= 42 ? 'lucky' : 'gold',
      },
      {
        label: '限定 UP 均抽',
        value: a.avgUpPity ? `${a.avgUpPity.toFixed(1)} 抽` : '-',
        sub: upSub,
        cls: '',
        valCls: 'gold',
      },
      {
        label: '4★ 出货',
        value: `${a.total4}`,
        sub: `出率 ${formatPct(a.total4, a.grandTotal)} · 均 ${formatAvg(a.grandTotal, a.total4)} 抽`,
        cls: '',
        valCls: 'violet',
      },
    ];

    el.kpiGrid.innerHTML = cards
      .map(
        (c) => `
        <div class="kpi-card ${c.cls}">
          <div class="kpi-label">${c.label}</div>
          <div class="kpi-value ${c.valCls}">${c.value}</div>
          <div class="kpi-sub">${c.sub}</div>
        </div>`
      )
      .join('');
  }

  function renderFiveStarGallery(a) {
    if (!a.fiveStarRoster.length) {
      el.fiveStarGallery.classList.add('hidden');
      return;
    }

    el.fiveStarGallery.classList.remove('hidden');
    el.fiveStarGallery.innerHTML = `
      <div class="roster-header">
        <span class="roster-title">已获 5★（${a.fiveStarRoster.length} 种 · 共 ${a.total5} 金）</span>
        <span class="roster-hint">点击筛选明细</span>
      </div>
      <div class="roster-cards">
        ${a.fiveStarRoster
          .map((item) => {
            const isMotive = String(item.type || '').includes('动机') || String(item.type || '').includes('動機');
            const imgUrl = isMotive ? resolveMotiveArt(item.name) : resolveAvatar(item.name);
            const avHtml = imgUrl
              ? `<img src="${imgUrl}" alt="${escHtml(item.name)}" />`
              : renderMotiveSvg('r5');
            const badge = item.isLimitedUp
              ? '<span class="tag tag-up5">限定 UP</span>'
              : '<span class="tag tag-std5">5★</span>';
            const avg = (item.pitySum / item.count).toFixed(1);
            const metaText = item.count > 1 ? `最欧 ${item.minPity} 抽 · 均 ${avg} 抽` : `${item.minPity} 抽获录`;
            return `
              <button class="roster-card ${item.isLimitedUp ? 'is-up' : ''}" type="button" data-roster-name="${escHtml(item.name)}">
                <div class="roster-avatar-wrap ${isMotive ? 'is-motive' : ''}">
                  ${avHtml}
                  ${item.count > 1 ? `<span class="roster-count">×${item.count}</span>` : ''}
                </div>
                <div class="roster-info">
                  <div class="roster-name-row">
                    <span class="roster-name">${escHtml(item.name)}</span>
                    ${badge}
                  </div>
                  <span class="roster-meta">${metaText}</span>
                </div>
              </button>`;
          })
          .join('')}
      </div>
    `;
  }

  function renderBreakdown(a) {
    const total = a.grandTotal || 1;
    const p5 = (a.total5 / total) * 100;
    const p4 = (a.total4 / total) * 100;
    const p3 = (a.total3 / total) * 100;

    el.rarityBreakdown.innerHTML = `
      <div class="stacked-bar">
        <div class="stacked-seg seg-5" style="width:${p5.toFixed(2)}%" title="5★ ${a.total5}"></div>
        <div class="stacked-seg seg-4" style="width:${p4.toFixed(2)}%" title="4★ ${a.total4}"></div>
        <div class="stacked-seg seg-3" style="width:${p3.toFixed(2)}%" title="3★ ${a.total3}"></div>
      </div>
      <div class="legend-grid">
        <div class="legend-item"><span class="dot dot-5"></span><span>5★ <strong>${a.total5}</strong> (${formatPct(a.total5, a.grandTotal)})</span></div>
        <div class="legend-item"><span class="dot dot-4"></span><span>4★ <strong>${a.total4}</strong> (${formatPct(a.total4, a.grandTotal)})</span></div>
        <div class="legend-item"><span class="dot dot-3"></span><span>3★ <strong>${a.total3}</strong> (${formatPct(a.total3, a.grandTotal)})</span></div>
      </div>
    `;

    el.poolShare.innerHTML = `
      <div class="pool-share-list">
        ${a.pools
          .map((p) => {
            const pct = a.grandTotal ? (p.total / a.grandTotal) * 100 : 0;
            return `
              <div class="pool-share-row">
                <span class="pool-share-name">${escHtml(p.name)}</span>
                <div class="pool-share-track"><div class="pool-share-fill" style="width:${pct.toFixed(1)}%"></div></div>
                <span class="pool-share-val">${p.total} 抽</span>
              </div>`;
          })
          .join('')}
      </div>
    `;
  }

  function renderHistogram(a) {
    if (a.allFivePities.length === 0) {
      el.histHint.textContent = '暂无出金数据';
      el.pityHistogram.innerHTML = '<div class="histogram-empty">暂无 5★ 出货记录</div>';
      return;
    }

    const minP = Math.min(...a.allFivePities.map((x) => x.pity));
    const maxP = Math.max(...a.allFivePities.map((x) => x.pity));
    el.histHint.textContent = `最欧 ${minP} 抽 · 最非 ${maxP} 抽`;

    const buckets = [
      { label: '1-20', min: 1, max: 20, color: 'var(--lucky)', count: 0 },
      { label: '21-40', min: 21, max: 40, color: 'var(--lucky)', count: 0 },
      { label: '41-60', min: 41, max: 60, color: 'var(--gold)', count: 0 },
      { label: '61-80', min: 61, max: 80, color: 'var(--gold)', count: 0 },
      { label: '81-100', min: 81, max: 100, color: 'var(--crimson)', count: 0 },
    ];

    for (const item of a.allFivePities) {
      const b = buckets.find((x) => item.pity >= x.min && item.pity <= x.max) || buckets[buckets.length - 1];
      b.count += 1;
    }

    const maxCount = Math.max(...buckets.map((b) => b.count), 1);
    const svgW = 460;
    const svgH = 192;
    const padTop = 28;
    const padBottom = 32;
    const chartH = svgH - padTop - padBottom;
    const colW = svgW / buckets.length;
    const barW = 42;

    const barsSvg = buckets
      .map((b, i) => {
        const h = b.count ? Math.max(8, (b.count / maxCount) * chartH) : 2;
        const x = i * colW + (colW - barW) / 2;
        const y = padTop + (chartH - h);
        const cx = x + barW / 2;
        return `
          <g>
            <rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="1" fill="${b.color}" opacity="${b.count ? 0.88 : 0.16}" />
            <text x="${cx}" y="${y - 8}" text-anchor="middle" fill="${b.count ? 'var(--text-strong)' : 'var(--text-dim)'}" font-size="12" font-weight="700">${b.count}</text>
            <text x="${cx}" y="${svgH - 9}" text-anchor="middle" fill="var(--text-muted)" font-size="11">${b.label} 抽</text>
          </g>`;
      })
      .join('');

    el.pityHistogram.innerHTML = `
      <svg viewBox="0 0 ${svgW} ${svgH}" width="100%" height="192" role="img" aria-label="5星出货抽数区间分布">
        <line x1="16" y1="${padTop + chartH}" x2="${svgW - 16}" y2="${padTop + chartH}" stroke="var(--border-strong)" />
        <line x1="16" y1="${padTop + chartH / 2}" x2="${svgW - 16}" y2="${padTop + chartH / 2}" stroke="var(--border)" stroke-dasharray="3 4" />
        ${barsSvg}
      </svg>
    `;
  }

  function renderPoolCards(a) {
    el.poolCards.innerHTML = a.pools
      .map((p) => {
        const isFinishedNovice = p.maxTotalPulls && p.total >= p.maxTotalPulls;
        const mainPity = p.offBannerKeepsUpPity ? p.currentUpPity5 : p.currentPity5;
        const remain = Math.max(0, p.hardPity - mainPity);
        const pityPct = isFinishedNovice ? 100 : Math.min(100, (mainPity / p.hardPity) * 100);
        const pity4Pct = Math.min(100, (p.currentPity4 / 10) * 100);

        let pityTitle = '5★ 保底';
        if (p.offBannerKeepsUpPity) pityTitle = 'UP 保底（歪不重置）';
        else if (p.hasLimitedUp) pityTitle = 'UP 保底';

        const extraPityHint =
          p.offBannerKeepsUpPity && p.currentUpPity5 !== p.currentPity5
            ? ` · 距上金 ${p.currentPity5}`
            : '';

        const pityStatusHtml = isFinishedNovice
          ? `<strong>已收官（${p.total}/${p.maxTotalPulls}）</strong>`
          : `<strong>${mainPity} / ${p.hardPity}</strong><span class="pity-remain">余 ${remain}${extraPityHint}</span>`;

        const fiveListHtml = p.fiveStars.length
          ? `
            <div class="five-list">
              <div class="five-list-title">
                <span>5★ 出货记录</span>
                <span>${p.fiveStars.length} 金</span>
              </div>
              ${p.fiveStars
                .map((f) => {
                  const luck = pityLuckClass(f.pity, p.hardPity);
                  const fillW = Math.min(100, Math.max(10, (f.pity / p.hardPity) * 100));
                  let tagHtml = '<span class="tag tag-std5">5★</span>';
                  if (p.hasLimitedUp) {
                    tagHtml = f.isUp
                      ? '<span class="tag tag-up5">UP</span>'
                      : '<span class="tag tag-off5">歪</span>';
                  }
                  const upNote =
                    p.offBannerKeepsUpPity && f.isUp && f.upPity && f.upPity !== f.pity
                      ? `<span class="five-bar-upnote">UP累计 ${f.upPity}</span>`
                      : '';
                  return `
                    <div class="five-bar-item" title="${escHtml(f.date)} · 第 ${f.seq} 抽">
                      <div class="five-bar-fill ${luck}" style="width:${fillW.toFixed(1)}%"></div>
                      <div class="five-bar-left">
                        ${renderItemThumb(f.name, f.type, 5, 'lg')}
                        <span class="five-bar-name">${escHtml(f.name)}</span>
                        ${tagHtml}
                      </div>
                      <div class="five-bar-right">
                        ${upNote}
                        <span class="five-bar-pity ${luck}">${f.pity} 抽</span>
                      </div>
                    </div>`;
                })
                .join('')}
            </div>`
          : `<div class="no-five">${p.total ? '暂未出金' : '暂无记录'}</div>`;

        const bgStyle = p.banner ? `style="background-image:url('${escHtml(p.banner)}')"` : '';

        return `
          <article class="pool-card ${p.total === 0 ? 'empty-pool' : ''}">
            <div class="pool-card-top" ${bgStyle}>
              <div>
                <h3 class="pool-title">${escHtml(p.name)}</h3>
                <div class="pool-subtitle">${escHtml(p.subtitle)}</div>
              </div>
              <div class="pool-total-box">
                <span class="pool-total-num">${p.total}</span><span class="pool-total-unit">抽</span>
              </div>
            </div>

            <div class="pool-card-body">
              <div class="pity-block">
                <div class="pity-row">
                  <div class="pity-label-line">
                    <span>${pityTitle}</span>
                    <span>${pityStatusHtml}</span>
                  </div>
                  <div class="pity-track">
                    <div class="pity-fill ${isFinishedNovice ? 'done' : 'gold'}" style="width:${pityPct.toFixed(1)}%"></div>
                  </div>
                </div>
                ${
                  !isFinishedNovice
                    ? `
                  <div class="pity-row">
                    <div class="pity-label-line">
                      <span>4★ 保底</span>
                      <strong>${p.currentPity4} / 10</strong>
                    </div>
                    <div class="pity-track">
                      <div class="pity-fill violet" style="width:${pity4Pct.toFixed(1)}%"></div>
                    </div>
                  </div>`
                    : ''
                }
              </div>

              <div class="pool-metrics">
                <div class="mini-metric">
                  <span class="mini-label">5★ 均抽</span>
                  <span class="mini-val gold">${p.avgPity5 ? `${p.avgPity5.toFixed(1)}` : '-'}</span>
                </div>
                <div class="mini-metric">
                  <span class="mini-label">5★ 出率</span>
                  <span class="mini-val gold">${formatPct(p.count5, p.total)}</span>
                </div>
                <div class="mini-metric">
                  <span class="mini-label">4★ 数 / 均抽</span>
                  <span class="mini-val violet">${p.count4} / ${p.avgPity4 ? p.avgPity4.toFixed(1) : '-'}</span>
                </div>
              </div>

              ${fiveListHtml}
            </div>
          </article>`;
      })
      .join('');
  }

  function renderPoolFilterTabs(a) {
    const tabs = [
      { id: 'all', label: `全部剧目 (${a.grandTotal})` },
      ...a.pools.map((p) => ({ id: p.id, label: `${p.name} (${p.total})` })),
    ];

    el.poolFilterTabs.innerHTML = tabs
      .map(
        (t) =>
          `<button class="pill-tab ${state.filterPool === t.id ? 'active' : ''}" data-pool="${escHtml(t.id)}" type="button">${escHtml(t.label)}</button>`
      )
      .join('');
  }

  function renderRarityTag(row) {
    if (row.star === 5) {
      if (row.hasLimitedUp) {
        return row.isUp
          ? '<span class="tag tag-up5">5★ UP</span>'
          : '<span class="tag tag-off5">5★ 歪</span>';
      }
      return '<span class="tag tag-std5">5★</span>';
    }
    if (row.star === 4) {
      return row.isUp
        ? '<span class="tag tag-up4">4★ UP</span>'
        : '<span class="tag tag-std4">4★</span>';
    }
    return '<span class="tag tag-r3">3★</span>';
  }

  function renderTable() {
    const a = state.analysis;
    if (!a) return;

    const q = state.searchQuery.trim().toLowerCase();
    const filtered = a.allRowsChrono.filter((row) => {
      if (state.filterPool !== 'all' && row.poolId !== state.filterPool) return false;
      if (state.filterRarity === '5up') {
        if (!(row.star === 5 && row.isUp)) return false;
      } else if (state.filterRarity !== 'all' && String(row.star) !== state.filterRarity) {
        return false;
      }
      if (q && !row.item_name.toLowerCase().includes(q) && !row.item_type_name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    filtered.sort((x, y) => {
      const dir = state.sortDesc ? -1 : 1;
      if (x.date !== y.date) return x.date < y.date ? -dir : dir;
      if (x.poolId !== y.poolId) return x.poolId.localeCompare(y.poolId);
      return (x.seq - y.seq) * dir;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.currentPage > totalPages) state.currentPage = totalPages;
    const start = (state.currentPage - 1) * PAGE_SIZE;
    const pageRows = filtered.slice(start, start + PAGE_SIZE);

    el.tableCountHint.textContent = `共 ${filtered.length} 条`;
    el.btnSortOrder.textContent = state.sortDesc ? '最新优先 ↓' : '最早优先 ↑';

    if (pageRows.length === 0) {
      el.historyTbody.innerHTML =
        '<tr><td colspan="7" style="text-align:center;color:var(--text-dim);padding:26px;">暂无匹配记录</td></tr>';
    } else {
      el.historyTbody.innerHTML = pageRows
        .map((row) => {
          const rowCls = row.star === 5 ? 'row-r5' : row.star === 4 ? 'row-r4' : '';
          const pityCell =
            row.pityCost != null
              ? `<strong>${row.pityCost} 抽</strong>`
              : '<span style="color:var(--text-dim)">—</span>';
          return `
            <tr class="${rowCls}">
              <td class="cell-seq">#${row.seq}</td>
              <td class="cell-time">${escHtml(row.date)}</td>
              <td>${escHtml(row.poolName)}</td>
              <td>
                <div class="item-cell-wrap">
                  ${renderItemThumb(row.item_name, row.item_type_name, row.star, '', true)}
                  <span class="cell-name-text">${escHtml(row.item_name)}</span>
                </div>
              </td>
              <td>${escHtml(row.item_type_name)}</td>
              <td>${renderRarityTag(row)}</td>
              <td class="cell-pity">${pityCell}</td>
            </tr>`;
        })
        .join('');
    }

    el.pagination.innerHTML = `
      <span>第 ${state.currentPage} / ${totalPages} 页</span>
      <div class="page-btns">
        <button class="btn btn-outline btn-sm" type="button" data-page="1" ${state.currentPage <= 1 ? 'disabled' : ''}>首页</button>
        <button class="btn btn-outline btn-sm" type="button" data-page="${state.currentPage - 1}" ${state.currentPage <= 1 ? 'disabled' : ''}>上一页</button>
        <button class="btn btn-outline btn-sm" type="button" data-page="${state.currentPage + 1}" ${state.currentPage >= totalPages ? 'disabled' : ''}>下一页</button>
        <button class="btn btn-outline btn-sm" type="button" data-page="${totalPages}" ${state.currentPage >= totalPages ? 'disabled' : ''}>末页</button>
      </div>
    `;
  }

  function renderAll() {
    renderAccountSelector();
    const uid = state.store.activeUid;
    const account = uid ? state.store.accounts[uid] : null;

    if (!account) {
      state.analysis = null;
      el.emptyState.classList.remove('hidden');
      el.dashboard.classList.add('hidden');
      return;
    }

    const a = analyzeAccount(account);
    state.analysis = a;
    el.emptyState.classList.add('hidden');
    el.dashboard.classList.remove('hidden');

    el.metaUid.textContent = `UID ${a.roleId}`;
    el.metaRegion.textContent = a.region.toUpperCase();
    el.metaRange.textContent = a.minDate
      ? `${a.minDate.slice(0, 10)} ~ ${a.maxDate.slice(0, 10)}`
      : '-';
    el.metaUpdated.textContent = a.updatedAt
      ? `更新于 ${new Date(a.updatedAt).toLocaleString('zh-CN')}`
      : '';

    const verdict = computeVerdict(a.avgPity5All, a.total5);
    el.stampEn.textContent = verdict.en;
    el.stampCn.textContent = verdict.cn;

    renderKpis(a);
    renderFiveStarGallery(a);
    renderBreakdown(a);
    renderHistogram(a);
    renderPoolCards(a);
    renderPoolFilterTabs(a);
    renderTable();
  }

  // ---------- 文本战绩摘要 ----------

  async function copyTextSummary() {
    const a = state.analysis;
    if (!a) return;

    const lines = [
      `【白银之城 · 破幕战绩】UID ${a.roleId} (${a.region.toUpperCase()})`,
      `总计 ${a.grandTotal} 抽｜5★ ${a.total5} 个（均 ${a.avgPity5All ? a.avgPity5All.toFixed(1) : '-'} 抽，出率 ${formatPct(a.total5, a.grandTotal)}）｜4★ ${a.total4} 个`,
    ];
    for (const p of a.pools) {
      if (p.total === 0) continue;
      const pityMain = p.offBannerKeepsUpPity ? p.currentUpPity5 : p.currentPity5;
      const items = p.fiveStars
        .map((f) => `${f.name}${p.hasLimitedUp ? (f.isUp ? '[UP]' : '[歪]') : ''}(${f.pity})`)
        .join('、');
      lines.push(
        `- ${p.name}：${p.total} 抽｜已垫 ${pityMain}/${p.hardPity}${items ? `｜5★：${items}` : ''}`
      );
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('已复制战绩文字摘要到剪贴板！', 'success');
    } catch {
      showToast('剪贴板写入受限，请手动使用导出备份。', 'error');
    }
  }

  // ---------- 导入导出 ----------

  async function importRawText(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) throw new Error('输入内容为空');

    let parsed;
    if (/^(?:SP1|SPT1):/.test(trimmed)) {
      parsed = await decodeCompressedToken(trimmed);
    } else {
      parsed = JSON.parse(trimmed);
    }

    const normalized = normalizeImportPayload(parsed);
    const { uid, totalAdded } = upsertAccountData(normalized);
    state.filterPool = 'all';
    state.filterRarity = 'all';
    state.searchQuery = '';
    state.currentPage = 1;
    el.searchInput.value = '';
    updateRarityTabUI();
    renderAll();

    showToast(
      totalAdded > 0
        ? `卷宗归档成功（UID ${uid}）：新增合并 ${totalAdded} 条记录，当前共 ${state.analysis.grandTotal} 抽。`
        : `卷宗同步完成（UID ${uid}）：无新增记录（已自动去重），当前共 ${state.analysis.grandTotal} 抽。`,
      'success'
    );
  }

  async function importFromFile(file) {
    try {
      const text = await file.text();
      await importRawText(text);
    } catch (err) {
      showToast(`导入失败：${err.message || err}`, 'error');
    }
  }

  async function checkUrlHashImport() {
    const hash = window.location.hash || '';
    const m = hash.match(/^#import=(.+)$/);
    if (!m) return;
    try {
      const token = decodeURIComponent(m[1]);
      history.replaceState(null, '', window.location.pathname + window.location.search);
      await importRawText(token);
    } catch (err) {
      showToast(`链接自动导入失败：${err.message || err}`, 'error');
    }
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
    showToast(`已导出 UID ${uid} 的完整 JSON 备份（${totalCount} 抽）。`, 'success');
  }

  function updateRarityTabUI() {
    el.rarityFilterTabs.querySelectorAll('.pill-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.rarity === state.filterRarity);
    });
  }

  function openPasteModal() {
    el.pasteTextarea.value = '';
    el.pasteModal.classList.remove('hidden');
    setTimeout(() => el.pasteTextarea.focus(), 30);
  }

  function closePasteModal() {
    el.pasteModal.classList.add('hidden');
  }

  // ---------- 事件绑定 ----------

  function bindEvents() {
    el.btnTheme.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'noir' ? 'dossier' : 'noir');
    });

    el.navLinks.addEventListener('click', (e) => {
      const link = e.target.closest('.nav-item');
      if (!link) return;
      el.navLinks.querySelectorAll('.nav-item').forEach((a) => a.classList.toggle('active', a === link));
    });

    // 点击 5★ 肖像展廊卡片，直接定位到明细并筛选该角色
    el.fiveStarGallery.addEventListener('click', (e) => {
      const card = e.target.closest('[data-roster-name]');
      if (!card) return;
      const name = card.dataset.rosterName;
      state.filterPool = 'all';
      state.filterRarity = '5';
      state.searchQuery = name;
      state.currentPage = 1;
      el.searchInput.value = name;
      updateRarityTabUI();
      el.poolFilterTabs.querySelectorAll('.pill-tab').forEach((b) =>
        b.classList.toggle('active', b.dataset.pool === 'all')
      );
      renderTable();
      document.getElementById('sec-records')?.scrollIntoView({ behavior: 'smooth' });
    });

    el.fileInput.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) importFromFile(file);
      e.target.value = '';
    });

    el.accountSelect.addEventListener('change', (e) => {
      state.store.activeUid = e.target.value;
      saveStore();
      state.filterPool = 'all';
      state.currentPage = 1;
      renderAll();
    });

    el.btnCopySummary.addEventListener('click', copyTextSummary);
    el.btnExport.addEventListener('click', exportCurrentAccount);

    el.btnClear.addEventListener('click', () => {
      const uid = state.store.activeUid;
      if (!uid) return;
      if (!window.confirm(`确定清除浏览器本地保存的 UID ${uid} 卷宗数据吗？（不会影响已导出的 JSON 文件）`)) {
        return;
      }
      delete state.store.accounts[uid];
      const rest = Object.keys(state.store.accounts);
      state.store.activeUid = rest[0] || '';
      saveStore();
      renderAll();
      showToast(`已清除 UID ${uid} 的本地数据。`, 'success');
    });

    el.btnPasteModal.addEventListener('click', openPasteModal);
    el.btnEmptyPaste.addEventListener('click', openPasteModal);
    if (el.btnCopyCmd) {
      el.btnCopyCmd.addEventListener('click', async () => {
        const cmd = el.psCmdCode?.textContent || '';
        if (!cmd) return;
        try {
          await navigator.clipboard.writeText(cmd);
          showToast('已复制 PowerShell 采集命令，打开 PowerShell 粘贴运行即可。', 'success');
        } catch {
          showToast('剪贴板写入受限，请手动选中命令复制。', 'error');
        }
      });
    }
    el.btnCloseModal.addEventListener('click', closePasteModal);
    el.btnCancelModal.addEventListener('click', closePasteModal);
    el.pasteModalBackdrop.addEventListener('click', closePasteModal);

    el.btnConfirmPaste.addEventListener('click', async () => {
      try {
        await importRawText(el.pasteTextarea.value);
        closePasteModal();
      } catch (err) {
        showToast(`解析失败：${err.message || err}`, 'error');
      }
    });

    document.addEventListener('paste', async (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const text = e.clipboardData?.getData('text');
      if (!text) return;
      const trimmed = text.trim();
      if (trimmed.startsWith('{') || /^(?:SP1|SPT1):/.test(trimmed)) {
        e.preventDefault();
        try {
          await importRawText(trimmed);
        } catch (err) {
          showToast(`剪贴板导入失败：${err.message || err}`, 'error');
        }
      }
    });

    let dragDepth = 0;
    window.addEventListener('dragenter', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) {
        dragDepth += 1;
        el.dropOverlay.classList.remove('hidden');
      }
    });
    window.addEventListener('dragover', (e) => {
      if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
    });
    window.addEventListener('dragleave', () => {
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) el.dropOverlay.classList.add('hidden');
    });
    window.addEventListener('drop', (e) => {
      e.preventDefault();
      dragDepth = 0;
      el.dropOverlay.classList.add('hidden');
      const file = e.dataTransfer?.files?.[0];
      if (file) importFromFile(file);
    });

    el.poolFilterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pool]');
      if (!btn) return;
      state.filterPool = btn.dataset.pool;
      state.currentPage = 1;
      el.poolFilterTabs.querySelectorAll('.pill-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderTable();
    });

    el.rarityFilterTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-rarity]');
      if (!btn) return;
      state.filterRarity = btn.dataset.rarity;
      state.currentPage = 1;
      updateRarityTabUI();
      renderTable();
    });

    el.btnSortOrder.addEventListener('click', () => {
      state.sortDesc = !state.sortDesc;
      state.currentPage = 1;
      renderTable();
    });

    el.searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      state.currentPage = 1;
      renderTable();
    });

    el.pagination.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-page]');
      if (!btn || btn.disabled) return;
      state.currentPage = Number(btn.dataset.page) || 1;
      renderTable();
    });
  }

  // ---------- 初始化 ----------
  initTheme();
  initPowerShellCommandBox();
  loadStore();
  bindEvents();
  renderAll();
  checkUrlHashImport();
})();
