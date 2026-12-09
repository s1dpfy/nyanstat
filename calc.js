/* 냥스탯 스탯 계산기
 * 원본 수치(battlecatsstats.com 데이터)로 레벨별 스탯을 계산합니다.
 * 기준: 보물 올금(체력·공격력 ×2.5), 코스트 ×1.5(세계편 2장 이후), 재생산 연구력 최대(-264F)
 */
(function (root) {
  'use strict';

  // 레벨 배율: Lv1 = 100%, 이후 레벨마다 levelCurve[(lv-1)/10 구간]% 씩 증가
  function levelMult(curve, level) {
    var m = 100;
    for (var l = 2; l <= level; l++) {
      var c = curve[Math.min(curve.length - 1, Math.floor((l - 1) / 10))];
      m += c;
    }
    return m / 100;
  }

  function scale(base, mult, treasure, boost) {
    var v = Math.round(base * mult);
    v = Math.floor(v * treasure);
    if (boost) v = Math.floor(v * (1 + boost / 100));
    return v;
  }

  // talentBoost: { hp, attack, cost, cooldown, speed }
  function calc(form, level, talentBoost) {
    var b = form.base, tb = talentBoost || {};
    var mult = levelMult(form.curve, level);
    var hp = scale(b.hp, mult, 2.5, tb.hp);
    var hits = (b.hits && b.hits.length ? b.hits : [b.atk]).map(function (d) { return scale(d, mult, 2.5, tb.attack); });
    var atk = hits.reduce(function (s, x) { return s + x; }, 0);
    var freq = b.freq || b.tba * 2;
    var cd = Math.max(60, b.recharge * 2 - 264 + (tb.cooldown || 0));
    return {
      level: level,
      hp: hp,
      atk: atk,
      hits: hits,
      dps: freq ? atk / (freq / 30) : 0,
      cost: Math.floor((b.cost + (tb.cost || 0)) * 1.5),
      cd: cd,
      speed: b.speed + (tb.speed || 0),
      range: b.range,
      kb: b.kb,
      freq: freq,
      foreswing: b.fore,
      backswing: b.back
    };
  }

  var api = { levelMult: levelMult, calc: calc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NyanCalc = api;
})(this);
