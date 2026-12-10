/* 냥스탯 적 캐릭터 도감: 목록(#enemy)과 상세 팝업(#e/번호). 팝업 열고 닫기·주소 처리는 app.js가 맡음 */
(function () {
  'use strict';
  var DATA = window.NYAN_ENEMY || [];
  var BYNO = {}; DATA.forEach(function (e) { BYNO[e.no] = e; });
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
  var sec = function (f, d) { return (f / 30).toFixed(d == null ? 2 : d) + '초'; };

  // 속성: [키, 이름, 아이콘 파일(icons/), 탭에 묶일 키]
  var ATTRS = [
    ['traitless', '무속성', 't_traitless'], ['red', '빨간 적', 't_red'], ['floating', '떠있는 적', 't_floating'], ['black', '검은 적', 't_black'],
    ['metal', '메탈', 't_metal'], ['angel', '천사', 't_angel'], ['alien', '에이리언', 't_alien'], ['starred', '별 에이리언', 't_alien'],
    ['zombie', '좀비', 't_zombie'], ['relic', '고대종', 't_relic'], ['aku', '악마', 't_aku'], ['behemoth', '초수', 't_behemoth'],
    ['sage', '초현자', 't_sage'], ['colossus', '초생명체', 't_colossus'], ['supervillain', '괴인', 't_supervillain'],
    ['witch', '마녀', 't_witch'], ['eva', '사도', 't_evaAngel'], ['castle', '성', '']
  ];
  var AN = {}; ATTRS.forEach(function (a) { AN[a[0]] = a; });
  var TABS = [['all', '전체'], ['traitless', '무속성'], ['red', '빨간 적'], ['floating', '떠있는 적'], ['black', '검은 적'], ['metal', '메탈'],
    ['angel', '천사'], ['alien', '에이리언'], ['zombie', '좀비'], ['relic', '고대종'], ['aku', '악마'], ['etc', '기타']];
  var MAIN = { traitless: 1, red: 1, floating: 1, black: 1, metal: 1, angel: 1, alien: 1, zombie: 1, relic: 1, aku: 1 };
  function inTab(e, t) {
    if (t === 'all') return true;
    if (t === 'alien') return e.attrs.indexOf('alien') >= 0 || e.attrs.indexOf('starred') >= 0;
    if (t === 'etc') return e.attrs.some(function (a) { return !MAIN[a] && a !== 'starred'; });
    return e.attrs.indexOf(t) >= 0;
  }

  // 목록·정렬에 쓰는 값 (배율 100%)
  DATA.forEach(function (e) {
    e.atk = e.atks.reduce(function (a, b) { return a + b; }, 0);
    e.dps = e.canAtk && e.freq ? Math.floor(e.atk / (e.freq / 30)) : 0;
    e.search = [e.name, e.jp, e.no].join(' ').toLowerCase();
  });

  // 상세 필터: [키, 이름, 아이콘(icons/), 조건]. 고른 조건은 모두 만족해야 함(AND)
  var has = function (ic) { return function (e) { return !!e.abilSet[ic]; }; };
  var imm = function (w) { return function (e) { return !!e.imm[w]; }; };
  var FILTERS = {
    ability: [['kb', '넉백', 'knockback', has('knockback')], ['freeze', '멈춤', 'freeze', has('freeze')], ['slow', '느리게', 'slow', has('slow')],
      ['weaken', '공격력 다운', 'weaken', has('weaken')], ['curse', '저주', 'curse', has('curse')], ['toxic', '독', 'toxic', has('toxic')],
      ['warp', '워프', 'warp', has('warp')], ['crit', '크리티컬', 'critical', has('critical')], ['savage', '혼신의 일격', 'savageBlow', has('savageBlow')],
      ['wave', '파동', 'wave', has('wave')], ['miniwave', '소파동', 'miniWave', has('miniWave')], ['surge', '열파', 'surge', has('surge')],
      ['minisurge', '소열파', 'miniSurge', has('miniSurge')], ['deathsurge', '데스 열파', 'deathSurge', has('deathSurge')],
      ['blast', '폭파', 'blast', has('blast')], ['base', '성 파괴', 'baseDestroyer', has('baseDestroyer')], ['delay', '재생산 지연', 'cooldown', has('cooldown')]],
    special: [['strengthen', '공격력 업', 'strengthen', has('strengthen')], ['survive', '살아남기', 'survive', has('survive')],
      ['revive', '부활', 'revive', has('revive')], ['burrow', '땅속 이동', 'burrow', has('burrow')], ['barrier', '베리어', 'barrier', has('barrier')],
      ['akushield', '악마 쉴드', 'akuShield', has('akuShield')], ['counter', '열파 카운터', 'counterSurge', has('counterSurge')], ['dodge', '공격 무효', 'dodge', has('dodge')]],
    immune: [['i_wave', '파동', 'immuneWave', imm('파동')], ['i_surge', '열파', 'immuneSurge', imm('열파')], ['i_kb', '넉백', 'immuneKnockback', imm('날려버린다')],
      ['i_freeze', '멈춤', 'immuneFreeze', imm('멈춘다')], ['i_slow', '느리게', 'immuneSlow', imm('느리게 한다')], ['i_weaken', '공격력 다운', 'immuneWeaken', imm('공격력 다운')],
      ['i_warp', '워프', 'immuneWarp', imm('워프')], ['i_blast', '폭파', 'immuneBlast', imm('폭파')], ['i_acurse', '고대의 저주', 'immuneCurse', imm('고대의 저주')]],
    atype: [['single', '단일 공격', 'singleAttack', function (e) { return e.canAtk && !e.area; }], ['area', '범위 공격', 'areaAttack', function (e) { return e.canAtk && !!e.area; }],
      ['ld', '원거리', 'longDistance', has('longDistance')], ['omni', '전방위', 'omniStrike', has('omniStrike')]]
  };
  var FBYKEY = {};
  Object.keys(FILTERS).forEach(function (g) { FILTERS[g].forEach(function (d) { FBYKEY[d[0]] = { g: g, d: d }; }); });
  DATA.forEach(function (e) {
    e.abilSet = {}; e.imm = {};
    e.abil.forEach(function (x) {
      e.abilSet[x[0]] = true;
      if (/^immune/.test(x[0])) x[1].replace(/^무효:\s*/, '').split(' · ').forEach(function (w) { e.imm[w.trim()] = true; });
    });
  });
  var picked = {};   // 고른 필터 키
  function onKeys() { return Object.keys(picked).filter(function (k) { return picked[k]; }); }
  function passAll(e, keys) { for (var i = 0; i < keys.length; i++) if (!FBYKEY[keys[i]].d[3](e)) return false; return true; }

  var state = { tab: 'all', q: '', sort: 'id', dir: 1, page: 1 };
  var current = DATA.slice();

  function imgTag(e) {
    return e.img ? '<img src="' + e.img + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<span class="e-noimg">?</span>';
  }
  function attrIcons(e) {
    return e.attrs.map(function (k) {
      var a = AN[k]; if (!a) return '';
      return a[2] ? '<img class="ui" src="icons/' + a[2] + '.png" alt="' + a[1] + '" title="' + a[1] + '" loading="lazy">' : '<span class="tag">' + a[1] + '</span>';
    }).join('');
  }
  function abilIcons(e) {
    return e.abil.map(function (x) {
      return x[0] ? '<img class="ui" src="icons/' + x[0] + '.png" alt="" title="' + esc(x[1]) + '" loading="lazy">' : '';
    }).join('');
  }
  function atkType(e) {
    if (!e.canAtk) return '공격하지 않음';
    var t = [e.area ? '범위 공격' : '단일 공격'];
    if (e.tags.indexOf('ld') >= 0) t.push('원거리');
    if (e.tags.indexOf('omni') >= 0) t.push('전방위');
    if (e.atks.length > 1) t.push(e.atks.length + '연속 공격');
    if (e.tags.indexOf('once') >= 0) t.push('1회 공격');
    return t.join(' · ');
  }

  /* ---------- 목록 ---------- */
  var SORTV = {
    id: function (e) { return +e.no; }, name: function (e) { return e.name; }, hp: function (e) { return e.hp; },
    atk: function (e) { return e.canAtk ? e.atk : -1; }, dps: function (e) { return e.dps; }, range: function (e) { return e.range; },
    speed: function (e) { return e.speed; }, freq: function (e) { return e.canAtk ? e.freq : 1e9; }, money: function (e) { return e.money; },
    kb: function (e) { return e.kb; }
  };
  var DESC_FIRST = { hp: 1, atk: 1, dps: 1, range: 1, speed: 1, money: 1, kb: 1 };

  function render() {
    var q = state.q.trim().toLowerCase();
    var base = DATA.filter(function (e) { return !q || e.search.indexOf(q) >= 0; });
    var keys = onKeys();
    $$('#eTabs a[data-t]').forEach(function (a) {
      var k = a.dataset.t, n = base.filter(function (e) { return inTab(e, k) && passAll(e, keys); }).length;
      var label = a.dataset.label || (a.dataset.label = a.textContent);
      var html = label + '<span class="cnt">' + n + '</span>';
      if (a.innerHTML !== html) a.innerHTML = html;
      a.classList.toggle('active', k === state.tab);
    });
    var rows = base.filter(function (e) { return inTab(e, state.tab) && passAll(e, keys); });
    renderFilters(rows);
    var f = SORTV[state.sort], d = state.dir;
    rows.sort(function (a, b) {
      var x = f(a), y = f(b);
      var c = typeof x === 'string' ? x.localeCompare(y, 'ko') : x - y;
      return c * d || (+a.no - +b.no);
    });
    current = rows;
    var pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    var slice = rows.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE);
    $('#eTotal').textContent = fmt(rows.length);
    $('#ePageNow').textContent = state.page;
    $$('#enemyTable th[data-sort]').forEach(function (th) {
      th.classList.toggle('sorted', th.dataset.sort === state.sort);
      th.classList.toggle('desc', th.dataset.sort === state.sort && state.dir < 0);
    });
    var pad = '<small class="eff eff-none" aria-hidden="true">&nbsp;</small>';
    var cell = function (key, val, cls, label) {
      return '<td class="' + cls + (state.sort === key ? ' hl' : '') + (val === '-' ? ' dim' : '') + '" data-l="' + label + '">' + val + pad + '</td>';
    };
    $('#enemyBody').innerHTML = slice.map(function (e) {
      return '<tr data-e="' + e.no + '">' +
        '<td class="no">' + e.no + '</td>' +
        '<td class="name-cell"><div class="unit"><div class="unit-img">' + imgTag(e) + '</div><div class="unit-info">' +
        '<div class="unit-name">' + esc(e.name) + (e.jponly ? '<span class="e-jp">일본판</span>' : '') + '</div>' +
        '<div class="unit-tags unit-icons"><div class="ui-line">' + attrIcons(e) + '</div><div class="ui-line">' + abilIcons(e) + '</div></div></div></div></td>' +
        cell('hp', fmtK(e.hp), 'num', '체력') +
        cell('atk', e.canAtk ? fmtK(e.atk) : '-', 'num', '공격력') +
        cell('dps', e.canAtk ? fmtK(e.dps) : '-', 'num', 'DPS') +
        cell('range', e.canAtk ? fmtK(e.range) : '-', 'sm', '사거리') +
        cell('speed', fmtK(e.speed), 'sm', '이속') +
        cell('freq', e.canAtk ? sec(e.freq, 1) : '-', 'sm', '공격 간격') +
        cell('money', fmtK(e.money), 'sm', '머니') +
        cell('kb', fmtK(e.kb), 'sm', 'KB') + '</tr>';
    }).join('');
    $('#eEmpty').hidden = rows.length > 0;
    pager(pages);
    if (window.NyanApp && window.NyanApp.fit) window.NyanApp.fit($('#enemyBody'));
    centerTab();
    renderSide(base);
  }
  function pager(pages) {
    var p = state.page, h = [];
    var a = function (n, label, cls) { return '<a data-p="' + n + '" class="' + (cls || '') + '">' + label + '</a>'; };
    h.push(a(1, '«', p === 1 ? 'disabled' : ''));
    h.push(a(Math.max(1, p - 1), '‹', p === 1 ? 'disabled' : ''));
    var s = Math.max(1, p - 4), e = Math.min(pages, s + 9); s = Math.max(1, e - 9);
    for (var i = s; i <= e; i++) h.push(a(i, i, i === p ? 'active' : ''));
    h.push(a(Math.min(pages, p + 1), '›', p === pages ? 'disabled' : ''));
    h.push(a(pages, '»', p === pages ? 'disabled' : ''));
    $('#ePagination').innerHTML = h.join('');
  }
  // 모바일: 속성 탭 줄에서 고른 탭을 가운데로
  var centered = null;
  function centerTab() {
    if (centered === state.tab) return;
    var ul = $('#eTabs'), a = ul && ul.querySelector('a.active');
    if (!a || ul.scrollWidth <= ul.clientWidth) return;
    var li = a.parentNode, first = centered === null; centered = state.tab;
    var x = ul.scrollLeft + li.getBoundingClientRect().left - ul.getBoundingClientRect().left - ul.clientLeft - (ul.clientWidth - li.offsetWidth) / 2;
    ul.scrollTo({ left: Math.max(0, Math.min(x, ul.scrollWidth - ul.clientWidth)), behavior: first ? 'auto' : 'smooth' });
  }
  // 사이드: 적 랭킹 TOP 10 · 통계
  var rankKey = 'hp';
  function renderSide(base) {
    var arr = base.filter(function (e) { return inTab(e, state.tab); }).slice();
    var v = SORTV[rankKey];
    arr.sort(function (a, b) { return v(b) - v(a); });
    $('#eRankList').innerHTML = arr.slice(0, 10).map(function (e, i) {
      var val = rankKey === 'hp' ? e.hp : rankKey === 'atk' ? e.atk : e.dps;
      return '<li data-e="' + e.no + '"><span class="rk-num">' + (i + 1) + '</span>' +
        (e.img ? '<img class="rk-img" src="' + e.img + '" alt="">' : '') +
        '<span class="rk-name">' + esc(e.name) + '</span><span class="rk-val">' + fmt(val) + '</span></li>';
    }).join('');
    var cnt = function (k) { return DATA.filter(function (e) { return inTab(e, k); }).length; };
    $('#eStatList').innerHTML = [['전체 적', DATA.length], 
      ['악마', cnt('aku')], ['고대종', cnt('relic')], ['메탈', cnt('metal')], ['데이터 갱신일', '2026-12-11']].map(function (r) {
      return '<li><span>' + r[0] + '</span><b>' + (typeof r[1] === 'number' ? fmt(r[1]) : r[1]) + '</b></li>';
    }).join('');
  }

  /* ---------- 상세 팝업 ---------- */
  var cur = null, mag = 100;
  var MAG_MAX = 100000;
  function neighbors(e) {
    var seq = current.length ? current : DATA, i = seq.indexOf(e);
    if (i < 0) { seq = DATA; i = seq.indexOf(e); }
    return { prev: i > 0 ? seq[i - 1] : null, next: i >= 0 && i < seq.length - 1 ? seq[i + 1] : null };
  }
  function draw(no) {
    var e = BYNO[no]; if (cur !== e) mag = 100; cur = e;
    $('#mTitle').textContent = e.no + '. ' + e.name;
    document.title = e.name + ' (적) - 냥스탯';
    var attrs = e.attrs.map(function (k) {
      var a = AN[k]; if (!a) return '';
      return '<span class="bv-tr">' + (a[2] ? '<img src="icons/' + a[2] + '.png" alt="">' : '') + a[1] + '</span>';
    }).join('') || '<span class="bv-dim">없음</span>';
    var info = '<div class="bv-top"><div class="bv-img">' + imgTag(e) + '</div>' +
      '<table class="bv-tbl bv-kv"><tbody>' +
      '<tr><th>속성</th><td>' + attrs + '</td></tr>' +
      '<tr><th>공격 타입</th><td>' + esc(atkType(e)) + '</td></tr>' +
      '<tr><th>격파 머니</th><td>' + fmt(e.money) + '원</td></tr>' +
      '<tr><th>설명</th><td class="bv-desc">' + (e.desc ? esc(e.desc) : e.jponly ? '<span class="bv-dim">한국판 미출시 · 이름은 비공식 번역 (' + esc(e.jp) + ')</span>' : '-') + '</td></tr>' +
      '</tbody></table></div>';
    var st = '<div class="bv-lv"><label for="eMagNum">배율</label>' +
      '<div class="lv-step"><button type="button" class="lv-btn" id="eMagDec" data-for="mag" data-step="-100" aria-label="배율 내리기"><i class="fas fa-minus"></i></button>' +
      '<input type="number" id="eMagNum" min="1" max="' + MAG_MAX + '" value="' + mag + '" inputmode="numeric" aria-label="배율 (%)">' +
      '<button type="button" class="lv-btn" id="eMagInc" data-for="mag" data-step="100" aria-label="배율 올리기"><i class="fas fa-plus"></i></button></div>' +
      '<span class="bv-lvmax">%</span></div><div id="eStats"></div>';
    var abil = '<table class="bv-tbl bv-abil-t"><tbody>' + (e.abil.length ? e.abil.map(function (x) {
      return '<tr><td class="ab-ic">' + (x[0] ? '<img src="icons/' + x[0] + '.png" alt="">' : '<span class="ab-noic"></span>') + '</td><td class="ab-tx">' + esc(x[1]) + '</td></tr>';
    }).join('') : '<tr><td class="bv-none" colspan="2">특수 능력 없음</td></tr>') + '</tbody></table>';
    var nb = neighbors(e);
    var link = function (x) { return x ? '<a href="#e/' + x.no + '">' + x.no + '. ' + esc(x.name) + '</a>' : '<span class="bv-dim">없음</span>'; };
    var nav = '<ul class="bv-nav"><li><span class="bv-navl"><i class="fas fa-chevron-up"></i> 이전</span>' + link(nb.prev) + '</li>' +
      '<li><span class="bv-navl"><i class="fas fa-chevron-down"></i> 다음</span>' + link(nb.next) + '</li></ul>';
    var src = '<a href="https://battlecats-db.com/enemy/' + e.id + '.html" target="_blank" rel="noopener">にゃんこ大戦争DB</a>' +
      (e.jponly ? '' : ' · <a href="https://battlecatsstats.com/kr/enemy/' + e.no + '" target="_blank" rel="noopener">Battle Cats Stats</a>');
    var foot = '<div class="bv-foot"><button type="button" class="btn-e btn-e-md btn-e-dark" id="bvList"><i class="fas fa-list"></i> 목록</button>' +
      '<span class="bv-src">출처 ' + src + '</span></div>';
    $('#unitView').innerHTML = '<article class="bv bv-enemy">' + info + st + abil + nav + foot + '</article>';
    drawStats();
  }
  function drawStats() {
    var e = cur, m = mag / 100;
    var hp = Math.floor(e.hp * m), hits = e.atks.map(function (a) { return Math.floor(a * m); });
    var atk = hits.reduce(function (a, b) { return a + b; }, 0);
    var dps = e.canAtk && e.freq ? Math.floor(atk / (e.freq / 30)) : 0;
    var row = function (pairs) { return '<tr>' + pairs.map(function (x) { return '<th>' + x[0] + '</th><td>' + x[1] + '</td>'; }).join('') + '</tr>'; };
    var fr = function (f) { return sec(f) + ' <small>(' + fmt(f) + 'F)</small>'; };
    var multi = hits.length > 1 ? '<tr><th>연속 공격</th><td colspan="3">' + hits.map(function (h, i) {
      return (i + 1) + '타 ' + fmt(h) + (e.hitsF[i] != null ? ' <small>(' + sec(e.hitsF[i]) + ')</small>' : '');
    }).join(' · ') + '</td></tr>' : '';
    $('#eStats').innerHTML =
      '<table class="bv-tbl bv-grid bv-main"><thead><tr><th>체력</th><th>공격력</th><th>DPS</th></tr></thead><tbody><tr>' +
      '<td>' + fmt(hp) + '</td><td>' + (e.canAtk ? fmt(atk) : '-') + '</td><td>' + (e.canAtk ? fmt(dps) : '-') + '</td></tr></tbody></table>' +
      '<table class="bv-tbl bv-kv bv-kv2"><tbody>' +
      row([['사거리', e.canAtk ? fmt(e.range) : '-'], ['이동속도', fmt(e.speed)]]) +
      row([['공격 간격', e.canAtk ? fr(e.freq) : '-'], ['넉백', fmt(e.kb) + '회']]) +
      row([['선딜', e.canAtk ? fr(e.fore) : '-'], ['후딜', e.canAtk && e.back != null ? fr(e.back) : '-']]) +
      multi + '</tbody></table>';
    $('#eMagDec').disabled = mag <= 1; $('#eMagInc').disabled = mag >= MAG_MAX;
  }
  function setMag(v, writeBack) {
    if (!cur) return;
    v = Math.max(1, Math.min(MAG_MAX, Math.floor(v)));
    if (v !== mag) { mag = v; drawStats(); }
    if (writeBack) $('#eMagNum').value = v;
  }

  /* ---------- 이벤트 ---------- */
  document.addEventListener('input', function (ev) {
    if (ev.target.id === 'eMagNum') { var v = Math.floor(+ev.target.value || 0); if (v) setMag(v, false); }
    if (ev.target.id === 'eSearch') { state.q = ev.target.value; state.page = 1; render(); }
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.id === 'eMagNum') setMag(+ev.target.value || mag, true);
    if (ev.target.id === 'eSort') {
      state.sort = ev.target.value; state.dir = DESC_FIRST[state.sort] ? -1 : 1; state.page = 1; render(); dirLabel();
    }
  });
  function dirLabel() {
    var b = $('#eSortDir'); if (!b) return;
    b.innerHTML = state.dir > 0 ? '<i class="fas fa-sort-amount-up-alt"></i> <span>오름차순</span>' : '<i class="fas fa-sort-amount-down"></i> <span>내림차순</span>';
    $('#eSort').value = state.sort;
  }
  // 필터 칩·고른 필터 표시
  function buildChips() {
    Object.keys(FILTERS).forEach(function (g) {
      var box = $('.f-chips[data-eg="' + g + '"]'); if (!box) return;
      box.innerHTML = FILTERS[g].map(function (d) {
        return '<button class="chip" data-ek="' + d[0] + '">' + '<img class="ci" src="icons/' + d[2] + '.png" alt="">' + d[1] + ' <span class="n"></span></button>';
      }).join('');
    });
  }
  function renderFilters(rows) {
    $$('.chip[data-ek]').forEach(function (c) {
      var k = c.dataset.ek, on = !!picked[k], fn = FBYKEY[k].d[3], n = 0;
      rows.forEach(function (e) { if (fn(e)) n++; });
      c.classList.toggle('on', on);
      c.classList.toggle('zero', !on && n === 0);
      c.querySelector('.n').textContent = n;
    });
    var keys = onKeys();
    $('#eFActive').innerHTML = keys.map(function (k) {
      var f = FBYKEY[k];
      return '<button class="f-pill" data-erm="' + k + '">' + esc(f.d[1] + (f.g === 'immune' ? ' 무효' : '')) + ' <i class="fas fa-times"></i></button>';
    }).join('');
    var b = $('#eFCount'); b.textContent = keys.length; b.hidden = !keys.length;
    if (document.body.classList.contains('view-enemy')) { var fb = $('#fabCount'); if (fb) { fb.textContent = keys.length; fb.hidden = !keys.length; } }
    $('#eSheetCount').textContent = fmt(rows.length);
  }
  buildChips();

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    var ch = t.closest('.chip[data-ek]');
    if (ch) { picked[ch.dataset.ek] = !picked[ch.dataset.ek]; state.page = 1; render(); return; }
    var rm = t.closest('[data-erm]');
    if (rm) { picked[rm.dataset.erm] = false; state.page = 1; render(); return; }
    if (t.closest('[data-ereset]')) { ev.preventDefault(); picked = {}; state.page = 1; render(); return; }
    if (t.closest('#eFilterToggle')) {
      if (matchMedia('(max-width:767px)').matches) { document.body.classList.add('sheet-open'); return; }
      var box = $('#eFilterBox'), open = box.classList.toggle('collapsed') === false;
      $('#eFilterToggle').setAttribute('aria-expanded', open);
      try { localStorage.setItem('nyanstat.eFilterOpen', open ? '1' : '0'); } catch (e) {}
      return;
    }
    if (t.closest('#eSheetClose')) { document.body.classList.remove('sheet-open'); return; }
    if (t.closest('#eSheetApply')) { document.body.classList.remove('sheet-open'); window.scrollTo({ top: $('#eListHead').offsetTop - 10 }); return; }
    var tab = t.closest('#eTabs a[data-t]');
    if (tab) { ev.preventDefault(); state.tab = tab.dataset.t; state.page = 1; render(); return; }
    var pg = t.closest('#ePagination a');
    if (pg) { state.page = +pg.dataset.p; render(); window.scrollTo({ top: $('#eListHead').offsetTop - 10 }); return; }
    var th = t.closest('#enemyTable th[data-sort]');
    if (th) {
      var k = th.dataset.sort;
      if (state.sort === k) state.dir *= -1; else { state.sort = k; state.dir = DESC_FIRST[k] ? -1 : 1; }
      state.page = 1; render(); dirLabel(); return;
    }
    if (t.closest('#eSortDir')) { state.dir *= -1; render(); dirLabel(); return; }
    var rk = t.closest('#eRankTabs a');
    if (rk) { ev.preventDefault(); rankKey = rk.dataset.k; $$('#eRankTabs a').forEach(function (a) { a.classList.toggle('active', a === rk); }); render(); return; }
    var row = t.closest('#enemyBody tr[data-e], #eRankList li[data-e]');
    if (row) { window.NyanApp.openEnemy(row.dataset.e); }
  });

  try { if (localStorage.getItem('nyanstat.eFilterOpen') === '1' && !matchMedia('(max-width:767px)').matches) { $('#eFilterBox').classList.remove('collapsed'); $('#eFilterToggle').setAttribute('aria-expanded', 'true'); } } catch (e) {}

  window.NyanEnemy = {
    render: function () { render(); dirLabel(); },
    has: function (no) { return !!BYNO[no]; },
    current: function () { return cur && cur.no; },
    draw: draw,
    step: function (d) { setMag(mag + d, true); },
    setQuery: function (q) { state.q = q; state.page = 1; var i = $('#eSearch'); if (i && i.value !== q) i.value = q; render(); },
    count: DATA.length
  };
})();
