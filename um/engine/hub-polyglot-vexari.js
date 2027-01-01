/* Universal Metaphor — Universal Polyglot & Multi-Script Selector + Vexari (42-Twist Cube Symbol Generator)
 * Self-contained module for /um/index.html and /um/offices/menu/index.html
 * Supports: fr, en, zh, he (RTL), yi (RTL), ar (RTL), ru, vx (Vexari 42-Twist Alien Script)
 * Non-destructive DOM updates: preserves all attached event listeners on Hub and Offices Menu.
 */
(function () {
  'use strict';
  if (window.__umPolyglot && window.__umPolyglot.version === '1.0') return;

  /* v22.19 : a floor change drops every listener that has no signal of its own; the language selector lost its start-up (Nasdaq-100) and its change. */
  var KEEP = { signal: new AbortController().signal };
  var STORAGE_KEY = 'um_lang';
  var SUPPORTED = [
    { code: 'fr', label: 'Français',   short: 'FR', dir: 'ltr', bcp47: 'fr' },
    { code: 'en', label: 'English',    short: 'EN', dir: 'ltr', bcp47: 'en' },
    { code: 'zh', label: '中文',       short: '中文', dir: 'ltr', bcp47: 'zh-Hans' },
    { code: 'he', label: 'עברית',      short: 'עב', dir: 'rtl', bcp47: 'he' },
    { code: 'yi', label: 'ייִדיש',     short: 'ייִ', dir: 'rtl', bcp47: 'yi' },
    { code: 'ar', label: 'العربية',    short: 'عر', dir: 'rtl', bcp47: 'ar' },
    { code: 'ru', label: 'Русский',    short: 'RU', dir: 'ltr', bcp47: 'ru' },
    { code: 'vx', label: 'Vexari · 42', short: 'VX', dir: 'ltr', bcp47: 'art-x-vexari' }
  ];
  var LANG_MAP = {};
  SUPPORTED.forEach(function (l) { LANG_MAP[l.code] = l; });

  var IS_MENU = !!(document.querySelector('.topbar') && document.getElementById('haikuCard'));
  var IS_HUB  = !!(document.getElementById('um-universes') && document.getElementById('fiche'));

  /* =========================================================================
   * 1. 42-TWIST CUBE SYMBOL GENERATOR (VEXARI FIRST-CLASS ALIEN SCRIPT)
   * Every symbol is generated from a twist of the two base "4" and "2" shapes
   * placed across the faces of the 3x3x3 cube along different axes and
   * crossed/superimposed.
   * ========================================================================= */
  function hashSeed(str) {
    var h = 2166136261 >>> 0;
    var s = String(str || '42');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  /* 3x3x3 cube face affine projection transforms (Top / Left / Right isometric planes + orthographic twists) */
  var CUBE_FACES = [
    'matrix(0.866, 0.35, -0.866, 0.35, 18, 5)',   /* Top face of 3x3x3 cube */
    'matrix(0.866, 0.35, 0, 0.88, 3, 4)',         /* Left face of 3x3x3 cube */
    'matrix(0.866, -0.35, 0, 0.88, 3, 14)',       /* Right face of 3x3x3 cube */
    'matrix(0.92, 0.22, -0.22, 0.92, 5, 1)',      /* Diagonal axial slice A */
    'matrix(0.92, -0.22, 0.22, 0.92, -2, 6)',     /* Diagonal axial slice B */
    'matrix(1, 0, 0, 1, 0, 0)'                    /* Frontal orthographic face */
  ];

  /* Base "4" and "2" geometric stroke paths in 36x36 cube space */
  var PATH_FOUR = 'M 21 5 L 8 22 L 28 22 M 21 5 L 21 31';
  var PATH_TWO  = 'M 9 11 C 9 5, 27 5, 27 12 C 27 19, 10 22, 9 30 L 28 30';

  function render42TwistGlyph(seed, size) {
    var sz = Number(size) || 20;
    var h = hashSeed(seed);
    var rot4 = ((h & 7) * 45) % 360;
    var rot2 = (((h >>> 3) & 7) * 45 + 30) % 360;
    var flip4 = ((h >>> 6) & 1) ? -1 : 1;
    var flip2 = ((h >>> 7) & 1) ? -1 : 1;
    var face4 = CUBE_FACES[(h >>> 8) % CUBE_FACES.length];
    var face2 = CUBE_FACES[((h >>> 11) + 2) % CUBE_FACES.length];
    var dx4 = (((h >>> 14) % 3) - 1) * 2.2;
    var dy4 = (((h >>> 16) % 3) - 1) * 2.2;
    var dx2 = (((h >>> 18) % 3) - 1) * 2.2;
    var dy2 = (((h >>> 20) % 3) - 1) * 2.2;
    var nodeX = 10 + ((h >>> 22) % 3) * 8;
    var nodeY = 10 + ((h >>> 24) % 3) * 8;
    var hasRing = ((h >>> 26) & 1) === 1;

    /* 3x3x3 cube subtle isometric lattice + crossed twisted "4" and "2" strokes */
    return (
      '<svg class="um-vx-glyph" viewBox="0 0 36 36" width="' + sz + '" height="' + sz + '" aria-hidden="true" focusable="false">' +
        /* 3x3x3 Cube outer hexagon & inner tri-axis lattice */
        '<g class="vx-cube" fill="none" stroke="currentColor" stroke-width="0.65" opacity="0.24">' +
          '<polygon points="18,2 32,10 32,26 18,34 4,26 4,10"/>' +
          '<line x1="18" y1="2" x2="18" y2="34"/>' +
          '<line x1="4" y1="10" x2="32" y2="26"/>' +
          '<line x1="32" y1="10" x2="4" y2="26"/>' +
          '<circle cx="18" cy="18" r="1.1" fill="currentColor"/>' +
        '</g>' +
        /* Twisted Base Shape "4" projected onto cube face A */
        '<g transform="translate(' + dx4.toFixed(1) + ',' + dy4.toFixed(1) + ') ' + face4 + '">' +
          '<g transform="translate(18,18) rotate(' + rot4 + ') scale(' + (flip4 * 0.72).toFixed(2) + ',0.72) translate(-18,-18)">' +
            '<path d="' + PATH_FOUR + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</g>' +
        '</g>' +
        /* Twisted Base Shape "2" projected onto cube face B & superimposed */
        '<g transform="translate(' + dx2.toFixed(1) + ',' + dy2.toFixed(1) + ') ' + face2 + '">' +
          '<g transform="translate(18,18) rotate(' + rot2 + ') scale(' + (flip2 * 0.72).toFixed(2) + ',0.72) translate(-18,-18)">' +
            '<path d="' + PATH_TWO + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.92"/>' +
          '</g>' +
        '</g>' +
        /* Crossing resonance anchor on the 3x3 lattice */
        '<circle cx="' + nodeX + '" cy="' + nodeY + '" r="1.7" fill="currentColor" opacity="0.88"/>' +
        (hasRing ? '<circle cx="' + (36 - nodeX) + '" cy="' + (36 - nodeY) + '" r="2.2" fill="none" stroke="currentColor" stroke-width="1.1" opacity="0.65"/>' : '') +
      '</svg>'
    );
  }

  function escAttr(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* Render a Vexari phrase (space-separated Vexari lexemes) into crisp 42-Twist SVG glyphs */
  function renderVexariPhrase(vxText, size, gloss) {
    var tokens = String(vxText || '').trim().split(/\s+/).filter(Boolean);
    var sz = Number(size) || 18;
    var glyphs = tokens.slice(0, 8).map(function (tok) {
      return render42TwistGlyph('vx:' + tok, sz);
    }).join('');
    var tip = 'Vexari [' + vxText + ']' + (gloss ? ' — ' + gloss : '');
    return '<span class="um-vx-phrase" title="' + escAttr(tip) + '" aria-label="' + escAttr(tip) + '">' + glyphs + '</span>';
  }

  /* =========================================================================
   * 2. TRANSLATION DICTIONARIES (8 LANGUAGES / SCRIPTS)
   * ========================================================================= */
  var DICT = {
    /* --- HUB (/um/index.html) --- */
    'u_finance':    { fr: 'Finance', en: 'Finance', zh: '金融', he: 'פיננסים', yi: 'פֿינאַנץ', ar: 'المالية', ru: 'Финансы', vx: 'Kael-Var' },
    'u_art':        { fr: 'Art', en: 'Art', zh: '艺术', he: 'אמנות', yi: 'קונסט', ar: 'الفن', ru: 'Искусство', vx: 'Sora-Lir' },
    'u_sante':      { fr: 'Santé', en: 'Health', zh: '健康', he: 'בריאות', yi: 'געזונט', ar: 'الصحة', ru: 'Здоровье', vx: 'Vela-Kor' },
    'u_sport':      { fr: 'Sport', en: 'Sports', zh: '体育', he: 'ספורט', yi: 'ספּאָרט', ar: 'الرياضة', ru: 'Спорт', vx: 'Trok-Zen' },
    'u_travel':     { fr: 'Voyage', en: 'Travel', zh: '旅行', he: 'מסעות', yi: 'רײַזע', ar: 'السفر', ru: 'Путешествия', vx: 'Orix-Nav' },
    'u_noosphere':  { fr: 'Noosphère', en: 'Noosphere', zh: '智慧圈', he: 'נואוספרה', yi: 'נאָאָספֿער', ar: 'نوسفير', ru: 'Ноосфера', vx: 'Noo-Sfer' },
    'u_create':     { fr: 'Créer', en: 'Create', zh: '创建', he: 'יצירה', yi: 'שאַפֿן', ar: 'إنشاء', ru: 'Создать', vx: 'Nex-42' },
    'u_hide_bar':   { fr: '▲ Masquer la barre', en: '▲ Hide bar', zh: '▲ 隐藏顶栏', he: '▲ הסתר סרגל', yi: '▲ באַהאַלטן פּאַס', ar: '▲ إخفاء الشريط', ru: '▲ Скрыть панель', vx: 'Vex-Clo' },
    'brand_h1':     { fr: 'Manifestation', en: 'Manifestation', zh: '显化引擎', he: 'התגלמות', yi: 'מאַניפֿעסטאַציע', ar: 'التجلّي', ru: 'Манифестация', vx: 'Zel-Manifest' },
    'hub_home':     { fr: 'HUB', en: 'HUB', zh: '中枢', he: 'מרכז', yi: 'צענטער', ar: 'المحور', ru: 'ХАБ', vx: 'Qor-Hub' },
    'lbl_c4':       { fr: 'Classe 4 ', en: 'Class 4 ', zh: '四类 ', he: 'מחלקה 4 ', yi: 'קלאַס 4 ', ar: 'الفئة 4 ', ru: 'Класс 4 ', vx: 'K4-Axis' },
    'btn_ghost':    { fr: 'Fantôme', en: 'Ghost', zh: '幽灵轨迹', he: 'רוח רפאים', yi: 'גײַסט', ar: 'الشبح', ru: 'Призрак', vx: 'Phas-Ech' },
    'lbl_vol':      { fr: 'Volume', en: 'Volume', zh: '体积', he: 'נפח', yi: 'באַנד', ar: 'الحجم', ru: 'Объём', vx: 'Vol-42' },
    'vt_c1':        { fr: 'Classe 1', en: 'Class 1', zh: '一类', he: 'מחלקה 1', yi: 'קלאַס 1', ar: 'الفئة 1', ru: 'Класс 1', vx: 'K1' },
    'vt_c2':        { fr: 'Classe 2', en: 'Class 2', zh: '二类', he: 'מחלקה 2', yi: 'קלאַס 2', ar: 'الفئة 2', ru: 'Класс 2', vx: 'K2' },
    'vp_size':      { fr: 'Taille', en: 'Size', zh: '大小', he: 'גודל', yi: 'גרייס', ar: 'الحجم', ru: 'Размер', vx: 'Siz-K' },
    'vp_lum':       { fr: 'Luminosité', en: 'Brightness', zh: '亮度', he: 'בהירות', yi: 'ליכטיקייט', ar: 'السطوع', ru: 'Яркость', vx: 'Lum-K' },
    'vt_sel':       { fr: 'Sélection', en: 'Selection', zh: '已选', he: 'בחירה', yi: 'אויסקלײַב', ar: 'التحديد', ru: 'Выбор', vx: 'Sel-K' },
    'vt_all':       { fr: 'Tout', en: 'All', zh: '全部', he: 'הכל', yi: 'אַלץ', ar: 'الكل', ru: 'Все', vx: 'Om-42' },
    'lbl_tools':    { fr: 'Outils', en: 'Tools', zh: '工具', he: 'כלים', yi: 'געצײַג', ar: 'الأدوات', ru: 'Инструменты', vx: 'Tol-42' },
    'pane_modele':  { fr: 'Modèle', en: 'Model', zh: '模型', he: 'מודל', yi: 'מאָדעל', ar: 'النموذج', ru: 'Модель', vx: 'Mod-X' },
    'pane_lecture': { fr: 'Lecture', en: 'Reading', zh: '阅读', he: 'קריאה', yi: 'לייענען', ar: 'القراءة', ru: 'Чтение', vx: 'Lex-R' },
    'pane_portes':  { fr: 'Portes · légende', en: 'Doors · legend', zh: '入口·图例', he: 'דלתות · מקרא', yi: 'טירן · לעגענדע', ar: 'الأبواب · الدليل', ru: 'Двери · легенда', vx: 'Por-Leg' },
    'btn_tgL':      { fr: '◧ Attributs', en: '◧ Attributes', zh: '◧ 属性', he: '◧ תכונות', yi: '◧ אייגנשאַפֿטן', ar: '◧ الخصائص', ru: '◧ Атрибуты', vx: 'Atr-L' },
    'btn_tgR':      { fr: 'Fiche ◨', en: 'Dossier ◨', zh: '档案 ◨', he: 'תיק ◨', yi: 'דאָסיע ◨', ar: 'الملف ◨', ru: 'Карточка ◨', vx: 'Dos-R' },
    'gep_res':      { fr: 'Résidu GEP 99 % · visible', en: 'GEP Residue 99% · visible', zh: 'GEP 残差 99% · 可见', he: 'שארית GEP 99% · גלוי', yi: 'GEP רעשט 99% · זעעוודיק', ar: 'بقايا GEP 99٪ · مرئي', ru: 'Остаток GEP 99% · виден', vx: 'Gep-99 Vis' },
    'h2_attr':      { fr: 'Attributs ', en: 'Attributes ', zh: '属性 ', he: 'תכונות ', yi: 'אייגנשאַפֿטן ', ar: 'الخصائص ', ru: 'Атрибуты ', vx: 'Atr-Cube' },
    'h2_gauss':     { fr: 'Fenêtre gaussienne ', en: 'Gaussian Window ', zh: '高斯窗口 ', he: 'חלון גאוסי ', yi: 'גאַוסישער פֿענצטער ', ar: 'نافذة غاوس ', ru: 'Гауссово окно ', vx: 'Gau-Win' },
    'h2_legend':    { fr: 'Légende', en: 'Legend', zh: '图例', he: 'מקרא', yi: 'לעגענדע', ar: 'الدليل', ru: 'Легенда', vx: 'Leg-42' },
    'h2_layers':    { fr: 'Couches', en: 'Layers', zh: '图层', he: 'שכבות', yi: 'שיכטן', ar: 'الطبقات', ru: 'Слои', vx: 'Str-3x3' },
    'h2_source':    { fr: 'Source', en: 'Source', zh: '数据来源', he: 'מקור', yi: 'מקור', ar: 'المصدر', ru: 'Источник', vx: 'Src-Ori' },
    'btn_close':    { fr: 'Fermer', en: 'Close', zh: '关闭', he: 'סגור', yi: 'פֿאַרמאַכן', ar: 'إغلاق', ru: 'Закрыть', vx: 'Clo-X' },
    'btn_save':     { fr: 'Enregistrer', en: 'Save', zh: '保存', he: 'שמור', yi: 'שפּײַכלערן', ar: 'حفظ', ru: 'Сохранить', vx: 'Sav-42' },
    'btn_test':     { fr: 'Tester', en: 'Test', zh: '测试', he: 'בדיקה', yi: 'טעסטן', ar: 'اختبار', ru: 'Тест', vx: 'Tst-42' },
    'btn_exit':     { fr: 'Sortir (Échap)', en: 'Exit (Esc)', zh: '退出 (Esc)', he: 'יציאה (Esc)', yi: 'אַרויסגיין (Esc)', ar: 'خروج (Esc)', ru: 'Выход (Esc)', vx: 'Ext-0' },
    'dyn_diag':     { fr: 'Diagnostic', en: 'Diagnostic', zh: '诊断', he: 'אבחון', yi: 'דיאַגנאָז', ar: 'التشخيص', ru: 'Диагностика', vx: 'Dia-42' },
    'dyn_ctx':      { fr: 'Contexte', en: 'Context', zh: '语境', he: 'הקשר', yi: 'קאָנטעקסט', ar: 'السياق', ru: 'Контекст', vx: 'Ctx-42' },
    'dyn_card':     { fr: 'Cardinaux', en: 'Cardinals', zh: '基数', he: 'קרדינלים', yi: 'קאַרדינאַלן', ar: 'المحاور', ru: 'Кардиналы', vx: 'Crd-42' },

    /* --- OFFICES MENU (/um/offices/menu/index.html) --- */
    'm_nav_offices': { fr: '← Les Bureaux', en: '← The Offices', zh: '← 诸署 (The Offices)', he: '← הלשכות', yi: '← די ביוראָען', ar: '← المكاتب', ru: '← Офисы', vx: 'Off-144' },
    'm_nav_hub':     { fr: '← Hub', en: '← Hub', zh: '← 中枢 Hub', he: '← מרכז Hub', yi: '← צענטער Hub', ar: '← المحور Hub', ru: '← Хаб', vx: 'Qor-Hub' },
    'm_nav_144':     { fr: 'Modèle 144 Bureaux (v1.1) ↓', en: '144-Office Model (v1.1) ↓', zh: '144署运行模型 (v1.1) ↓', he: 'מודל 144 הלשכות (v1.1) ↓', yi: '144-ביוראָ מאָדעל (v1.1) ↓', ar: 'نموذج 144 مكتباً (v1.1) ↓', ru: 'Модель 144 Офисов (v1.1) ↓', vx: 'Mod-144 Alch' },
    'm_brand_title': { fr: 'MINISTÈRE DES AGENTS · LES BUREAUX', en: 'MINISTRY OF AGENTS · THE OFFICES', zh: '代理部 · 诸署 (THE OFFICES)', he: 'משרד הסוכנים · הלשכות', yi: 'מיניסטעריום פֿון אַגענטן · די ביוראָען', ar: 'وزارة الوكلاء · المكاتب', ru: 'МИНИСТЕРСТВО АГЕНТОВ · ОФИСЫ', vx: 'Min-Ag Off-144' },
    'm_brand_sub':   { fr: 'Menu 4 Branches d’Agents Libres & Banc d’Essai Protocole', en: '4-Branch Free-Agent Role Menu & Live Protocol Bench-Test Workbench', zh: '四分支开源代理角色菜单与实时协议基准测试台', he: 'תפריט תפקידים ל-4 ענפי סוכנים חופשיים ומעבדת בדיקות פרוטוקול', yi: '4-צווײַגן פֿרײַע-אַגענטן ראָלע-מעניו און לעבעדיקע פּראָטאָקאָל-פּרובירבאַנק', ar: 'قائمة أدوار الوكلاء الأحرار (4 فروع) ومنصة اختبار البروتوكول المباشر', ru: 'Меню ролей 4 ветвей свободных агентов и стенд тестирования протокола', vx: 'Br4-Menu Bench-42' },
    'm_hero_h1':     { fr: 'Menu 4 Branches d’Agents Libres & Banc d’Essai Protocole', en: '4-Branch Free-Agent Role Menu & Protocol Bench-Test', zh: '四分支开源代理角色菜单与协议基准测试', he: 'תפריט סוכנים חופשיים ב-4 ענפים ובדיקת פרוטוקול', yi: '4-צווײַגן פֿרײַע-אַגענטן מעניו און פּראָטאָקאָל-טעסט', ar: 'قائمة الوكلاء الأحرار في 4 فروع واختبار البروتوكول', ru: 'Меню свободных агентов (4 ветви) и протокольный стенд', vx: 'Quat-42 Bench' },
    'm_gov_1':       { fr: 'Deux Agents Gouvernants', en: 'Two Governing Agents', zh: '双治理代理', he: 'שני סוכנים מושלים', yi: 'צוויי פֿירנדיקע אַגענטן', ar: 'وكيلان حاكمان', ru: 'Два управляющих агента', vx: 'Dyad-Gov' },
    'm_gov_2':       { fr: 'Hôte Non-Intrusive', en: 'Non-Intrusive Host', zh: '非侵入式主持人', he: 'מארחת לא-חודרנית', yi: 'נישט-אײַנדרינגלעכע גאַסטגעבערין', ar: 'مضيفة غير متطفلة', ru: 'Ненавязчивая ведущая', vx: 'Host-Bri' },
    'm_gov_3':       { fr: 'Porte d’Activation', en: 'Activation Gate', zh: '激活门控', he: 'שער הפעלה', yi: 'אַקטיווירונג-טויער', ar: 'بوابة التفعيل', ru: 'Шлюз активации', vx: 'Gate-G2' },
    'm_gov_4':       { fr: 'Catalogue Vérifié', en: 'Verified Catalog', zh: '已验证目录', he: 'קטלוג מאומת', yi: 'באַשטעטיקטער קאַטאַלאָג', ar: 'الفهرس الموثّق', ru: 'Проверенный каталог', vx: 'Cat-70' },
    'm_sec_1':       { fr: '1. Banc d’Essai Protocole — Dossier Financier Réel (NVIDIA · NVDA)', en: '1. Live Protocol Bench-Test — Real Finance Dossier (NVIDIA · NASDAQ: NVDA)', zh: '1. 实时协议基准测试 — 真实金融档案 (NVIDIA · NVDA)', he: '1. בדיקת פרוטוקול חיה — תיק פיננסי אמיתי (NVIDIA · NVDA)', yi: '1. לעבעדיקער פּראָטאָקאָל-טעסט — עכטער פֿינאַנץ-דאָסיע (NVIDIA)', ar: '1. اختبار البروتوكول المباشر — ملف مالي حقيقي (NVIDIA · NVDA)', ru: '1. Протокольный стенд — Реальное финансовое досье (NVIDIA · NVDA)', vx: 'B1-Fin Nvda-42' },
    'm_sec_2':       { fr: '2. Quatuor de Départ (4 Agents Libres pour Garnir le Champ)', en: '2. Starter Quartet (Minimum 4 Free Agents to Furnish the Field)', zh: '2. 启始四重奏（4名核心开源代理）', he: '2. רביעיית הפתיחה (4 סוכנים חופשיים להצבת השדה)', yi: '2. אָנהייב-קוואַרטעט (4 פֿרײַע אַגענטן)', ar: '2. الرباعي التأسيسي (4 وكلاء أحرار لتهيئة الميدان)', ru: '2. Стартовый квартет (4 свободных агента)', vx: 'Q4-Start Field' },
    'm_sec_3':       { fr: '3. Matrice Interactive de Transposition 4×4 (16/16 Ponts)', en: '3. Interactive 4×4 Cross-Modal Transposition Matrix (16/16 Bridges)', zh: '3. 交互式 4×4 跨模态转置矩阵 (16/16 桥梁)', he: '3. מטריצת המרה רב-מודאלית 4×4 אינטראקטיבית (16/16 גשרים)', yi: '3. אינטעראַקטיווע 4×4 קראָס-מאָדאַלע מאַטריץ (16/16 בריקן)', ar: '3. مصفوفة التحويل التفاعلية 4×4 عبر الوسائط (16/16 جسراً)', ru: '3. Интерактивная кросс-модальная матрица 4×4 (16/16 мостов)', vx: 'Mat-4x4 Br16' },
    'm_sec_4':       { fr: '4. Menu Complet des 70 Agents Libres & Attribution (#1–144)', en: '4. Full 70-Agent Free-Agent Menu & Tryable Office Assignment (#1–144)', zh: '4. 70名开源代理完整菜单与144署角色分配', he: '4. תפריט מלא של 70 סוכנים חופשיים ושיבוץ לשכות (#1–144)', yi: '4. פֿולער 70-אַגענטן מעניו און ביוראָ-צוטיילונג (#1–144)', ar: '4. قائمة الـ70 وكيلاً كاملاً وتعيين المكاتب (#1–144)', ru: '4. Полное меню 70 агентов и назначение офисов (#1–144)', vx: 'Cat-70 Off-144' },
    'm_sec_5':       { fr: '5. Plans de Chaînes Cross-Modales (« Quelque chose de spécial au milieu »)', en: '5. Cross-Modal Chain Blueprints (“Something Very Special in the Middle”)', zh: '5. 跨模态链式蓝图（“中间的特别之处”）', he: '5. תכניות שרשראות רב-מודאליות ("משהו מיוחד מאוד באמצע")', yi: '5. קראָס-מאָדאַלע קייטן-פּלענער ("עפּעס זייער באַזונדערס אין מיטן")', ar: '5. مخططات السلاسل عبر الوسائط ("شيء مميز جداً في المنتصف")', ru: '5. Чертежи кросс-модальных цепочек («Нечто особенное в центре»)', vx: 'Chn-Mid Spec-42' },
    'm_sec_6':       { fr: '6. Modèle Opérationnel des 144 Bureaux (v1.1) — Éléments, Domaines & Alchimie', en: '6. 144-Office Operational Model (v1.1) — Archetypal Element ↔ Domain & Alchemical Operations', zh: '6. 144署运行模型 (v1.1) — 原型元素 ↔ 信息域与炼金操作', he: '6. מודל תפעולי ל-144 הלשכות (v1.1) — יסודות, תחומים ופעולות אלכימיות', yi: '6. 144-ביוראָ אָפּעראַציאָנעלער מאָדעל (v1.1) — עלעמענטן און אַלכעמיע', ar: '6. النموذج التشغيلي لـ144 مكتباً (v1.1) — العناصر والمجالات والعمليات الخيميائية', ru: '6. Операционная модель 144 Офисов (v1.1) — Стихии, домены и алхимия', vx: 'Op144 Alch-42' },
    'm_alch_h3':     { fr: '⚗ Décomposition Alchimique — Principes & Opérations (v1.1)', en: '⚗ Alchemical Breakdown — Principles & Operations (v1.1)', zh: '⚗ 炼金分解 — 原理与十二黄道操作 (v1.1)', he: '⚗ פירוק אלכימי — עקרונות ופעולות (v1.1)', yi: '⚗ אַלכעמישע צעטיילונג — פּרינציפּן און אָפּעראַציעס (v1.1)', ar: '⚗ التفكيك الخيميائي — المبادئ والعمليات (v1.1)', ru: '⚗ Алхимическая декомпозиция — Принципы и операции (v1.1)', vx: 'Alch-Tria Ops-12' },
    'm_dl_xlsx':     { fr: '⬇ Télécharger le registre .xlsx', en: '⬇ Download .xlsx Ledger', zh: '⬇ 下载 .xlsx 账簿', he: '⬇ הורד יומן .xlsx', yi: '⬇ אַראָפּלאָדן .xlsx', ar: '⬇ تنزيل دفتر .xlsx', ru: '⬇ Скачать .xlsx', vx: 'Xls-42' },
    'm_dl_mp3':      { fr: '⬇ Télécharger l’audio .mp3', en: '⬇ Download .mp3 Briefing', zh: '⬇ 下载 .mp3 简报', he: '⬇ הורד תדריך .mp3', yi: '⬇ אַראָפּלאָדן .mp3', ar: '⬇ تنزيل الموجز .mp3', ru: '⬇ Скачать .mp3', vx: 'Aud-42' },
    'm_exp_json':    { fr: '⬇ Exporter les attributions JSON', en: '⬇ Export Assignments JSON', zh: '⬇ 导出分配 JSON', he: '⬇ ייצוא שיבוצים JSON', yi: '⬇ עקספּאָרטירן JSON', ar: '⬇ تصدير التعيينات JSON', ru: '⬇ Экспорт JSON', vx: 'Exp-Json' },
    'm_rst_json':    { fr: 'Réinitialiser les attributions', en: 'Reset Local Assignments', zh: '重置本地分配', he: 'איפוס שיבוצים מקומיים', yi: 'צוריקשטעלן צוטיילונגען', ar: 'إعادة ضبط التعيينات', ru: 'Сбросить назначения', vx: 'Rst-0' },

    /* --- STANDALONE HAÏKU CARD --- */
    'haiku_title':   { fr: 'Haïku', en: 'Haïku', zh: '俳句 · Haïku', he: 'הייקו', yi: 'הײַקו', ar: 'هايكو', ru: 'Хайку', vx: 'Hai-Ku 42' },
    'haiku_kicker':  { fr: 'NVIDIA FY2026 · Joyau de clôture · 5 · 7 · 5', en: 'NVIDIA FY2026 · Closing Jewel · 5 · 7 · 5', zh: 'NVIDIA FY2026 · 结语俳句 · 5 · 7 · 5', he: 'NVIDIA FY2026 · אבן חן סוגרת · 5 · 7 · 5', yi: 'NVIDIA FY2026 · שלוס-בריליאַנט · 5 · 7 · 5', ar: 'NVIDIA FY2026 · جوهرة الختام · 5 · 7 · 5', ru: 'NVIDIA FY2026 · Финальный штрих · 5 · 7 · 5', vx: 'Nvda-26 Gem-575' },
    'haiku_note':    { fr: 'Piste Haïku autonome · lecture indépendante du briefing exécutif', en: 'Standalone Haïku track · plays independently of the executive briefing', zh: '独立俳句音轨 · 与高管简报完全独立播放', he: 'רצועת הייקו עצמאית · מתנגנת בנפרד מהתדריך הניהולי', yi: 'זעלבסטשטענדיקע הײַקו-שפּור · שפּילט באַזונדער פֿונעם בריפֿינג', ar: 'مسار هايكو مستقل · يعمل بمعزل عن الموجز التنفيذي', ru: 'Отдельный трек хайку · воспроизводится независимо от брифинга', vx: 'Solo-Aud Hai-42' },
    'haiku_play':    { fr: '▶ Lire', en: '▶ Play', zh: '▶ 播放', he: '▶ נגן', yi: '▶ שפּילן', ar: '▶ تشغيل', ru: '▶ Играть', vx: 'Ply-42' },
    'haiku_pause':   { fr: '⏸ Pause', en: '⏸ Pause', zh: '⏸ 暂停', he: '⏸ השהה', yi: '⏸ פּויזע', ar: '⏸ إيقاف مؤقت', ru: '⏸ Пауза', vx: 'Pau-42' }
  };

  /* Poetic Haïku lines across all 8 languages / scripts */
  var HAIKU_LINES = {
    fr: ['Le silicium monte,', 'Deux cent quinze milliards brillent,', 'Les données éclairent.'],
    en: ['Silicon climbs high,', 'Two hundred fifteen billion,', 'Data lights the world.'],
    zh: ['硅晶凌云起，', '两千一百五十亿，', '数据照尘寰。'],
    he: ['סיליקון ממריא,', 'מאתיים וחמישה עשר מיליארד,', 'מידע מאיר עולם.'],
    yi: ['סיליקאָן שטײַגט הויך,', 'צוויי הונדערט פֿופֿצן מיליאַרד,', 'דאַטן לײַכטן וועלט.'],
    ar: ['السيليكون يعلو،', 'مئتان وخمسة عشر ملياراً،', 'البيانات تضيء الكون.'],
    ru: ['Кремний ввысь летит,', 'Двести пятнадцать миллиардов,', 'Свет данных горит.'],
    vx: ['Sil-Kor Vex-Ar', 'Kael-215 Orix-Zel', 'Dat-Lum Qor-42']
  };

  /* =========================================================================
   * 3. STYLES (SELECTOR WIDGET + VEXARI 42-TWIST + RTL ADAPTATION)
   * ========================================================================= */
  function injectStyles() {
    if (document.getElementById('um-polyglot-css')) return;
    var style = document.createElement('style');
    style.id = 'um-polyglot-css';
    style.textContent = [
      '.um-lang-wrap{display:inline-flex;align-items:center;gap:5px;position:relative;z-index:50;margin:0 4px;}',
      '.um-lang-sel{appearance:auto;background:rgba(20,18,15,0.92);color:#efe5d1;border:1px solid rgba(217,180,104,0.45);border-radius:6px;padding:3px 7px;font-size:12px;font-weight:600;cursor:pointer;line-height:1.3;outline:none;max-width:136px;}',
      '.um-lang-sel:hover,.um-lang-sel:focus{border-color:#f0d394;color:#f0d394;}',
      '.um-vx-badge{display:none;align-items:center;gap:4px;padding:2px 7px;border-radius:999px;background:rgba(217,180,104,0.14);border:1px solid rgba(217,180,104,0.55);color:#f0d394;font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;}',
      'html.um-vexari .um-vx-badge{display:inline-flex;}',
      '.um-vx-phrase{display:inline-flex;align-items:center;gap:2px;vertical-align:middle;line-height:1;}',
      '.um-vx-glyph{display:inline-block;vertical-align:middle;flex-shrink:0;}',
      '.um-vx-legend-pop{position:fixed;bottom:14px;right:14px;z-index:9999;background:rgba(16,14,12,0.96);border:1px solid rgba(217,180,104,0.6);border-radius:10px;padding:10px 12px;color:#efe5d1;font-size:11.5px;max-width:290px;box-shadow:0 8px 28px rgba(0,0,0,0.55);backdrop-filter:blur(8px);display:none;}',
      'html.um-vexari .um-vx-legend-pop.open{display:block;}',
      '.um-vx-legend-pop .vx-lh{display:flex;align-items:center;justify-content:space-between;gap:8px;color:#f0d394;font-weight:700;margin-bottom:6px;}',
      '.um-vx-legend-pop .vx-row{display:flex;align-items:center;gap:8px;margin-top:6px;padding-top:6px;border-top:1px solid rgba(217,180,104,0.2);}',
      '.um-vx-legend-pop .vx-close{background:none;border:none;color:#a69984;cursor:pointer;font-size:14px;padding:0 4px;}',
      /* RTL layout adaptation — preserves 3D WebGL canvas & code readability */
      'html.um-rtl body{direction:rtl;}',
      'html.um-rtl main,html.um-rtl canvas,html.um-rtl pre.code-box{direction:ltr;}',
      'html.um-rtl .gov-pill{border-left:1px solid var(--border,#332c23);border-right:3px solid var(--gold,#d9b468);}',
      'html.um-rtl .topbar>div:last-child{text-align:left !important;}',
      'html.um-rtl #right,html.um-rtl #left,html.um-rtl .wrap,html.um-rtl .haiku-card{text-align:right;}',
      'html.um-rtl .haiku-card .hl{flex-direction:row;}',
      'html.um-rtl .um-vx-legend-pop{right:auto;left:14px;}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  /* =========================================================================
   * 4. NON-DESTRUCTIVE ELEMENT TRANSLATION ENGINE
   * Never replaces elements with event listeners; snapshots originals in WeakMap.
   * ========================================================================= */
  var origTextMap = new WeakMap();
  var origLeadTextNodeMap = new WeakMap();
  var currentLang = 'fr';
  var isApplying = false;

  function setPureElement(el, key, glyphSize) {
    if (!el) return;
    if (!origTextMap.has(el)) {
      origTextMap.set(el, el.textContent);
    }
    var entry = DICT[key];
    if (!entry) return;
    if (currentLang === 'fr' && IS_HUB) {
      el.textContent = origTextMap.get(el);
      return;
    }
    if (currentLang === 'en' && IS_MENU && !entry.forceEn) {
      el.textContent = origTextMap.get(el);
      return;
    }
    if (currentLang === 'vx') {
      el.innerHTML = renderVexariPhrase(entry.vx, glyphSize || 17, entry.en || entry.fr);
    } else {
      el.textContent = entry[currentLang] || entry.en || entry.fr || origTextMap.get(el);
    }
  }

  /* Safely update ONLY the leading text node of an element that has child controls (like <label>Classe 4 <select/></label>) */
  function setLeadingText(el, key, glyphSize) {
    if (!el) return;
    var firstText = null;
    for (var i = 0; i < el.childNodes.length; i++) {
      if (el.childNodes[i].nodeType === 3 && el.childNodes[i].nodeValue.trim().length > 0) {
        firstText = el.childNodes[i];
        break;
      }
    }
    var vxSpan = el.querySelector(':scope > span.um-vx-lead');
    if (!origLeadTextNodeMap.has(el)) {
      origLeadTextNodeMap.set(el, firstText ? firstText.nodeValue : '');
    }
    var entry = DICT[key];
    if (!entry) return;

    if (currentLang === 'vx') {
      if (firstText) firstText.nodeValue = '';
      if (!vxSpan) {
        vxSpan = document.createElement('span');
        vxSpan.className = 'um-vx-lead';
        el.insertBefore(vxSpan, el.firstChild);
      }
      vxSpan.innerHTML = renderVexariPhrase(entry.vx, glyphSize || 16, entry.en || entry.fr) + ' ';
    } else {
      if (vxSpan) vxSpan.remove();
      var txt = (currentLang === 'fr' && IS_HUB) ? origLeadTextNodeMap.get(el) : (entry[currentLang] || origLeadTextNodeMap.get(el));
      if (firstText) {
        firstText.nodeValue = txt;
      } else {
        el.insertBefore(document.createTextNode(txt), el.firstChild);
      }
    }
  }

  function applyHubTranslations() {
    setPureElement(document.querySelector('#um-universes button[data-universe="finance"]'), 'u_finance', 15);
    setPureElement(document.querySelector('#um-universes button[data-universe="art"]'), 'u_art', 15);
    setPureElement(document.querySelector('#um-universes button[data-universe="sante"]'), 'u_sante', 15);
    setPureElement(document.querySelector('#um-universes button[data-universe="sport"]'), 'u_sport', 15);
    setPureElement(document.querySelector('#um-universes button[data-universe="travel"]'), 'u_travel', 15);
    setPureElement(document.querySelector('#um-universes button[data-universe="noosphere"]'), 'u_noosphere', 15);
    setPureElement(document.getElementById('um-menu-back'), 'u_create', 15);
    setPureElement(document.getElementById('um-bar-x'), 'u_hide_bar', 15);

    setPureElement(document.querySelector('.brand h1'), 'brand_h1', 20);
    setPureElement(document.getElementById('hubHome'), 'hub_home', 15);
    var c4Label = document.querySelector('.brand label.take');
    if (c4Label) setLeadingText(c4Label, 'lbl_c4', 15);

    setPureElement(document.getElementById('ghost'), 'btn_ghost', 15);
    setPureElement(document.querySelector('span.vol > b'), 'lbl_vol', 15);
    /* v22.22 (Éric, voix, 31 déc. 2026, 12 h 08): the class targets are the digits 1 2 3 4, the same in every language; Taille · Luminosité are words */
    setPureElement(document.querySelector('#volProp button[data-vp="size"]'), 'vp_size', 14);
    setPureElement(document.querySelector('#volProp button[data-vp="lum"]'), 'vp_lum', 14);
    setPureElement(document.querySelector('#volSel button[data-vt="ghost"]'), 'btn_ghost', 14);
    setPureElement(document.querySelector('#volSel button[data-vt="sel"]'), 'vt_sel', 14);
    setPureElement(document.querySelector('#volSel button[data-vt="all"]'), 'vt_all', 14);

    setPureElement(document.querySelector('#um-tools > b'), 'lbl_tools', 15);
    setPureElement(document.querySelector('#um-tools button[data-pane="modele"]'), 'pane_modele', 14);
    setPureElement(document.querySelector('#um-tools button[data-pane="lecture"]'), 'pane_lecture', 14);
    setPureElement(document.querySelector('#um-tools button[data-pane="portes"]'), 'pane_portes', 14);

    setPureElement(document.getElementById('tgL'), 'btn_tgL', 15);
    setPureElement(document.getElementById('tgR'), 'btn_tgR', 15);
    setPureElement(document.querySelector('.readouts .gep'), 'gep_res', 14);
    setPureElement(document.getElementById('bannerExit'), 'btn_exit', 15);

    var leftH2s = document.querySelectorAll('#left section.panel > h2');
    if (leftH2s[0]) setLeadingText(leftH2s[0], 'h2_attr', 16);
    if (leftH2s[1]) setLeadingText(leftH2s[1], 'h2_gauss', 16);

    var rightPanels = document.querySelectorAll('#right > section.panel > h2');
    rightPanels.forEach(function (h2) {
      var orig = origTextMap.get(h2) || h2.textContent.trim();
      if (/^Légende$/i.test(orig)) setPureElement(h2, 'h2_legend', 16);
      else if (/^Couches$/i.test(orig)) setPureElement(h2, 'h2_layers', 16);
      else if (/^Source$/i.test(orig)) setPureElement(h2, 'h2_source', 16);
    });

    setPureElement(document.getElementById('um-drawer-t'), 'lbl_tools', 16);
    setPureElement(document.getElementById('um-drawer-x'), 'btn_close', 14);
    setPureElement(document.querySelector('#modele h2'), 'pane_modele', 16);
    setPureElement(document.getElementById('model-save'), 'btn_save', 14);
    setPureElement(document.getElementById('model-test'), 'btn_test', 14);

    /* Dynamic headers inside #fiche (Contexte, Diagnostic, Cardinaux) — safe text-only updates */
    applyHubDynamicHeaders();
  }

  /* v22.20 : write a header only when its text really changes (each write wakes the #fiche observer again); in English only a Vexari
     phrase is undone, and the word-for-word layer (applyBarEnglish) does the rest */
  function setTextIfNew(el, t, onlyVx) {
    var vx = !!el.querySelector('.um-vx-phrase');
    if (onlyVx && !vx) return;
    if (vx || el.textContent !== t) el.textContent = t;
  }
  function applyHubDynamicHeaders() {
    var ctxH = document.getElementById('um-v72-ctxh');
    if (ctxH) {
      if (!origLeadTextNodeMap.has(ctxH)) origLeadTextNodeMap.set(ctxH, ctxH.textContent);
      var baseCtx = origLeadTextNodeMap.get(ctxH);
      if (currentLang === 'fr') {
        if (ctxH.querySelector('.um-vx-phrase')) ctxH.textContent = baseCtx;
      } else if (currentLang === 'vx') {
        ctxH.innerHTML = renderVexariPhrase(DICT.dyn_ctx.vx, 15, baseCtx);
      } else if (currentLang === 'en') { /* v22.20 : English goes word for word through applyBarEnglish (#right), on the header's current text */
        if (ctxH.querySelector('.um-vx-phrase')) ctxH.textContent = ctxH.__umT || baseCtx;
      } else {
        var rep = DICT.dyn_ctx[currentLang] || 'Context';
        ctxH.textContent = baseCtx.replace(/^Contexte/, rep);
      }
    }
    var diagEls = document.querySelectorAll('#fiche .diag-h, #fiche h3, #fiche .um-u-h');
    diagEls.forEach(function (el) {
      if (el.id === 'um-v72-ctxh') return;
      var raw = origTextMap.get(el) || el.textContent.trim();
      if (/^Diagnostic/i.test(raw)) {
        if (!origTextMap.has(el)) origTextMap.set(el, raw);
        if (currentLang === 'fr' || currentLang === 'en') setTextIfNew(el, origTextMap.get(el), currentLang === 'en'); /* v22.20 : English word for word in applyBarEnglish */
        else if (currentLang === 'vx') el.innerHTML = renderVexariPhrase(DICT.dyn_diag.vx, 15, raw);
        else setTextIfNew(el, raw.replace(/^Diagnostic/i, DICT.dyn_diag[currentLang] || 'Diagnostic'));
      } else if (/Cardinaux/i.test(raw)) {
        if (!origTextMap.has(el)) origTextMap.set(el, raw);
        if (currentLang === 'fr' || currentLang === 'en') setTextIfNew(el, origTextMap.get(el), currentLang === 'en');
        else if (currentLang === 'vx') el.innerHTML = renderVexariPhrase(DICT.dyn_card.vx, 15, raw);
        else setTextIfNew(el, raw.replace(/Cardinaux/i, DICT.dyn_card[currentLang] || 'Cardinals'));
      }
    });
  }

  function applyMenuTranslations() {
    var navBtns = document.querySelectorAll('.topbar .nav-links a.nav-btn');
    if (navBtns[0]) setPureElement(navBtns[0], 'm_nav_offices', 15);
    if (navBtns[1]) setPureElement(navBtns[1], 'm_nav_hub', 15);
    if (navBtns[2]) setPureElement(navBtns[2], 'm_nav_144', 15);

    setPureElement(document.querySelector('.topbar .brand-title'), 'm_brand_title', 16);
    setPureElement(document.querySelector('.topbar .brand-sub'), 'm_brand_sub', 13);
    setPureElement(document.querySelector('.hero h1'), 'm_hero_h1', 22);

    var govKs = document.querySelectorAll('.gov-strip .gov-pill .k');
    if (govKs[0]) setPureElement(govKs[0], 'm_gov_1', 14);
    if (govKs[1]) setPureElement(govKs[1], 'm_gov_2', 14);
    if (govKs[2]) setPureElement(govKs[2], 'm_gov_3', 14);
    if (govKs[3]) setPureElement(govKs[3], 'm_gov_4', 14);

    var secH2s = document.querySelectorAll('.sec-head > h2');
    if (secH2s[0]) setPureElement(secH2s[0], 'm_sec_1', 18);
    if (secH2s[1]) setPureElement(secH2s[1], 'm_sec_2', 18);
    if (secH2s[2]) setPureElement(secH2s[2], 'm_sec_3', 18);
    if (secH2s[3]) setPureElement(secH2s[3], 'm_sec_4', 18);
    if (secH2s[4]) setPureElement(secH2s[4], 'm_sec_5', 18);
    if (secH2s[5]) setPureElement(secH2s[5], 'm_sec_6', 18);

    setPureElement(document.querySelector('#opmAlchPanel .opm-alch-head h3'), 'm_alch_h3', 16);
    setPureElement(document.getElementById('dlXlsxBtn'), 'm_dl_xlsx', 14);
    setPureElement(document.getElementById('dlMp3Btn'), 'm_dl_mp3', 14);
    setPureElement(document.getElementById('exportAssignBtn'), 'm_exp_json', 14);
    setPureElement(document.getElementById('resetAssignBtn'), 'm_rst_json', 14);

    /* Standalone Haïku Card */
    applyHaikuTranslations();
  }

  function applyHaikuTranslations() {
    var card = document.getElementById('haikuCard');
    if (!card) return;
    var dyn = card.getAttribute('data-dynamic') === '1'; /* YB-195 : dossier généré pour un autre résultat */
    if (!dyn) setPureElement(card.querySelector('.haiku-kicker'), 'haiku_kicker', 13);
    setPureElement(document.getElementById('haikuTitle'), 'haiku_title', 20);
    setPureElement(document.getElementById('haikuNote'), 'haiku_note', 13);

    var playBtn = document.getElementById('haikuPlayBtn');
    if (playBtn) {
      var st = playBtn.getAttribute('data-state') === 'playing' ? 'haiku_pause' : 'haiku_play';
      setPureElement(playBtn, st, 15);
    }

    var linesBox = document.getElementById('haikuStandaloneLines');
    if (linesBox && !dyn) {
      var lines = HAIKU_LINES[currentLang] || HAIKU_LINES.en;
      var rows = linesBox.querySelectorAll('.hl');
      if (rows.length === 3) {
        rows.forEach(function (row, idx) {
          var textSpan = row.querySelectorAll('span')[1];
          if (!textSpan) return;
          if (currentLang === 'vx') {
            textSpan.innerHTML = renderVexariPhrase(lines[idx], 20, HAIKU_LINES.en[idx]);
          } else {
            textSpan.textContent = lines[idx];
          }
        });
      }
    }
  }

  /* =========================================================================
   * 5. LANGUAGE SWITCHING, RTL, VEXARI LEGEND & SELECTOR MOUNTING
   * ========================================================================= */
  function normalizeLang(code) {
    if (!code) return null;
    var c = String(code).trim().toLowerCase();
    if (c === 'vexari') return 'vx';
    return LANG_MAP[c] ? c : null;
  }

  function getInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = normalizeLang(params.get('lang'));
      if (q) return q;
    } catch (e) {}
    try {
      var saved = normalizeLang(window.localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch (e) {}
    return IS_MENU ? 'en' : 'fr';
  }

  function buildVexariLegendPopup() {
    var pop = document.getElementById('um-vx-legend');
    if (pop) return pop;
    pop = document.createElement('div');
    pop.id = 'um-vx-legend';
    pop.className = 'um-vx-legend-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Vexari 42-Twist Cube Symbol Generator');
    pop.innerHTML =
      '<div class="vx-lh"><span>VEXARI · 42-Twist Cube Generator</span><button type="button" class="vx-close" aria-label="Close">×</button></div>' +
      '<div>Every Vexari glyph is generated by twisting the two base <strong>4</strong> &amp; <strong>2</strong> shapes across the faces of a <strong>3×3×3 cube</strong> and superimposing them.</div>' +
      '<div class="vx-row">' +
        '<span>Base <strong>4</strong> × <strong>2</strong> →</span>' +
        render42TwistGlyph('vx:base-4', 26) +
        render42TwistGlyph('vx:base-2', 26) +
        render42TwistGlyph('vx:Qor-42', 26) +
        render42TwistGlyph('vx:Hai-Ku', 26) +
      '</div>';
    pop.querySelector('.vx-close').addEventListener('click', function () {
      pop.classList.remove('open');
    }, KEEP);
    document.body.appendChild(pop);
    return pop;
  }

  function mountSelector() {
    if (document.getElementById('um-lang-select')) return;
    var wrap = document.createElement('span');
    wrap.className = 'um-lang-wrap';
    wrap.id = 'um-lang-wrap';

    var sel = document.createElement('select');
    sel.id = 'um-lang-select';
    sel.className = 'um-lang-sel';
    sel.setAttribute('aria-label', 'Language and Script Selector');
    SUPPORTED.forEach(function (l) {
      var opt = document.createElement('option');
      opt.value = l.code;
      opt.textContent = l.short + ' · ' + l.label;
      sel.appendChild(opt);
    });
    sel.addEventListener('change', function () {
      setLanguage(sel.value, true);
    }, KEEP);

    var badge = document.createElement('button');
    badge.type = 'button';
    badge.id = 'um-vx-badge';
    badge.className = 'um-vx-badge';
    badge.title = 'Vexari 42-Twist Cube Symbol Generator (4 × 2 on 3×3×3 cube)';
    badge.innerHTML = render42TwistGlyph('vx:42-badge', 15) + '<span>4×2 · 3³</span>';
    badge.addEventListener('click', function () {
      var pop = buildVexariLegendPopup();
      pop.classList.toggle('open');
    }, KEEP);

    wrap.appendChild(sel);
    wrap.appendChild(badge);

    if (IS_HUB) {
      var nav = document.getElementById('um-universes');
      var barX = document.getElementById('um-bar-x');
      if (nav && barX) nav.insertBefore(wrap, barX);
      else if (nav) nav.appendChild(wrap);
    } else if (IS_MENU) {
      var topbar = document.querySelector('.topbar');
      var navLinks = topbar && topbar.querySelector('.nav-links');
      if (navLinks) navLinks.appendChild(wrap);
      else if (topbar) topbar.appendChild(wrap);
    } else {
      var hdr = document.querySelector('header');
      if (hdr) hdr.appendChild(wrap);
    }
  }

  function setLanguage(code, persist) {
    var norm = normalizeLang(code) || 'fr';
    var meta = LANG_MAP[norm];
    currentLang = norm;

    if (persist !== false) {
      try { window.localStorage.setItem(STORAGE_KEY, norm); } catch (e) {}
    }

    var html = document.documentElement;
    html.setAttribute('dir', meta.dir);
    html.setAttribute('lang', meta.bcp47);
    html.classList.toggle('um-rtl', meta.dir === 'rtl');
    html.classList.toggle('um-vexari', norm === 'vx');

    var sel = document.getElementById('um-lang-select');
    if (sel && sel.value !== norm) sel.value = norm;

    var pop = document.getElementById('um-vx-legend');
    if (pop && norm !== 'vx') pop.classList.remove('open');

    isApplying = true;
    try {
      if (IS_HUB) { applyHubTranslations(); applyBarEnglish(); }
      if (IS_MENU) applyMenuTranslations();
    } finally {
      isApplying = false;
    }

    try {
      window.dispatchEvent(new CustomEvent('um-lang-change', { detail: { code: norm, dir: meta.dir, bcp47: meta.bcp47 } }));
    } catch (e) {}
    return norm;
  }

  /* v22.19 (Éric, voice, 29 Dec 2026, 22 h 05: « it doesn't even show in English even if I ask you »): the top bar and the attribute
     window, word for word, in English. Exact labels only; names, dates and numbers are left alone; French comes back as it was. */
  var EN_LABELS = {
    'Cardinaux': 'Cardinals', '⚖ Cardinaux': '⚖ Cardinals', '▼ Afficher la barre': '▼ Show bar', 'Classe 4': 'Class 4', 'Classe 1': 'Class 1', 'Classe 2': 'Class 2',
    'Fourier · 3 entrées': 'Fourier · 3 inputs', 'Libre': 'Free', 'Fantôme': 'Ghost', 'Tout': 'All', 'Sélection': 'Selection', 'Portes': 'Doors', 'Modèle': 'Model', 'Outils': 'Tools',
    'T₀ → T₁ en 10 s': 'T₀ → T₁ in 10 s', 'en 30 s': 'in 30 s', 'en 1 min': 'in 1 min', 'Activer toute la Classe 2': 'Activate all of Class 2',
    '◧ Attributs': '◧ Attributes', 'Objets ◨': 'Objects ◨', 'Fiche ▣': 'Card ▣', '⛶ Vue pleine': '⛶ Full view', 'Relatif': 'Relative', '1 · propre': '1 · own',
    'Résidu GEP 99 % · visible': 'GEP residue 99% · visible',
    'Forme': 'Shape', 'Étirement-écrasement': 'Stretch-squash', 'Couleur': 'Colour', 'Avant-arrière': 'Forward-back', 'Centre-extérieur': 'Centre-outside',
    'Fenêtre gaussienne': 'Gaussian window', 'Analyse': 'Analysis', 'C · Analyse comparative': 'C · Comparative analysis', '— comparer avec :': '— compare with:', '— choisir une analyse —': '— choose an analysis —',
    'Horloge': 'Clock', 'Toutes les analyses': 'All analyses',
    'Volume du jour': 'Daily volume', 'Valeur échangée du jour': 'Daily traded value', '|Rendement du jour|': '|Daily return|', 'Rendement du jour': 'Daily return',
    'Volatilité 20 séances': '20-session volatility', 'Volatilité 20 séances, annualisée': '20-session volatility, annualised', 'Séance (horloge du calendrier, témoin)': 'Session (calendar clock, control)',
    'Rendement depuis janvier': 'Return since January', 'Rendement depuis T₀ (nul à T₀)': 'Return since T₀ (zero at T₀)', 'Valeur échangée, moyenne 20 séances': 'Traded value, 20-session average',
    'Rendement 5 séances': '5-session return', 'Momentum 20 séances': '20-session momentum', "Recul depuis le sommet de l'année": 'Drawdown from the year high', 'Cours de clôture': 'Closing price',
    '[INCOMPLET]': '[INCOMPLETE]', 'autres comparaisons (autre fenêtre de temps…) à définir.': 'other comparisons (another time window…) to be defined.',
    'à droite : le plus grand = meilleur': 'right: the largest = best', 'à droite : le plus petit = meilleur': 'right: the smallest = best',
    'Bornes 20 / 40 / 60 / 80 · déplaçables': 'Bounds 20 / 40 / 60 / 80 · movable', 'Bornes déplacées · non fixées': 'Bounds moved · not fixed', 'Rétablir 20 / 40 / 60 / 80': 'Reset 20 / 40 / 60 / 80'
  };
  /* v22.20 (Éric, voix, 30 déc. 2026, revision of the Dec 29 changes): the right panel too, word for word — the Context window, the
     governance hierarchy, Diagnostic · Card, the line-up, the zone names and the Class 2 kinds. Same rule: exact labels; names, dates
     and numbers are left alone; French comes back as it was. */
  Object.assign(EN_LABELS, {
    'Contexte · survol ou carte épinglée': 'Context · hover or pinned card', 'Association / ligue': 'Association / league', 'Équipe': 'Team', 'Poste': 'Position',
    'Main': 'Hand', 'Origine': 'Origin', 'Cohorte': 'Cohort', 'Pays': 'Country', 'Secteur': 'Sector', 'Industrie': 'Industry', 'Autres Classe 2': 'Other Class 2', 'Classe 3': 'Class 3',
    'Diagnostic · Fiche': 'Diagnostic · Card', 'Hiérarchie de gouvernance': 'Governance hierarchy', 'Éléments': 'Elements', 'Membres': 'Members',
    'Statuts': 'Statuses', 'Relevé de lecture': 'Reading record', 'Contenu': 'Content', 'Composition nationale': 'National composition', 'Diagnostics du club': 'Club diagnostics',
    'Diagnostics LNH T₀ → T₁': 'NHL diagnostics T₀ → T₁', 'Bibliothèque de Classe 4': 'Class 4 library', 'Système réécrit à ce niveau': 'System rewritten at this level',
    'Lancers pondérés par la Classe 2': 'Launches weighted by Class 2', 'Lancers de ses membres': 'Launches of its members', 'Ratio pondéré de la Classe 2': 'Weighted ratio of Class 2',
    'Manifeste le collapse de ses contenus': 'Manifests the collapse of its contents', 'Objet central · Classe 4 vivante · dérive-comme-signal': 'Central object · living Class 4 · drift-as-signal',
    'Lignes de Fiche': 'Card lines', 'Conférence': 'Conference', 'Nationalité': 'Nationality', 'Ronde de repêchage': 'Draft round', 'Cohorte de repêchage': 'Draft cohort',
    "Bande d'âge": 'Age band', 'Tir': 'Shot', 'Ligue': 'League', 'Niveau': 'Level', 'Rang final': 'Final rank', 'Points par match': 'Points per match',
    'Part de victoires': 'Share of wins', 'Part de nuls': 'Share of draws', 'Part de défaites': 'Share of losses', 'Niveau de division (1 = plus haut)': 'Division level (1 = highest)',
    'Mouvement T₀ → T₁': 'Movement T₀ → T₁', 'Matchs joués': 'Matches played', 'Différence de buts par match': 'Goal difference per match', 'Buts marqués par match': 'Goals scored per match',
    'Buts encaissés par match': 'Goals conceded per match', 'Tonalité': 'Key', 'Mesure': 'Time signature', 'Durée': 'Duration', 'Énergie (0 à 1)': 'Energy (0 to 1)',
    'Valence, humeur positive (0 à 1)': 'Valence, positive mood (0 to 1)', 'Présence du public (liveness, 0 à 1)': 'Audience presence (liveness, 0 to 1)', 'Popularité Spotify (0 à 100)': 'Spotify popularity (0 to 100)',
    'Parole (speechiness, 0 à 1)': 'Speech (speechiness, 0 to 1)', 'Intensité sonore moyenne': 'Average loudness', 'Instrumental (0 à 1)': 'Instrumental (0 to 1)', 'Dansabilité (0 à 1)': 'Danceability (0 to 1)',
    'Acoustique (0 à 1)': 'Acoustic (0 to 1)', "Pourcentage d'arrêts (gardiens)": 'Save percentage (goalies)', 'Portefeuille': 'Portfolio', 'Exposition': 'Exhibition', 'Alignement': 'Line-up',
    'Voyage': 'Trip', 'Œuvre': 'Artwork', 'Ω Oméga': 'Ω Omega', 'φ⁻ phi moins': 'φ⁻ phi minus', 'Oméga': 'Omega', 'phi moins': 'phi minus',
    '⚖ Relâcher': '⚖ Release', 'Données absentes [INCOMPLET]': 'Data missing [INCOMPLETE]', '[INCOMPLET] aucune donnée dans ce champ': '[INCOMPLETE] no data in this field',
    '[À TRANCHER] hors des 4 groupes': '[TO DECIDE] outside the 4 groups', 'Accepter': 'Accept', 'Annuler': 'Cancel', 'Fermer': 'Close'
  });
  var EN_PARTS = [[/ à T₁ · médiane /, ' at T₁ · median '], [/ · corrélation de rang avec /, ' · rank correlation with '], [/, (\d+) objets\) :/, ', $1 objects):'], [/ titres\b/, ' shares'], [/ · deux séances$/, ' · two sessions'], [/ · année$/, ' · year'],
    /* v22.20 : right panel */
    [/^Contexte · /, 'Context · '], [/^Alignement · /, 'Line-up · '], [/^Œuvre · /, 'Artwork · '], [/^Portefeuille idéal · /, 'Ideal portfolio · '],
    [/^Mes créations · /, 'My creations · '], [/ · rangée de référence \(/, ' · reference row ('], [/^Diagnostics du club/, 'Club diagnostics'],
    [/ poste\(s\) encore ouvert\(s\) : Accepter attend l\u2019alignement complet\./, ' position(s) still open: Accept waits for the full line-up.'], [/ postes · /, ' positions · '], [/ · joueurs$/, ' · players'], [/ ouvert\(s\)/, ' open'],
    [/^Alignement complet : nommez l\u2019équipe, puis Accepter\./, 'Full line-up: name the team, then Accept.'], [/(^|[^\wÀ-ÿ])Classe ([1-4])(?![\d])/g, '$1Class $2'], [/Oméga/g, 'Omega'], [/phi moins/g, 'phi minus'],
    [/ membres(?![\wÀ-ÿ])/g, ' members'], [/\[INCOMPLET\]/g, '[INCOMPLETE]'], [/\[À TRANCHER\]/g, '[TO DECIDE]']];
  var barFr = new WeakMap(), barObs = null, barTimer = null;
  function barRoots() { return [document.querySelector('header'), document.getElementById('left'), document.getElementById('right')]; } /* v22.20 : + #right */
  function applyBarEnglish(only) {
    (only || barRoots()).forEach(function (root) {
      if (root && root.nodeType === 3) root = root.parentNode;
      if (!root || root.nodeType !== 1) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) {
        if (n.parentNode && n.parentNode.closest('#um-lang-wrap,script,style,textarea,[contenteditable]')) continue;
        var m = barFr.get(n), v = n.nodeValue;
        if (m && v !== m.en) { barFr.delete(n); m = null; }            /* the engine wrote a new text */
        if (currentLang !== 'en') { if (m) { n.nodeValue = m.fr; barFr.delete(n); } continue; }
        if (m) continue;
        var t = v.trim(), e = Object.prototype.hasOwnProperty.call(EN_LABELS, t) ? v.replace(t, function () { return EN_LABELS[t]; }) : v;
        if (e === v && t) EN_PARTS.forEach(function (p) { e = e.replace(p[0], p[1]); });
        if (e !== v) { barFr.set(n, { fr: v, en: e }); n.nodeValue = e; }
      }
    });
    if (!barObs && typeof MutationObserver !== 'undefined') {
      var barTodo = new Set(); /* v22.20 : the right panel changes often, so only the parts that changed are walked again */
      barObs = new MutationObserver(function (ms) {
        if (currentLang !== 'en') return;
        ms.forEach(function (x) { var q = x.target.nodeType === 1 ? x.target : x.target.parentNode; if (q && q.closest && !q.closest('.ro,#date')) barTodo.add(q); }); /* the running numbers */
        if (barTimer || !barTodo.size) return;
        barTimer = setTimeout(function () {
          barTimer = null; var list = Array.from(barTodo); barTodo.clear();
          list = list.filter(function (q) { return q.isConnected && !list.some(function (o) { return o !== q && o.contains(q); }); });
          applyBarEnglish(list);
        }, 60);
      });
      barRoots().forEach(function (x) { if (x) barObs.observe(x, { childList: true, subtree: true, characterData: true }); });
    }
  }

  /* Lightweight debounced observer to keep dynamic Hub headers & Menu Haïku synced */
  var obsTimer = null;
  function startObserver() {
    if (typeof MutationObserver === 'undefined') return;
    var target = IS_HUB ? document.getElementById('fiche') : (IS_MENU ? document.getElementById('haikuCard') : null);
    if (!target) return;
    var mo = new MutationObserver(function () {
      if (isApplying) return;
      if (obsTimer) clearTimeout(obsTimer);
      obsTimer = setTimeout(function () {
        isApplying = true;
        try {
          if (IS_HUB) applyHubDynamicHeaders();
          if (IS_MENU) applyHaikuTranslations();
        } finally {
          isApplying = false;
        }
      }, 60);
    });
    mo.observe(target, { childList: true, subtree: true });
  }

  function init() {
    injectStyles();
    mountSelector();
    var initial = getInitialLang();
    setLanguage(initial, false);
    startObserver();
  }

  /* Public API */
  window.__umPolyglot = {
    version: '1.0',
    languages: SUPPORTED.slice(),
    get: function () { return currentLang; },
    set: function (code) { return setLanguage(code, true); },
    render42TwistGlyph: render42TwistGlyph,
    renderVexariPhrase: renderVexariPhrase
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, KEEP);
  } else {
    init();
  }
})();
