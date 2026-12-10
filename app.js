(function () {
  'use strict';
  var ALL = window.NYAN_DATA || [];
  // 정령(소환 유닛)은 일반 목록에서 빼고 정령 페이지에서 따로 봄
  var DATA = ALL.filter(function (c) { return !c.spirit; });
  var SPIRITS = ALL.filter(function (c) { return c.spirit; });
  var BYNO = {}; ALL.forEach(function (c) { BYNO[c.no] = c; });
  var PER_PAGE = 50;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return n == null ? '-' : Math.round(Number(n)).toLocaleString('ko-KR'); };
  // 목록 칸용: 1만 이상은 '1.5만'처럼 만 단위(소수 한 자리)로
  var fmtK = function (n) {
    if (n == null) return '-';
    n = Math.round(Number(n));
    if (Math.abs(n) < 10000) return n.toLocaleString('ko-KR');
    return (Math.round(n / 1000) / 10).toLocaleString('ko-KR') + '만';
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ---------- 태그 정의 ---------- */
  var TARGETS = [
    ['red', '빨간 적', '빨'], ['floating', '떠있는 적', '떠'], ['black', '검은 적', '검'], ['metal', '메탈', '메'],
    ['angel', '천사', '천'], ['alien', '에이리언', '에'], ['zombie', '좀비', '좀'], ['relic', '고대종', '고'],
    ['aku', '악마', '악'], ['traitless', '무속성', '무']
  ];
  var TNAME = {}; TARGETS.forEach(function (t) { TNAME[t[0]] = t; });

  // [key, 라벨, 정규식]
  var EFFECT = [
    ['strong', '엄청 강하다', /엄청 강하다/], ['resist', '맷집이 좋다', /^맷집이 좋다/], ['iresist', '초 맷집', /초 맷집이 좋다/],
    ['massive', '초 데미지', /^초 데미지/], ['imassive', '극 데미지', /^극 데미지/], ['kb', '날려버린다', /날려버린다$/],
    ['freeze', '멈추기', /움직임을 멈춘다$/], ['slow', '느리게', /움직임을 느리게 한다$/], ['weaken', '공격력 다운', /공격력 다운$/],
    ['dodge', '공격 무효', /초간 공격 무효$/], ['curse', '저주', /초간 저주$/], ['only', '타겟 한정', /공격 타겟 한정/]
  ];
  var ABILITY = [
    ['crit', '크리티컬', /크리티컬$/], ['survive', '살아남는다', /살아남는다$/], ['wave', '파동', /Lv\d+ 파동/],
    ['miniwave', '소파동', /소파동/], ['surge', '열파', /열파 \(/], ['explode', '폭파', /폭파$/],
    ['zkill', '좀비 킬러', /좀비 킬러/], ['soul', '영혼 공격', /영혼 공격/], ['barrier', '베리어 브레이커', /베리어 브레이커/],
    ['shield', '쉴드 브레이커', /쉴드 브레이커/], ['savage', '혼신의 일격', /혼신의 일격/], ['money', '머니 UP', /머니 UP/],
    ['metal', '메탈 (본인)', /^메탈 \(/], ['strengthen', '공격력 업', /공격력 업$/], ['base', '성 파괴', /성 파괴/],
    ['colossus', '초생명체 특효', /초생명체 특효/], ['sage', '초현자 특효', /초현자 특효/], ['behemoth', '초수 특효', /초수 특효/],
    ['witch', '마녀 킬러', /마녀 킬러/], ['eva', '사도 킬러', /사도 킬러/], ['wstop', '파동 스톱퍼', /파동 스톱퍼/],
    ['summon', '소환', /^소환/], ['counter', '열파 카운터', /열파 카운터/], ['mkill', '메탈 킬러', /메탈 킬러/],
    ['short', '생산 시간 단축', /생산 시간 단축/]
  ];
  var IMMUNE = [
    ['i_wave', '파동', /^파동 데미지 무효/], ['i_surge', '열파', /^열파 데미지 무효/], ['i_explode', '폭파', /^폭파 데미지 무효/],
    ['i_freeze', '멈춤', /^움직임을 멈춘다 무효/], ['i_slow', '느리게', /^움직임을 느리게 한다 무효/], ['i_kb', '날려버림', /^날려버린다 무효/],
    ['i_weaken', '공격력 다운', /^공격력 다운 무효/], ['i_warp', '워프', /^워프 무효/], ['i_curse', '고대의 저주', /^고대의 저주 무효/],
    ['i_toxic', '독', /^독 데미지 무효/], ['i_boss', '보스 충격파', /^보스 충격파 무효/]
  ];
  var ATYPE = [
    ['area', '범위 공격', /^범위 공격/], ['single', '개체 공격', /^개체 공격/], ['ld', '원거리', /^원거리 공격/],
    ['omni', '전방위', /^전방위 공격/], ['multi', '연속 공격', /연속 공격/], ['once', '1회 공격', /^1회 공격/]
  ];
  // 필터 칩 아이콘 (icons/ 폴더, 출처 battlecatsstats.com)
  var ICON = {
    strong: 'strongAgainst', resist: 'resistant', iresist: 'insanelyTough', massive: 'massiveDamage', imassive: 'insaneDamage',
    kb: 'knockback', freeze: 'freeze', slow: 'slow', weaken: 'weaken', dodge: 'dodge', curse: 'curse', only: 'attackOnly',
    crit: 'critical', survive: 'survive', wave: 'wave', miniwave: 'miniWave', surge: 'surge', explode: 'blast',
    zkill: 'zombieKiller', soul: 'soulstrike', barrier: 'barrierBreak', shield: 'shieldPiercing', savage: 'savageBlow',
    money: 'extraMoney', metal: 'isMetal', strengthen: 'strengthen', base: 'baseDestroyer', colossus: 'colossusSlayer',
    sage: 'sageSlayer', behemoth: 'behemothSlayer', witch: 'witchKiller', eva: 'evaAngelKiller', wstop: 'waveShield',
    summon: 'summons', counter: 'counterSurge', mkill: 'metalKiller', short: 'shortenedCooldown',
    i_wave: 'immuneWave', i_surge: 'immuneSurge', i_explode: 'immuneBlast', i_freeze: 'immuneFreeze', i_slow: 'immuneSlow',
    i_kb: 'immuneKnockback', i_weaken: 'immuneWeaken', i_warp: 'immuneWarp', i_curse: 'immuneCurse', i_toxic: 'immuneToxic',
    ld: 'longDistance', omni: 'omniStrike', area: 'areaAttack', single: 'singleAttack'
  };
  var GROUPS = { effect: EFFECT, ability: ABILITY, immune: IMMUNE, atype: ATYPE };
  var RARITIES = ['노멀', 'EX', '레어', '슈퍼 레어', '울트라 슈퍼 레어', '레전드 레어'];
  var RSHORT = { '노멀': '노멀', 'EX': 'EX', '레어': '레어', '슈퍼 레어': '슈레', '울트라 슈퍼 레어': '울슈레', '레전드 레어': '레전드' };
  var RHASH = { all: 'all', normal: '노멀', ex: 'EX', rare: '레어', super: '슈퍼 레어', uber: '울트라 슈퍼 레어', legend: '레전드 레어' };
  function rarBadge(r, style) { return '<span class="rar rar-r' + RARITIES.indexOf(r) + '"' + (style ? ' style="' + style + '"' : '') + '>' + RSHORT[r] + '</span>'; }
  var LABEL = {}; Object.keys(GROUPS).forEach(function (g) { GROUPS[g].forEach(function (d) { LABEL[d[0]] = d[1]; }); });

  // 태그는 데이터 변환 단계에서 미리 계산됨 (tags: 기본, ttags: 본능으로 추가)
  function tagsOf(f, talent) {
    var t = {};
    f.tags.forEach(function (k) { t[k] = 1; });
    if (talent) f.ttags.forEach(function (k) { t[k] = 1; });
    return t;
  }
  function targetsOf(f, talent) {
    return talent && f.ttargets.length ? f.targets.concat(f.ttargets.filter(function (x) { return f.targets.indexOf(x) < 0; })) : f.targets;
  }
  function maxLvOf(c) { return c.maxLevel + c.maxPlus; }
  function calcAt(c, f, level, talent) {
    return window.NyanCalc.calc({ curve: c.curve, base: f.base }, Math.min(level, maxLvOf(c)), talent ? f.boost : null);
  }

  /* ---------- 상태 ---------- */
  var state = {
    rarity: 'all', target: {}, targetMode: 'any', effect: {}, ability: {}, immune: {}, atype: {},
    form: 'last', sortUp: false, level: 'max', talent: true, q: '', sort: 'id', dir: 1, page: 1, rank: 'dps'
  };

  // 캐릭터별 검색 문자열
  ALL.forEach(function (c) {
    c.search = c.forms.map(function (f) { return [f.name, f.en, f.jp, f.id].join(' '); }).join(' ').toLowerCase();
  });

  function pickForm(c) {
    if (state.form === 'last') return c.forms[c.forms.length - 1];
    var n = +state.form;
    for (var i = 0; i < c.forms.length; i++) if (c.forms[i].form === n) return c.forms[i];
    return null;
  }
  // 'max' = 각 캐릭터의 최대 레벨 (+레벨 제외), 숫자 = 그 레벨 (캐릭터 한계까지)
  // 목록 기준 레벨: 노멀·EX·레어·슈퍼 레어 = 최대(+포함), 울트라 슈퍼 레어 = 60, 레전드 레어 = 50
  var LIST_LV = { '울트라 슈퍼 레어': 60, '레전드 레어': 50 };
  function levelFor(c) { var m = maxLvOf(c); return LIST_LV[c.rarity] ? Math.min(LIST_LV[c.rarity], m) : m; }

  function rowOf(c) {
    var f = pickForm(c); if (!f) return null;
    var lv = levelFor(c);
    var s0 = calcAt(c, f, lv, false), s = calcAt(c, f, lv, true), tags = tagsOf(f, true);
    var up = upStats(s, tags, targetsOf(f, true));
    return {
      c: c, f: f, s: s, tags: tags, targets: targetsOf(f, true), lv: lv, up: up,
      hp: s0.hp, atk: s0.atk, dps: s0.dps, cost: s.cost, range: s.range, speed: s.speed, kb: s.kb, cd: s.cd
    };
  }

  function anyOn(o) { return Object.keys(o).some(function (k) { return o[k]; }); }
  function onKeys(o) { return Object.keys(o).filter(function (k) { return o[k]; }); }

  function passes(r, skipRarity) {
    var c = r.c, f = r.f;
    if (!skipRarity && state.rarity !== 'all' && c.rarity !== state.rarity) return false;
    if (state.q) { var q = state.q.toLowerCase(); if (c.search.indexOf(q) < 0 && c.no.indexOf(q) < 0) return false; }
    var tk = onKeys(state.target);
    if (tk.length) {
      var has = tk.map(function (k) { return r.targets.indexOf(k) >= 0; });
      if (state.targetMode === 'any' ? has.indexOf(true) < 0 : has.indexOf(false) >= 0) return false;
    }
    var groups = ['effect', 'ability', 'immune', 'atype'];
    for (var g = 0; g < groups.length; g++) {
      var ks = onKeys(state[groups[g]]);
      for (var k = 0; k < ks.length; k++) if (!r.tags[ks[k]]) return false;
    }
    return true;
  }

  function sortRows(rows, key, dir) {
    rows.sort(function (a, b) {
      var x, y;
      if (key === 'id') { x = a.c.no; y = b.c.no; return (x < y ? -1 : x > y ? 1 : 0) * dir; }
      if (key === 'name') return a.f.name.localeCompare(b.f.name, 'ko') * dir;
      // 체력·공격력·DPS: '본능·효과 포함' 체크 시 괄호 수치로 정렬
      if (state.sortUp && a.up && (key === 'hp' || key === 'atk' || key === 'dps')) { x = a.up[key]; y = b.up[key]; }
      else { x = a[key]; y = b[key]; }
      if (x == null && y == null) return a.c.no < b.c.no ? -1 : 1;
      if (x == null) return 1; if (y == null) return -1;
      if (x === y) return a.c.no < b.c.no ? -1 : 1;
      return (x - y) * dir;
    });
    return rows;
  }

  /* ---------- 렌더 ---------- */
  function traitBadges(f) {
    return (Array.isArray(f) ? f : f.targets).map(function (t) { var d = TNAME[t]; return d ? '<span class="tg tr-' + t + '" title="' + d[1] + '">' + d[2] + '</span>' : ''; }).join('');
  }
  function tagBadges(r) {
    var out = [], base = {};
    r.f.tags.forEach(function (k) { base[k] = 1; });
    // 본능으로 얻은 능력은 노란 '본능' 표시로 구분
    var cls = function (k, c) { return base[k] ? c : 'tag t-tal'; };
    var pre = function (k) { return base[k] ? '' : '본능·'; };
    EFFECT.forEach(function (d) { if (r.tags[d[0]]) out.push('<span class="' + cls(d[0], 'tag t-eff') + '">' + pre(d[0]) + d[1] + '</span>'); });
    ABILITY.forEach(function (d) { if (r.tags[d[0]]) out.push('<span class="' + cls(d[0], 'tag') + '">' + pre(d[0]) + d[1] + '</span>'); });
    var im = IMMUNE.filter(function (d) { return r.tags[d[0]] && base[d[0]]; }).map(function (d) { return d[1]; });
    if (im.length) out.push('<span class="tag t-imm">' + im.join('·') + ' 무효</span>');
    var tim = IMMUNE.filter(function (d) { return r.tags[d[0]] && !base[d[0]]; }).map(function (d) { return d[1]; });
    if (tim.length) out.push('<span class="tag t-tal">본능·' + tim.join('·') + ' 무효</span>');
    return out.join('');
  }
  // 목록용 아이콘: 1줄 = 타겟 속성, 2줄 = 효과·능력·무효 (본능으로 얻은 것은 노란 테두리)
  function iconBadges(r) {
    var base = {}, bt = {};
    r.f.tags.forEach(function (k) { base[k] = 1; });
    r.f.targets.forEach(function (t) { bt[t] = 1; });
    var ic = function (src, title, tal) {
      return '<img class="ui' + (tal ? ' tal' : '') + '" src="icons/' + src + '.png" alt="' + title + '" title="' + (tal ? '[본능] ' : '') + title + '" loading="lazy">';
    };
    var txt = function (label, cls, tal) { return '<span class="tag ' + (cls || '') + (tal ? ' t-tal' : '') + '">' + label + '</span>'; };
    var tr = [], ab = [];
    r.targets.forEach(function (t) { var d = TNAME[t]; if (d) tr.push(ic('t_' + t, d[1], !bt[t])); });
    EFFECT.concat(ABILITY).forEach(function (d) {
      var el = effLabel(d[0], r.targets), lb = d[1] + (el ? ' (최대 ' + el + ')' : '');
      if (r.tags[d[0]]) ab.push(ICON[d[0]] ? ic(ICON[d[0]], lb, !base[d[0]]) : txt(d[1], '', !base[d[0]]));
    });
    IMMUNE.forEach(function (d) {
      if (r.tags[d[0]]) ab.push(ICON[d[0]] ? ic(ICON[d[0]], d[1] + ' 무효', !base[d[0]]) : txt(d[1] + ' 무효', 't-imm', !base[d[0]]));
    });
    return '<div class="ui-line">' + tr.join('') + '</div><div class="ui-line">' + ab.join('') + '</div>';
  }
  /* ---------- 정령 페이지 ---------- */
  var spSort = 'id';
  // 아이콘 줄이 칸 폭을 넘으면 넘치는 아이콘을 숨기고 "+N" 표시 (행 높이를 일정하게 유지)
  function fitIconLines(root) {
    if (!root) return;
    $$('.ui-line', root).forEach(function (line) {
      var more = line.querySelector('.ui-more'); if (more) line.removeChild(more);
      $$('.ui', line).forEach(function (el) { el.hidden = false; });
      if (line.scrollWidth <= line.clientWidth + 1) return;
      var items = $$('.ui', line), hidden = [];
      more = document.createElement('span'); more.className = 'ui-more'; line.appendChild(more);
      for (var i = items.length - 1; i > 0 && line.scrollWidth > line.clientWidth + 1; i--) {
        items[i].hidden = true; hidden.unshift(items[i].getAttribute('title'));
        more.textContent = '+' + hidden.length; more.title = hidden.join(', ');
      }
    });
  }
  var fitTimer;
  window.addEventListener('resize', function () { clearTimeout(fitTimer); fitTimer = setTimeout(function () { fitIconLines($('#boardBody')); fitIconLines($('#spBody')); }, 150); });
  function showView(v) {
    var sp = v === 'spirit', en = v === 'enemy';
    $('#listView').hidden = sp || en; $('#spiritView').hidden = !sp; $('#enemyView').hidden = !en;
    document.body.classList.toggle('view-spirit', sp);
    document.body.classList.toggle('view-enemy', en);
    $$('.gnb a[data-nav], .oc-item a').forEach(function (a) {
      var k = a.dataset.nav || a.getAttribute('href').slice(1);
      a.classList.toggle('on', en ? k === 'enemy' : sp ? k === 'spirit' : k === 'all');
    });
    if (en) {
      $('#pageTitle').textContent = '적 캐릭터'; $('#crumb').textContent = '적';
      window.NyanEnemy.render();
    }
    if (sp) {
      $('#pageTitle').textContent = '정령'; $('#crumb').textContent = '정령';
      renderSpirits();
    }
  }
  function renderSpirits() {
    var rows = SPIRITS.map(function (c) {
      var f = c.forms[c.forms.length - 1];
      var sums = (c.summoners || []).map(function (n) { return BYNO[n]; }).filter(Boolean);
      // 정령 레벨 = 소환 캐릭터의 목록 기준 레벨 (정령 최대 레벨까지)
      var lv = sums.length ? Math.min(levelFor(sums[0]), maxLvOf(c)) : maxLvOf(c);
      var s = calcAt(c, f, lv, false);
      return { c: c, f: f, s: s, lv: lv, sums: sums, tags: tagsOf(f, true), targets: targetsOf(f, true) };
    });
    rows.sort(function (a, b) {
      if (spSort === 'atk') return b.s.atk - a.s.atk;
      if (spSort === 'range') return b.s.range - a.s.range;
      return a.c.no < b.c.no ? -1 : 1;
    });
    $('#spCount').textContent = rows.length;
    setTimeout(function () { fitIconLines($('#spBody')); }, 0);
    $('#spBody').innerHTML = rows.map(function (r) {
      var sumHtml = r.sums.map(function (sc) {
        var sf = sc.forms[sc.forms.length - 1];
        return '<a class="sp-summoner" data-open="' + sc.no + '">' + imgTag(sf, 'sp-sicon') + '<span>' + esc(sf.name) + '</span></a>';
      }).join('');
      return '<tr data-no="' + r.c.no + '" data-form="' + r.f.form + '">' +
        '<td class="no" data-l="No.">' + r.c.no + '</td>' +
        '<td class="name"><div class="unit"><div class="unit-img">' + imgTag(r.f) + '</div><div class="unit-info">' +
        '<div class="unit-name">' + esc(r.f.name) + '<span class="fm">Lv' + r.lv + '</span></div>' +
        '<div class="unit-tags unit-icons">' + iconBadges(r) + '</div></div></div></td>' +
        '<td class="sp-sum" data-l="소환">' + sumHtml + '</td>' +
        '<td class="num hl" data-l="공격력">' + fmt(r.s.atk) + '</td>' +
        '<td class="num" data-l="사거리">' + fmt(r.s.range) + '</td>' +
        '<td class="sp-type" data-l="타입">' + esc(r.f.attackType.join(', ')) + '</td></tr>';
    }).join('');
  }
  function imgTag(f, cls) {
    return f.img ? '<img src="' + f.img + '" alt="" loading="lazy"' + (cls ? ' class="' + cls + '"' : '') + ' onerror="this.style.visibility=\'hidden\'">' : '';
  }
  function cdSec(cd) { return cd == null ? '-' : (cd / 30).toFixed(1) + '초'; }

  var current = [];
  // 모바일: 등급 탭 줄이 가로 스크롤될 때 선택한 탭을 가운데로 옮김 (탭이 바뀔 때만)
  var centeredRarity = null;
  function centerRarityTab() {
    if (centeredRarity === state.rarity) return;
    var ul = $('#rarityTabs'), a = ul && ul.querySelector('a.active');
    if (!a || ul.scrollWidth <= ul.clientWidth) return;
    var li = a.parentNode, first = centeredRarity === null;
    centeredRarity = state.rarity;
    var x = ul.scrollLeft + li.getBoundingClientRect().left - ul.getBoundingClientRect().left - ul.clientLeft - (ul.clientWidth - li.offsetWidth) / 2;
    x = Math.max(0, Math.min(x, ul.scrollWidth - ul.clientWidth));
    ul.scrollTo({ left: x, behavior: first ? 'auto' : 'smooth' });
  }
  function render() {
    var base = DATA.map(rowOf).filter(Boolean);
    // 탭 카운트 (등급 제외 필터 적용)
    var pre = base.filter(function (r) { return passes(r, true); });
    var cnt = { all: pre.length }; RARITIES.forEach(function (x) { cnt[x] = 0; });
    pre.forEach(function (r) { cnt[r.c.rarity]++; });
    $$('#rarityTabs a[data-r]').forEach(function (a) {
      var k = a.dataset.r, label = k === 'all' ? '전체' : a.dataset.label || (a.dataset.label = a.textContent);
      var html = label + '<span class="cnt">' + cnt[k] + '</span>';
      if (a.innerHTML !== html) a.innerHTML = html; // 내용이 같으면 다시 쓰지 않음 (탭 가로 스크롤 애니메이션이 끊기지 않게)
      a.classList.toggle('active', k === state.rarity);
    });
    centerRarityTab();

    var rows = pre.filter(function (r) { return state.rarity === 'all' || r.c.rarity === state.rarity; });
    sortRows(rows, state.sort, state.dir);
    current = rows;

    // 칩 카운트
    $$('.chip[data-k]').forEach(function (ch) {
      var g = ch.dataset.g, k = ch.dataset.k;
      var on = !!state[g][k];
      ch.classList.toggle('on', on);
      var n = 0;
      rows.forEach(function (r) { if (g === 'target' ? r.targets.indexOf(k) >= 0 : r.tags[k]) n++; });
      var ns = ch.querySelector('.n'); if (ns) ns.textContent = n;
      ch.classList.toggle('zero', n === 0);
    });

    var pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    var start = (state.page - 1) * PER_PAGE;
    var slice = rows.slice(start, start + PER_PAGE);
    var hlKey = state.sort;

    $('#boardBody').innerHTML = slice.map(function (r) {
      var f = r.f;
      var cell = function (key, val, cls, label) {
        var pad = cls === 'sm' ? '<small class="eff eff-none" aria-hidden="true">&nbsp;</small>' : '';
        return '<td class="' + cls + (hlKey === key ? ' hl' : '') + (val === '-' ? ' dim' : '') + '" data-l="' + label + '">' + val + pad + '</td>';
      };
      return '<tr data-no="' + r.c.no + '" data-form="' + f.form + '">' +
        '<td class="no">' + r.c.no + '</td>' +
        '<td class="name-cell"><div class="unit"><div class="unit-img">' + imgTag(f) + '</div><div class="unit-info">' +
        '<div class="unit-name">' + rarBadge(r.c.rarity) + esc(f.name) + '</div>' +
        '<div class="unit-tags unit-icons">' + iconBadges(r) + '</div></div></div></td>' +
        cell('cost', fmtK(r.cost), 'sm', '코스트') +
        cell('hp', withEffKeep(r.hp, r.up.hp), 'num', '체력') +
        cell('atk', withEffKeep(r.atk, r.up.atk), 'num', '공격력') +
        cell('dps', withEffKeep(r.dps, r.up.dps), 'num', 'DPS') +
        cell('range', fmtK(r.range), 'sm', '사거리') +
        cell('speed', fmtK(r.speed), 'sm', '이속') +
        cell('cd', cdSec(r.cd), 'sm', '재생산') +
        cell('kb', fmtK(r.kb), 'sm', 'KB') +
        '</tr>';
    }).join('');
    fitIconLines($('#boardBody'));
    $('#emptyMsg').hidden = rows.length > 0;
    $('#totalCount').textContent = fmt(rows.length);
    $('#pageNow').textContent = state.page;

    $$('#boardTable th[data-sort]').forEach(function (th) {
      th.classList.toggle('sorted', th.dataset.sort === state.sort);
      th.classList.toggle('desc', th.dataset.sort === state.sort && state.dir < 0);
    });
    $('#sortKey').value = state.sort;
    $('#sortDir').innerHTML = state.dir > 0 ? '<i class="fas fa-sort-amount-up-alt"></i> <span>오름차순</span>' : '<i class="fas fa-sort-amount-down"></i> <span>내림차순</span>';

    renderActive(rows.length);
    renderPagination(pages);
    renderRank(rows);
    renderStats(rows);
    if (inList()) $('#crumb').textContent = state.rarity === 'all' ? '전체' : state.rarity;
    if (inList()) $('#pageTitle').textContent = state.rarity === 'all' ? '캐릭터 도감' : state.rarity + ' 캐릭터';
  }

  function renderActive(total) {
    var pills = [];
    onKeys(state.target).forEach(function (k) { pills.push(['target', k, TNAME[k][1]]); });
    ['effect', 'ability', 'immune', 'atype'].forEach(function (g) {
      onKeys(state[g]).forEach(function (k) { pills.push([g, k, LABEL[k] + (g === 'immune' ? ' 무효' : '')]); });
    });
    var n = pills.length;
    $('#fActive').innerHTML = n ? pills.map(function (p) {
      return '<button class="f-pill" data-rm="' + p[0] + ':' + p[1] + '">' + esc(p[2]) + ' <i class="fas fa-times"></i></button>';
    }).join('') : '';
    ['#fCount', '#fabCount'].forEach(function (id) { var b = $(id); b.textContent = n; b.hidden = !n; });
    $('#sheetCount').textContent = fmt(total);
  }

  function renderPagination(pages) {
    var p = state.page, h = [];
    var a = function (n, label, cls) { return '<a data-p="' + n + '" class="' + (cls || '') + '">' + label + '</a>'; };
    h.push(a(1, '«', p === 1 ? 'disabled' : ''));
    h.push(a(Math.max(1, p - 1), '‹', p === 1 ? 'disabled' : ''));
    var s = Math.max(1, p - 4), e = Math.min(pages, s + 9); s = Math.max(1, e - 9);
    for (var i = s; i <= e; i++) h.push(a(i, i, i === p ? 'active' : ''));
    h.push(a(Math.min(pages, p + 1), '›', p === pages ? 'disabled' : ''));
    h.push(a(pages, '»', p === pages ? 'disabled' : ''));
    $('#pagination').innerHTML = h.join('');
  }

  function renderRank(rows) {
    var k = state.rank;
    var top = sortRows(rows.filter(function (r) { return r[k] != null; }).slice(), k, -1).slice(0, 10);
    $('#rankList').innerHTML = top.length ? top.map(function (r, i) {
      return '<li data-no="' + r.c.no + '" data-form="' + r.f.form + '"><span class="rk-num">' + (i + 1) + '</span>' +
        (r.f.img ? '<img class="rk-img" src="' + r.f.img + '" alt="">' : '') +
        '<span class="rk-name">' + esc(r.f.name) + '</span><span class="rk-val">' + fmt(r[k]) + '</span></li>';
    }).join('') : '<li class="d-none">데이터 없음</li>';
    $$('#rankTabs a').forEach(function (a) { a.classList.toggle('active', a.dataset.k === k); });
  }

  function renderStats(rows) {

    var forms = DATA.reduce(function (s, c) { return s + c.forms.length; }, 0);
    var tal = DATA.filter(function (c) { return c.forms.some(function (f) { return f.talents.length; }); }).length;
    var items = [['전체 캐릭터', DATA.length]].concat(RARITIES.map(function (x) { return [x, DATA.filter(function (c) { return c.rarity === x; }).length]; })).concat([['수록 형태 수', forms], ['본능 보유', tal], ['현재 검색 결과', rows.length], ['데이터 갱신일', '2026-12-11']]);
    $('#statList').innerHTML = items.map(function (x) { return '<li><span>' + x[0] + '</span><b>' + (typeof x[1] === 'number' ? fmt(x[1]) : x[1]) + '</b></li>'; }).join('');
  }

  /* ---------- 캐릭터 상세 팝업 (주소: #u/번호/형태) ---------- */
  var modalState = { c: null, idx: 0, custom: null };
  var cameFromList = false, modalKind = 'unit';
  function openShell() {
    document.body.classList.add('view-unit');
    $('#modal').classList.add('show'); $('#modalBack').classList.add('show');
    document.body.style.overflow = 'hidden';
  }
  // 적 상세 팝업 (주소: #e/번호)
  function showEnemy(id) {
    var E = window.NyanEnemy; if (!E || !E.has(id)) { location.hash = 'enemy'; return; }
    var same = modalKind === 'enemy' && E.current() === id;
    modalKind = 'enemy'; modalState.c = null;
    openShell(); E.draw(id);
    if (!same) $('#mBody').scrollTop = 0;
  }
  window.NyanApp = {
    openEnemy: function (id) { if (!modalOpen()) cameFromList = true; location.hash = 'e/' + id; },
    fit: fitIconLines,
    showEnemy: showEnemy
  };
  function modalOpen() { return document.body.classList.contains('view-unit'); }
  function openDetail(no, form) {
    var c = BYNO[no]; if (!c) return;
    if (!modalOpen()) cameFromList = true;
    var f = form ? form : c.forms[c.forms.length - 1].form;
    location.hash = 'u/' + no + '/' + f;
  }
  function showUnit(no, form) {
    var c = BYNO[no]; if (!c) { location.hash = 'all'; return; }
    var idx = c.forms.length - 1;
    c.forms.forEach(function (f, i) { if (f.form === +form) idx = i; });
    var same = modalKind === 'unit' && modalState.c === c;
    modalKind = 'unit';
    modalState = { c: c, idx: idx, custom: same && modalState.custom ? modalState.custom : levelFor(c) };
    openShell();
    drawDetail();
    if (!same) $('#mBody').scrollTop = 0;
  }
  function hideModal() {
    document.body.classList.remove('view-unit');
    $('#modal').classList.remove('show'); $('#modalBack').classList.remove('show');
    document.body.style.overflow = '';
  }
  function closeDetail() {
    if (!modalOpen()) return;
    if (cameFromList) history.back(); else location.hash = modalKind === 'enemy' ? 'enemy' : 'all';
  }
  // 타겟 속성 상대 배율 효과 (특효류는 표기하지 않음)
  // 보물(열매) 보너스는 빨간 적·떠있는 적·검은 적·천사·에이리언·좀비에만 적용, 고대종·악마·메탈·무속성은 기본 배율
  var TREASURE_TRAITS = { red: 1, floating: 1, black: 1, angel: 1, alien: 1, zombie: 1 };
  var EFF_VAL = {
    base:     { strong: [2, 1.5], resist: [4, 1], iresist: [6, 1], massive: [1, 3], imassive: [1, 5] },
    treasure: { strong: [2.5, 1.8], resist: [5, 1], iresist: [7, 1], massive: [1, 4], imassive: [1, 6] }
  };
  function hasTreasure(targets) { return (targets || []).some(function (t) { return TREASURE_TRAITS[t]; }); }
  function effLabel(key, targets) {
    var v = EFF_VAL[hasTreasure(targets) ? 'treasure' : 'base'][key]; if (!v) return '';
    if (key === 'strong') return '공격력 ×' + v[1] + ' · 받는 데미지 ×' + (1 / v[0]);
    if (key === 'resist' || key === 'iresist') return '받는 데미지 1/' + v[0];
    return '공격력 ×' + v[1];
  }
  var EFF_TEXT = [[/초 맷집이 좋다/, 'iresist'], [/맷집이 좋다/, 'resist'], [/엄청 강하다/, 'strong'], [/극 데미지/, 'imassive'], [/초 데미지/, 'massive']];
  function effMax(t, targets) {
    for (var i = 0; i < EFF_TEXT.length; i++) if (EFF_TEXT[i][0].test(t)) return effLabel(EFF_TEXT[i][1], targets);
    return '';
  }
  // 효과 적용 시 실질 배율: 체력 = 받는 데미지 감소의 역수, 공격력 = 데미지 배율 (여러 개면 가장 큰 것)
  function effMult(tags, targets) {
    var tb = EFF_VAL[hasTreasure(targets) ? 'treasure' : 'base'], hp = 1, atk = 1;
    Object.keys(tb).forEach(function (k) { if (tags[k]) { hp = Math.max(hp, tb[k][0]); atk = Math.max(atk, tb[k][1]); } });
    return { hp: hp, atk: atk };
  }
  // 1,000 (1,200) 형태: 효과 적용 수치를 괄호로
  function withEffKeep(v, up) {
    return fmtK(v) + (up > v ? '<small class="eff" title="본능 + 효과 최대 적용 (타겟 속성 상대)">(' + fmtK(up) + ')</small>'
      : '<small class="eff eff-none" aria-hidden="true">&nbsp;</small>');
  }
  function withEff(v, up) {
    return fmt(v) + (up > v ? '<small class="eff" title="본능 + 효과 최대 적용 (타겟 속성 상대)">(' + fmt(up) + ')</small>' : '');
  }
  // 본능 스탯 보너스 + 효과 최대 배율을 모두 적용한 수치
  function upStats(sT, tags, targets) {
    var m = effMult(tags, targets);
    return { hp: Math.floor(sT.hp * m.hp), atk: Math.floor(sT.atk * m.atk), dps: Math.floor(sT.dps * m.atk) };
  }
  function inList() { return !document.body.classList.contains('view-spirit') && !document.body.classList.contains('view-enemy'); }
  // 효과·능력 문장 → 아이콘 (위에서부터 먼저 맞는 것)
  var ABIL_ICON = [
    [/기본 체력 업/, 'hp'], [/기본 공격력 업/, 'attack'], [/코스트 할인/, 'cost'], [/이동 속도 업/, 'speed'],
    [/공격 빈도 업/, 'attackFrequency'], [/재생산 시간 단축/, 'cooldown'], [/생산 시간 단축/, 'shortenedCooldown'],
    [/드레인 무효/, 'immuneDrain'], [/냥콤보/, 'catCombo'], [/보스 충격파 무효/, 'fa:bolt'],
    [/특효/, function (t) { return /초생명체/.test(t) ? 'colossusSlayer' : /초현자/.test(t) ? 'sageSlayer' : 'behemothSlayer'; }],
    [/좀비 킬러/, 'zombieKiller'], [/마녀 킬러/, 'witchKiller'], [/사도 킬러/, 'evaAngelKiller'], [/메탈 킬러/, 'metalKiller'],
    [/파동 스톱퍼/, 'waveShield'], [/열파 카운터/, 'counterSurge'], [/베리어 브레이커/, 'barrierBreak'], [/쉴드 브레이커/, 'shieldPiercing'],
    [/머니 UP/, 'extraMoney'], [/영혼 공격/, 'soulstrike'], [/성 파괴/, 'baseDestroyer'], [/^소환/, 'summons'], [/^메탈 \(/, 'isMetal'],
    [/혼신의 일격/, 'savageBlow'], [/크리티컬/, 'critical'], [/살아남는다/, 'survive'],
    [/공격 무효/, 'dodge'],
    [/파동 데미지 무효/, 'immuneWave'], [/열파 데미지 무효/, 'immuneSurge'], [/폭파 데미지 무효/, 'immuneBlast'],
    [/멈춘다 무효/, 'immuneFreeze'], [/느리게 한다 무효/, 'immuneSlow'], [/날려버린다 무효/, 'immuneKnockback'],
    [/공격력 다운 무효/, 'immuneWeaken'], [/워프 무효/, 'immuneWarp'], [/저주 무효/, 'immuneCurse'], [/독 데미지 무효/, 'immuneToxic'],
    [/파동 데미지 내성/, 'waveResistance'], [/열파 데미지 내성/, 'surgeResistance'], [/멈춘다 내성/, 'freezeResistance'],
    [/느리게 한다 내성/, 'slowResistance'], [/날려버린다 내성/, 'knockbackResistance'], [/공격력 다운 내성/, 'weakenResistance'],
    [/워프 내성/, 'warpResistance'], [/저주 내성/, 'curseResistance'], [/독 데미지 내성/, 'toxicResistance'],
    [/소파동/, 'miniWave'], [/파동/, 'wave'], [/소열파/, 'miniSurge'], [/열파/, 'surge'], [/폭파/, 'blast'],
    [/초 맷집/, 'insanelyTough'], [/맷집/, 'resistant'], [/엄청 강하다/, 'strongAgainst'], [/극 데미지/, 'insaneDamage'], [/데미지/, 'massiveDamage'],
    [/멈추기|멈춘다/, 'freeze'], [/느리게/, 'slow'], [/날려버린다/, 'knockback'], [/공격력 다운|로 다운/, 'weaken'], [/저주/, 'curse'],
    [/공격 타겟 한정/, 'attackOnly'], [/이하일 때 공격력|공격력 업 강화|^공격력 업/, 'strengthen']
  ];
  function abilIcon(t) {
    var m = t.match(/^타겟 추가: (.+)$/);
    if (m) { for (var k in TNAME) if (TNAME[k][1] === m[1]) return 't_' + k; return ''; }
    for (var i = 0; i < ABIL_ICON.length; i++) if (ABIL_ICON[i][0].test(t)) return typeof ABIL_ICON[i][1] === 'function' ? ABIL_ICON[i][1](t) : ABIL_ICON[i][1];
    return '';
  }
  function listHtml(arr, targets) {
    if (!arr.length) return '<table class="bv-tbl bv-abil-t"><tbody><tr><td class="bv-none" colspan="3">효과 · 능력 없음</td></tr></tbody></table>';
    return '<table class="bv-tbl bv-abil-t"><tbody>' + arr.map(function (s) {
      var isTal = typeof s === 'object'; if (isTal) s = s.t;
      var m = s.match(/^(.*)\((NP\d+)\)$/);
      var body = m ? m[1] : s, ultra = /^\[초본능\] /.test(body);
      body = body.replace(/^\[초본능\] /, '');
      var mx = effMax(body, targets), ic = abilIcon(body);
      var kind = isTal ? (ultra ? '초본능' : '본능') : '기본';
      return '<tr' + (isTal ? ' class="tal"' : '') + '>' +
        '<td class="ab-ic">' + (!ic ? '<span class="ab-noic"></span>' : ic.indexOf('fa:') === 0 ? '<span class="ab-noic ab-fa"><i class="fas fa-' + ic.slice(3) + '"></i></span>' : '<img src="icons/' + ic + '.png" alt="">') + '</td>' +
        '<td class="ab-tx">' + esc(body) + (mx ? ' <span class="d-max">(최대 ' + mx + ')</span>' : '') + '</td>' +
        '<td class="ab-kind">' + kind + (m ? '<span class="np">(' + m[2] + ')</span>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  // 이전/다음: 지금 목록 순서 기준 (목록에 없으면 번호순)
  function neighbors(c) {
    var seq = current.length ? current.map(function (r) { return r.c; }) : DATA;
    var i = seq.indexOf(c);
    if (i < 0) { seq = c.spirit ? SPIRITS : DATA; i = seq.indexOf(c); }
    return { prev: i > 0 ? seq[i - 1] : null, next: i >= 0 && i < seq.length - 1 ? seq[i + 1] : null };
  }
  function drawDetail() {
    var c = modalState.c, f = c.forms[modalState.idx];
    var maxLv = maxLvOf(c), tg = targetsOf(f, true), bt = {};
    f.targets.forEach(function (t) { bt[t] = 1; });
    modalState.custom = Math.max(1, Math.min(maxLv, modalState.custom || levelFor(c)));
    $('#mTitle').textContent = c.no + '. ' + f.name;
    document.title = f.name + ' - 냥스탯';

    var head = '';

    var tabs = c.forms.length > 1 ? '<ul class="eb-tabs bv-forms">' + c.forms.map(function (x, i) {
      return '<li><a href="#u/' + c.no + '/' + x.form + '" class="' + (i === modalState.idx ? 'active' : '') + '">' + x.form + '단<span class="bv-fname"> ' + esc(x.name) + '</span></a></li>';
    }).join('') + '</ul>' : '';

    var trait = tg.length ? tg.map(function (t) {
      var d = TNAME[t]; if (!d) return '';
      return '<span class="bv-tr' + (bt[t] ? '' : ' tal') + '"><img src="icons/t_' + t + '.png" alt="">' + d[1] + '</span>';
    }).join('') : '<span class="bv-dim">없음</span>';
    var info = '<div class="bv-top"><div class="bv-img">' + imgTag(f) + '</div>' +
      '<table class="bv-tbl bv-kv"><tbody>' +
      '<tr><th>타겟 속성</th><td>' + trait + '</td></tr>' +
      '<tr><th>공격 타입</th><td>' + esc(f.attackType.join(', ') || '-') + '</td></tr>' +
      '<tr><th>유효 사거리</th><td>' + esc(f.effRange || '-') + '</td></tr>' +
      '<tr><th>설명</th><td class="bv-desc">' + esc(f.desc || '-') + '</td></tr>' +
      '</tbody></table></div>';

    var st = '<div class="bv-lv"><label for="dLvNum">레벨</label>' +
      '<div class="lv-step"><button type="button" class="lv-btn" id="dLvDec" data-step="-1" aria-label="레벨 내리기"><i class="fas fa-minus"></i></button>' +
      '<input type="number" id="dLvNum" min="1" max="' + maxLv + '" value="' + modalState.custom + '" inputmode="numeric" aria-label="레벨">' +
      '<button type="button" class="lv-btn" id="dLvInc" data-step="1" aria-label="레벨 올리기"><i class="fas fa-plus"></i></button></div>' +
      '<span class="bv-lvmax">/ ' + maxLv + '</span></div>' +
      '<div id="dLvStats"></div>';

    var abil = listHtml(f.effects.concat(f.abilities).concat(f.talents.map(function (t) { return { t: t, tal: 1 }; })), tg);

    var nb = neighbors(c);
    var nav = '<ul class="bv-nav">' +
      '<li><span class="bv-navl"><i class="fas fa-chevron-up"></i> 이전</span>' + (nb.prev ? '<a href="#u/' + nb.prev.no + '/' + nb.prev.forms[nb.prev.forms.length - 1].form + '">' + nb.prev.no + '. ' + esc(nb.prev.forms[nb.prev.forms.length - 1].name) + '</a>' : '<span class="bv-dim">없음</span>') + '</li>' +
      '<li><span class="bv-navl"><i class="fas fa-chevron-down"></i> 다음</span>' + (nb.next ? '<a href="#u/' + nb.next.no + '/' + nb.next.forms[nb.next.forms.length - 1].form + '">' + nb.next.no + '. ' + esc(nb.next.forms[nb.next.forms.length - 1].name) + '</a>' : '<span class="bv-dim">없음</span>') + '</li></ul>';
    var src = c.src === 'bcdb'
      ? '<a href="https://battlecats-db.com/unit/' + String(+c.no - 1).padStart(4, '0') + '.html" target="_blank" rel="noopener">にゃんこ大戦争DB</a>'
      : '<a href="https://battlecats-db.com/unit/' + String(+c.no - 1).padStart(4, '0') + '.html" target="_blank" rel="noopener">にゃんこ大戦争DB</a> · <a href="https://battlecatsstats.com/kr/unit/' + c.no + '/' + (f.form - 1) + '" target="_blank" rel="noopener">Battle Cats Stats</a>';
    var foot = '<div class="bv-foot"><button type="button" class="btn-e btn-e-md btn-e-dark" id="bvList"><i class="fas fa-list"></i> 목록</button>' +
      '<span class="bv-src">출처 ' + src + '</span></div>';

    $('#unitView').innerHTML = '<article class="bv">' + head + tabs + info + st + abil + nav + foot + '</article>';
    drawLvStats();
  }
  // 프레임 → "0.37초 / 0.63초 (11F / 19F)"
  function frSec(arr) {
    if (!arr.length) return '-';
    return arr.map(function (x) { return (x / 30).toFixed(2) + '초'; }).join(' / ') + ' <small>(' + arr.map(function (x) { return fmt(x) + 'F'; }).join(' / ') + ')</small>';
  }
  function drawLvStats() {
    var c = modalState.c, f = c.forms[modalState.idx];
    var lv = modalState.custom, s0 = calcAt(c, f, lv, false), s = calcAt(c, f, lv, true), mx = maxLvOf(c);
    var up = upStats(s, tagsOf(f, true), targetsOf(f, true));
    var multi = s.hits.length > 1;
    $('#dLvDec').disabled = lv <= 1; $('#dLvInc').disabled = lv >= mx;
    var row = function (pairs) { return '<tr>' + pairs.map(function (x) { return '<th>' + x[0] + '</th><td>' + x[1] + '</td>'; }).join('') + '</tr>'; };
    $('#dLvStats').innerHTML =
      '<table class="bv-tbl bv-grid bv-main"><thead><tr><th>체력</th><th>공격력' + (multi ? ' (합계)' : '') + '</th><th>DPS</th></tr></thead><tbody><tr>' +
      '<td>' + withEff(s0.hp, up.hp) + '</td>' +
      '<td>' + withEff(s0.atk, up.atk) + (multi ? '<div class="bv-hits">' + s0.hits.map(fmt).join(' / ') + '</div>' : '') + '</td>' +
      '<td>' + withEff(s0.dps, up.dps) + '</td></tr></tbody></table>' +
      '<table class="bv-tbl bv-kv bv-kv2"><tbody>' +
      row([['코스트', fmt(s.cost) + '원'], ['재생산', cdSec(s.cd) + ' <small>(' + fmt(s.cd) + 'F)</small>']]) +
      row([['사거리', fmt(s.range)], ['이동속도', fmt(s.speed)]]) +
      row([['공격 간격', (s.freq / 30).toFixed(2) + '초 <small>(' + fmt(s.freq) + 'F)</small>'], ['히트백', fmt(s.kb) + '회']]) +
      row([['선딜', frSec(s.foreswing.filter(function (x) { return x != null; }))], ['후딜', s.backswing != null ? frSec([s.backswing]) : '-']]) +
      '</tbody></table>';
  }

  /* ---------- 칩 생성 ---------- */
  function buildChips() {
    var tg = $('.f-chips[data-group="target"]');
    tg.innerHTML = TARGETS.map(function (t) {
      return '<button class="chip" data-g="target" data-k="' + t[0] + '"><img class="ci" src="icons/t_' + t[0] + '.png" alt="">' + t[1] + ' <span class="n"></span></button>';
    }).join('');
    Object.keys(GROUPS).forEach(function (g) {
      // 공식 아이콘이 있는 항목만 칩으로
      $('.f-chips[data-group="' + g + '"]').innerHTML = GROUPS[g].filter(function (d) { return ICON[d[0]]; }).map(function (d) {
        return '<button class="chip" data-g="' + g + '" data-k="' + d[0] + '">' + (ICON[d[0]] ? '<img class="ci" src="icons/' + ICON[d[0]] + '.png" alt="">' : '') + d[1] + ' <span class="n"></span></button>';
      }).join('');
    });
    if ($('#gnbTargets')) $('#gnbTargets').innerHTML = TARGETS.map(function (t) { return '<a href="#" data-gt="' + t[0] + '">' + t[1] + '</a>'; }).join('');
    if ($('#gnbAbil')) $('#gnbAbil').innerHTML = [['effect', 'massive'], ['effect', 'strong'], ['effect', 'resist'], ['effect', 'freeze'], ['effect', 'slow'], ['effect', 'kb'], ['ability', 'crit'], ['ability', 'wave'], ['ability', 'survive'], ['immune', 'i_wave']]
      .map(function (x) { return '<a href="#" data-ga="' + x[0] + ':' + x[1] + '">' + LABEL[x[1]] + (x[0] === 'immune' ? ' 무효' : '') + '</a>'; }).join('');
  }

  function resetFilters() {
    state.target = {}; state.effect = {}; state.ability = {}; state.immune = {}; state.atype = {};
    state.targetMode = 'any'; state.q = ''; state.form = 'last';
    state.sort = 'id'; state.dir = 1; state.page = 1;
    $('#searchInput').value = ''; $('#mSearch').value = '';
    $$('#targetMode button').forEach(function (b) { b.classList.toggle('on', b.dataset.m === 'any'); });
  }

  function setQuery(v) {
    state.q = v.trim(); state.page = 1;
    $('#searchInput').value = v; $('#mSearch').value = v;
    render();
  }

  /* ---------- 이벤트 ---------- */
  function bind() {
    document.addEventListener('click', function (e) {
      var rm = e.target.closest('[data-rm]');
      if (rm) { var pr = rm.dataset.rm.split(':'); state[pr[0]][pr[1]] = false; state.page = 1; render(); return; }
      var t = e.target.closest('.chip[data-k]');
      if (t) { var g = t.dataset.g, k = t.dataset.k; state[g][k] = !state[g][k]; state.page = 1; render(); return; }
      var so = e.target.closest('[data-open]');
      if (so) { openDetail(so.dataset.open); return; }
      var tr = e.target.closest('#boardBody tr, #rankList li[data-no], #spBody tr');
      if (tr) { openDetail(tr.dataset.no, tr.dataset.form); return; }
      // 정령 페이지에서 목록용 메뉴를 누르면 목록으로 돌아감
      if (!inList() && e.target.closest('[data-quick],[data-gt],[data-ga]')) {
        cameFromList = false;
        history.replaceState(null, '', '#all'); showView('list'); document.title = '냥스탯 - 냥코 대전쟁 캐릭터 DB';
      }
      var pg = e.target.closest('#pagination a');
      if (pg) { state.page = +pg.dataset.p; render(); window.scrollTo({ top: $('.list-head-title').offsetTop - 10 }); return; }
      var th = e.target.closest('#boardTable th[data-sort]');
      if (th) {
        var k2 = th.dataset.sort;
        if (state.sort === k2) state.dir *= -1; else { state.sort = k2; state.dir = (k2 === 'id' || k2 === 'name' || k2 === 'cost' || k2 === 'cd') ? 1 : -1; }
        state.page = 1; render(); return;
      }
      var rk = e.target.closest('#rankTabs a');
      if (rk) { e.preventDefault(); state.rank = rk.dataset.k; render(); return; }
      if (e.target.closest('#bvList')) { closeDetail(); return; }
      var el = e.target.closest('#unitView a[href^="#e/"]');
      if (el) { e.preventDefault(); history.replaceState(null, '', el.getAttribute('href')); showEnemy(el.getAttribute('href').slice(3)); return; }
      var ul = e.target.closest('#unitView a[href^="#u/"]');
      if (ul) { e.preventDefault(); history.replaceState(null, '', ul.getAttribute('href')); var m = ul.getAttribute('href').match(/^#u\/(\d+)\/(\d+)$/); if (m) showUnit(m[1], m[2]); return; }
      var tm = e.target.closest('#targetMode button');
      if (tm) { state.targetMode = tm.dataset.m; $$('#targetMode button').forEach(function (b) { b.classList.toggle('on', b === tm); }); render(); return; }
      var rs = e.target.closest('[data-reset]');
      if (rs) { e.preventDefault(); resetFilters(); render(); return; }
      var q = e.target.closest('[data-quick]');
      if (q) {
        e.preventDefault(); closeOc();
        state.sort = q.dataset.quick; state.dir = q.dataset.quick === 'cost' ? 1 : -1; state.page = 1; render();
        window.scrollTo({ top: $('.list-head-title').offsetTop - 10 }); return;
      }
      var gt = e.target.closest('[data-gt]');
      if (gt) { e.preventDefault(); state.target = {}; state.target[gt.dataset.gt] = true; state.page = 1; render(); return; }
      var ga = e.target.closest('[data-ga]');
      if (ga) { e.preventDefault(); var p = ga.dataset.ga.split(':'); state[p[0]] = {}; state[p[0]][p[1]] = true; state.page = 1; render(); return; }
    });

    // 필터 접기/펼치기 (PC) · 바텀 시트 (모바일)
    var isMobile = function () { return matchMedia('(max-width:767px)').matches; };
    function openSheet() { document.body.classList.add('sheet-open'); }
    function closeSheet() { document.body.classList.remove('sheet-open'); }
    window.closeSheet = closeSheet;
    $('#filterToggle').addEventListener('click', function () {
      if (isMobile()) { openSheet(); return; }
      var box = $('#filterBox'), open = box.classList.toggle('collapsed') === false;
      this.setAttribute('aria-expanded', open);
      try { localStorage.setItem('nyanstat.filterOpen', open ? '1' : '0'); } catch (e) {}
    });
    try { if (localStorage.getItem('nyanstat.filterOpen') === '1' && !isMobile()) { $('#filterBox').classList.remove('collapsed'); $('#filterToggle').setAttribute('aria-expanded', 'true'); } } catch (e) {}
    $('#mFilterFab').addEventListener('click', openSheet);
    $('#spSort').addEventListener('change', function () { spSort = this.value; renderSpirits(); });
    $('#sheetClose').addEventListener('click', closeSheet);
    $('#sheetBack').addEventListener('click', closeSheet);
    $('#sheetApply').addEventListener('click', function () { closeSheet(); window.scrollTo({ top: $('.list-head-title').offsetTop - 10 }); });

    $('#sortKey').addEventListener('change', function () {
      state.sort = this.value; state.dir = (state.sort === 'id' || state.sort === 'name' || state.sort === 'cost' || state.sort === 'cd') ? 1 : -1; state.page = 1; render();
    });
    $('#sortUp').addEventListener('change', function () { state.sortUp = this.checked; state.page = 1; render(); });
    $('#sortDir').addEventListener('click', function () { state.dir *= -1; render(); });
    // 상세 창 레벨 스텝퍼: 스탯 부분만 다시 그림
    function setLv(v, writeBack) {
      var c = modalState.c; if (!c) return;
      v = Math.max(1, Math.min(maxLvOf(c), Math.floor(v)));
      if (v !== modalState.custom) { modalState.custom = v; drawLvStats(); }
      if (writeBack) $('#dLvNum').value = v;
    }
    document.addEventListener('input', function (e) {
      if (e.target.id !== 'dLvNum') return;
      var v = Math.floor(+e.target.value || 0);
      if (v) setLv(v, false);
    });
    document.addEventListener('change', function (e) {
      if (e.target.id === 'dLvNum') setLv(+e.target.value || modalState.custom, true);
    });
    var lvHold = null;
    function lvStop() { if (lvHold) { clearTimeout(lvHold.t); clearInterval(lvHold.i); lvHold = null; } }
    function lvStep(btn) {
      if (btn.dataset.for === 'mag') window.NyanEnemy.step(+btn.dataset.step);
      else setLv(modalState.custom + (+btn.dataset.step), true);
      if (btn.disabled) lvStop();
    }
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.lv-btn'); if (!b || b.disabled || e.button > 0) return;
      e.preventDefault(); lvStop(); lvStep(b);
      lvHold = { t: setTimeout(function () { lvHold.i = setInterval(function () { lvStep(b); }, 60); }, 400) };
    });
    document.addEventListener('pointerup', lvStop); document.addEventListener('pointercancel', lvStop); window.addEventListener('blur', lvStop);
    document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('.lv-btn')) e.preventDefault(); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.lv-btn'); if (!b) return;
      if (e.detail === 0 && !b.disabled) lvStep(b); // 키보드(Enter·Space)로 누른 경우
    });
    $('#searchInput').addEventListener('input', function () { setQuery(this.value); });
    $('#mSearch').addEventListener('input', function () {
      if (document.body.classList.contains('view-enemy')) window.NyanEnemy.setQuery(this.value); else setQuery(this.value);
    });

    // 해시 라우팅 (등급 탭)
    function route() {
      var h = location.hash.replace('#', '');
      var map = RHASH;
      var um = h.match(/^u\/(\d+)(?:\/(\d+))?$/);
      if (um) { closeOc(); showUnit(um[1], um[2]); return; }
      var em = h.match(/^e\/(\d+)$/);
      if (em) { closeOc(); if (!modalOpen()) { showView('enemy'); } showEnemy(em[1]); return; }
      var wasUnit = modalOpen();
      if (wasUnit) hideModal();
      document.title = '냥스탯 - 냥코 대전쟁 캐릭터 DB';
      var keep = wasUnit && cameFromList;
      cameFromList = false;
      if (h === 'spirit') { if (!keep) showView('spirit'); closeOc(); return; }
      if (h === 'enemy') { if (!keep || !document.body.classList.contains('view-enemy')) showView('enemy'); closeOc(); return; }
      if (keep && inList() && (!map[h] || state.rarity === map[h])) return;
      showView('list');
      if (map[h]) { state.rarity = map[h]; state.page = 1; }
      closeOc(); render();
    }
    window.addEventListener('hashchange', route);
    if (location.hash) route();

    // 모달
    $('#mClose').addEventListener('click', closeDetail);
    $('#modalBack').addEventListener('click', closeDetail);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDetail(); closeSearch(); closeOc(); closeSheet(); } });

    // 검색 오버레이
    function closeSearch() { $('#searchOverlay').classList.remove('show'); }
    $('#openSearch').addEventListener('click', function (e) { e.preventDefault(); $('#searchOverlay').classList.add('show'); $('#overlayInput').value = state.q; setTimeout(function () { $('#overlayInput').focus(); }, 30); });
    $('#closeSearch').addEventListener('click', closeSearch);
    $('#overlayInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var en = document.body.classList.contains('view-enemy');
        if (en) window.NyanEnemy.setQuery(this.value); else setQuery(this.value);
        closeSearch(); window.scrollTo({ top: $(en ? '#eListHead' : '.list-head-title').offsetTop - 10 });
      }
    });

    // offcanvas
    function closeOc() { $('#offcanvas').classList.remove('show'); $('#ocBack').classList.remove('show'); }
    window.closeOc = closeOc;
    $('#mMenuBtn').addEventListener('click', function () { $('#offcanvas').classList.add('show'); $('#ocBack').classList.add('show'); });
    $('#ocClose').addEventListener('click', closeOc);
    $('#ocBack').addEventListener('click', closeOc);
    $$('.oc-toggle').forEach(function (t) {
      t.addEventListener('click', function () { var it = t.parentNode; it.classList.toggle('open'); t.textContent = it.classList.contains('open') ? '−' : '+'; it.querySelector('.oc-sub').style.display = it.classList.contains('open') ? '' : 'none'; });
    });

    $('#aboutLink').addEventListener('click', function (e) {
      e.preventDefault();
      alert('냥스탯은 냥코 대전쟁 비공식 캐릭터 DB입니다.\n\n· 데이터: にゃんこ大戦争DB (battlecats-db.com) 아군 데이터 + Battle Cats Stats (battlecatsstats.com) 한국판 데이터, 2026-12-11 갱신\n· 한국판에 있는 캐릭터·적만 수록합니다.\n· 스탯 기준: 보물 올금, 세계편 2장 이후 코스트, 재생산 연구력 최대\n· DPS는 확률 능력(크리티컬·파동 등)을 제외한 기본 수치입니다.');
    });

    // 맨 위로 + 진행률
    var ring = $('#progRing'), C = 131.95;
    function onScroll() {
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, scrollY / max) : 0;
      ring.style.strokeDashoffset = C * (1 - p);
      $('#progPct').textContent = Math.round(p * 100) + '%';
      $('#backTop').classList.toggle('show', scrollY > 200);
      var fbox = document.body.classList.contains('view-enemy') ? $('#eFilterBox') : $('#filterBox');
      $('#mFilterFab').classList.toggle('show', !!fbox && fbox.offsetParent !== null && scrollY > fbox.offsetTop + 60);
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    $('#backTop').addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: 0 }); });
  }
  function closeOc() { if (window.closeOc) window.closeOc(); }

  // 공지 롤링
  function roll() {
    var ul = $('#noticeRoll'), n = ul.children.length, i = 0;
    setInterval(function () { i = (i + 1) % n; ul.style.transform = 'translateY(' + (-50 * i) + 'px)'; }, 3000);
  }

  buildChips();
  bind();
  $('#topCount').textContent = DATA.length;
  $('#nCount').textContent = DATA.length;
  render();
  roll();
})();
