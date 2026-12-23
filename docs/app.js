/* 全国交通事故マップ MapLibre GL JS + PMTiles */
(function () {
  'use strict';
  var YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025];
  var DOW = ['日', '月', '火', '水', '木', '金', '土'];
  var PARTY = [
    ['', 'すべて', null],
    ['ped', '歩行者', [61]],
    ['bic', '自転車', [51, 52]],
    ['mot', '二輪車（原付含む）', [31, 32, 33, 34, 35, 36, 43]],
    ['car', '乗用車', [1, 2, 3, 4, 5, 7]],
    ['trk', '貨物車', [11, 12, 13, 14, 17]],
    ['spc', '特殊車', [21, 22, 23, 24]],
    ['trn', '路面電車・列車', [41, 42]]
  ];
  var AGE = [
    ['', 'すべて', null], ['a1', '0〜24歳', [1]], ['a2', '25〜34歳', [25]], ['a3', '35〜44歳', [35]],
    ['a4', '45〜54歳', [45]], ['a5', '55〜64歳', [55]], ['a6', '65〜74歳', [65]], ['a7', '75歳以上', [75]],
    ['a8', '65歳以上', [65, 75]]
  ];
  var JUMP = [['全国', 37.5, 137.5, 4.6], ['北海道', 43.4, 142.8, 6.2], ['青森', 40.8, 140.7, 8], ['岩手', 39.6, 141.4, 7.5], ['宮城', 38.4, 140.9, 8.2], ['秋田', 39.7, 140.4, 7.8], ['山形', 38.5, 140.1, 8], ['福島', 37.4, 140.2, 7.8], ['茨城', 36.3, 140.3, 8.2], ['栃木', 36.7, 139.8, 8.3], ['群馬', 36.5, 138.9, 8.5], ['埼玉', 35.99, 139.4, 9], ['千葉', 35.5, 140.2, 8.4], ['東京', 35.69, 139.6, 9.5], ['神奈川', 35.4, 139.4, 9.5], ['新潟', 37.5, 138.9, 7.6], ['富山', 36.65, 137.2, 9], ['石川', 36.8, 136.8, 8.5], ['福井', 35.9, 136.2, 8.8], ['山梨', 35.6, 138.6, 9], ['長野', 36.15, 138.0, 8], ['岐阜', 35.8, 137.0, 8.3], ['静岡', 35.0, 138.3, 8.3], ['愛知', 35.0, 137.2, 8.8], ['三重', 34.5, 136.4, 8.3], ['滋賀', 35.2, 136.1, 9], ['京都', 35.1, 135.5, 8.7], ['大阪', 34.65, 135.5, 9.3], ['兵庫', 35.0, 134.8, 8.3], ['奈良', 34.35, 135.8, 9], ['和歌山', 33.9, 135.5, 8.7], ['鳥取', 35.4, 133.8, 8.7], ['島根', 35.0, 132.7, 8], ['岡山', 34.9, 133.8, 8.7], ['広島', 34.6, 132.8, 8.5], ['山口', 34.2, 131.5, 8.5], ['徳島', 33.9, 134.3, 9], ['香川', 34.25, 133.9, 9.5], ['愛媛', 33.6, 132.9, 8.5], ['高知', 33.5, 133.4, 8.6], ['福岡', 33.6, 130.7, 8.9], ['佐賀', 33.3, 130.1, 9.3], ['長崎', 33.0, 129.8, 8.4], ['熊本', 32.6, 130.8, 8.5], ['大分', 33.2, 131.4, 8.8], ['宮崎', 32.1, 131.3, 8.4], ['鹿児島', 31.5, 130.6, 8], ['沖縄', 26.5, 127.9, 8.2]];
  var BASE = {
    gsi_pale: { tiles: ['https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png'], max: 18, attr: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank">国土地理院</a>' },
    gsi_std: { tiles: ['https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png'], max: 18, attr: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank">国土地理院</a>' },
    esri_photo: { tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], max: 19, attr: 'Esri, Maxar, Earthstar Geographics, and the GIS User Community' },
    gsi_photo: { tiles: ['https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg'], max: 18, attr: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank">国土地理院</a>' },
    gsi_blank: { tiles: ['https://cyberjapandata.gsi.go.jp/xyz/blank/{z}/{x}/{y}.png'], max: 14, attr: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank">国土地理院</a>' },
    osm: { tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], max: 19, attr: '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors' }
  };
  var CFG = window.APP_CONFIG || {}, AREAS = JUMP;
  var HS = CFG.heatScale || 1, CB2 = CFG.coreBoost || 1, MB = CFG.meshBoost || 1, CR = CFG.coreRadius || 1;  /* 地域版ではヒートマップの色の基準を地域の件数に合わせる */  /* 入口ページ（fukui.html など）が地域設定を渡す */
  var $ = function (id) { return document.getElementById(id); };
  var cb = {};

  /* ---------- 状態 ---------- */
  var S = defaults();
  function defaults() {
    return { y: YEARS.slice(), m: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], w: [1, 2, 3, 4, 5, 6, 7, 0], h0: 0, h1: 23, ac: 'all', ty: 'all', pa: '', ag: '', wx: '', dn: '', mode: 'both', bm: 'gsi_pale', wd: false };
  }


  /* ---------- 点の色（利用者が選べる） ---------- */
  var YCOL = ['#1b9e77', '#d95f02', '#7570b3', '#e7298a', '#66a61e', '#e6ab02', '#a6761d'];
  var CATS = {
    ac: { name: '事故内容', items: [['死亡', '#e60012'], ['負傷', '#2f6fb3']] },
    time: { name: '時間帯', items: [['朝(5-9時)', '#2f6fb3'], ['昼(10-15時)', '#f2c200'], ['夕(16-19時)', '#f07d00'], ['夜(20-4時)', '#4b2a8c']] },
    ty: { name: '事故類型', items: [['人対車両', '#e60012'], ['車両相互', '#2f6fb3'], ['車両単独', '#2e9e4f']] },
    y: { name: '統計年', items: YEARS.map(function (y, i) { return [y + '年', YCOL[i]]; }) }
  };
  var CB = { by: 'ac', col: {} };
  function colDefault(k) { return CATS[k].items.map(function (it) { return it[1]; }); }
  function loadCB() {
    try { var j = JSON.parse(localStorage.getItem('pointColors') || 'null'); if (j && CATS[j.by]) { CB.by = j.by; CB.col = j.col || {}; } } catch (e) {}
  }
  function saveCB() { try { localStorage.setItem('pointColors', JSON.stringify(CB)); } catch (e) {} }
  function curCols(k) { var d = colDefault(k), c = CB.col[k] || []; return d.map(function (x, i) { return c[i] || x; }); }
  function pointColorExpr() {
    var k = CB.by, c = curCols(k), H = ['get', 'h'];
    if (k === 'ac') return ['case', ['==', ['get', 'ac'], 1], c[0], c[1]];
    if (k === 'ty') return ['case', ['==', ['get', 'ty'], 1], c[0], ['==', ['get', 'ty'], 21], c[1], c[2]];
    if (k === 'time') return ['case', ['all', ['>=', H, 5], ['<=', H, 9]], c[0], ['all', ['>=', H, 10], ['<=', H, 15]], c[1], ['all', ['>=', H, 16], ['<=', H, 19]], c[2], c[3]];
    var e = ['case']; YEARS.forEach(function (y, i) { if (i < YEARS.length - 1) e.push(['==', ['get', 'y'], y], c[i]); }); e.push(c[YEARS.length - 1]); return e;
  }
  function applyPointColor() {
    if (map && map.getLayer('pt')) map.setPaintProperty('pt', 'circle-color', pointColorExpr());
    var lg = $('dotLegend'); if (!lg) return;
    var c = curCols(CB.by), h = '';
    CATS[CB.by].items.forEach(function (it, i) { h += '<span><i class="dot" style="background:' + c[i] + '"></i>' + it[0] + '</span>'; });
    lg.innerHTML = h + '<small>（点・ズーム11以上。死亡事故は大きく表示）</small>';
  }
  function buildColorUI() {
    var sel = $('colorBy'); if (!sel) return;
    sel.innerHTML = Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + CATS[k].name + '</option>'; }).join('');
    sel.value = CB.by;
    function rows() {
      var c = curCols(CB.by), box = $('colorRows'); box.innerHTML = '';
      CATS[CB.by].items.forEach(function (it, i) {
        var l = document.createElement('label'); l.className = 'crow';
        var inp = document.createElement('input'); inp.type = 'color'; inp.value = c[i];
        inp.addEventListener('input', function () { var cc = curCols(CB.by); cc[i] = inp.value; CB.col[CB.by] = cc; saveCB(); applyPointColor(); });
        l.appendChild(inp); l.appendChild(document.createTextNode(' ' + it[0])); box.appendChild(l);
      });
    }
    sel.addEventListener('change', function () { CB.by = sel.value; saveCB(); rows(); applyPointColor(); });
    $('colorReset').addEventListener('click', function () { delete CB.col[CB.by]; saveCB(); rows(); applyPointColor(); });
    rows(); applyPointColor();
  }

  /* ---------- UI構築 ---------- */
  function checks(el, items, key) {
    el.innerHTML = '';
    items.forEach(function (it) {
      var l = document.createElement('label');
      var i = document.createElement('input'); i.type = 'checkbox'; i.value = it[0]; i.dataset.key = key;
      l.appendChild(i); l.appendChild(document.createTextNode(it[1])); el.appendChild(l);
      i.addEventListener('change', function () { readChecks(key); apply(); });
    });
  }
  function readChecks(key) {
    var el = { y: 'years', m: 'months', w: 'dows' }[key];
    S[key] = Array.prototype.map.call($(el).querySelectorAll('input:checked'), function (i) { return +i.value; });
  }
  function writeChecks(key) {
    var el = { y: 'years', m: 'months', w: 'dows' }[key];
    Array.prototype.forEach.call($(el).querySelectorAll('input'), function (i) { i.checked = S[key].indexOf(+i.value) >= 0; });
  }
  function fillSelect(sel, items) {
    sel.innerHTML = '';
    items.forEach(function (it) { var o = document.createElement('option'); o.value = it[0]; o.textContent = it[1]; sel.appendChild(o); });
  }
  function buildUI() {
    checks($('years'), YEARS.map(function (y) { return [y, y]; }), 'y');
    checks($('months'), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) { return [m, m]; }), 'm');
    checks($('dows'), DOW.map(function (d, i) { return [i + 1, d]; }).concat([[0, '祝']]), 'w');
    var hs = []; for (var h = 0; h < 24; h++) hs.push([h, h]);
    fillSelect($('h0'), hs); fillSelect($('h1'), hs);
    fillSelect($('party'), PARTY.map(function (p) { return [p[0], p[1]]; }));
    fillSelect($('age'), AGE.map(function (p) { return [p[0], p[1]]; }));
    var wxs = [['', 'すべて']].concat(Object.keys(cb.wx || {}).map(function (k) { return [k, cb.wx[k]]; }));
    fillSelect($('wx'), wxs);
    var dns = [['', 'すべて']].concat(Object.keys(cb.dn || {}).map(function (k) { return [k, cb.dn[k]]; }));
    fillSelect($('dn'), dns);
    buildColorUI();
    AREAS = CFG.areas || JUMP;
    fillSelect($('jump'), [['', CFG.jumpLabel || '（選択してください）']].concat(AREAS.map(function (j, i) { return [i, j[0]]; })));
    $('jump').addEventListener('change', function (e) { if (e.target.value === '') return; var j = AREAS[+e.target.value]; if (j[4]) map.fitBounds(j[4], { padding: 30, maxZoom: 16 }); else map.flyTo({ center: [j[2], j[1]], zoom: j[3] }); if (CFG.chome) selectCity(j[5] || ''); if (!CFG.areas) fillCities(+e.target.value); if (CFG.areas) setHL('18', j[5] ? '18' + j[5] : ''); else { var pi = +e.target.value; setHL(pi > 0 ? (pi < 10 ? '0' : '') + pi : '', ''); } });
    if ($('jumpCity')) $('jumpCity').addEventListener('change', function () { var v = this.value; if (v === '') return; var r = this.options[this.selectedIndex].dataset.bb.split(',').map(Number); map.fitBounds([[r[0], r[1]], [r[2], r[3]]], { padding: 30, maxZoom: 15 }); setHL('', v); });
    if (CFG.chome && $('chome')) $('chome').addEventListener('change', chomeChange);
    ['h0', 'h1'].forEach(function (id) { $(id).addEventListener('change', function () { S.h0 = +$('h0').value; S.h1 = +$('h1').value; apply(); }); });
    Array.prototype.forEach.call(document.querySelectorAll('input[name=mode]'), function (r) { r.addEventListener('change', function () { S.mode = r.value; apply(); }); });
    Array.prototype.forEach.call(document.querySelectorAll('input[name=ac]'), function (r) { r.addEventListener('change', function () { S.ac = r.value; apply(); }); });
    Array.prototype.forEach.call(document.querySelectorAll('input[name=ty]'), function (r) { r.addEventListener('change', function () { S.ty = r.value; apply(); }); });
    $('party').addEventListener('change', function () { S.pa = this.value; apply(); });
    $('age').addEventListener('change', function () { S.ag = this.value; apply(); });
    $('wx').addEventListener('change', function () { S.wx = this.value; apply(); });
    $('dn').addEventListener('change', function () { S.dn = this.value; apply(); });
    $('wDeath').addEventListener('change', function () { S.wd = this.checked; apply(); });
    $('basemap').addEventListener('change', function () { S.bm = this.value; apply(); });
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t.dataset) return;
      var map2 = { years: 'y', months: 'm' };
      if (t.dataset.all) { S[map2[t.dataset.all]] = t.dataset.all === 'years' ? YEARS.slice() : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; writeChecks(map2[t.dataset.all]); apply(); }
      if (t.dataset.none) { S[map2[t.dataset.none]] = []; writeChecks(map2[t.dataset.none]); apply(); }
      if (t.dataset.preset === 'winter') { S.m = [12, 1, 2]; writeChecks('m'); apply(); }
      if (t.dataset.preset === 'summer') { S.m = [6, 7, 8]; writeChecks('m'); apply(); }
      if (t.dataset.hour) { var p = t.dataset.hour.split(','); S.h0 = +p[0]; S.h1 = +p[1]; syncUI(); apply(); }
    });
    $('reset').addEventListener('click', function () { var bm = S.bm, mode = S.mode; S = defaults(); S.bm = bm; S.mode = mode; syncUI(); apply(); });
    $('copy').addEventListener('click', function () {
      saveHash(true);
      var done = function () { $('copy').textContent = 'コピーしました'; setTimeout(function () { $('copy').textContent = 'この条件のリンクをコピー'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
    });
    $('togglePanel').addEventListener('click', function () { var b = document.body; if (b.classList.contains('panel-hidden')) { b.classList.remove('panel-hidden'); b.classList.add('panel-open'); } else b.classList.toggle('panel-open'); setTimeout(function () { if (map) map.resize(); }, 50); });
    $('closePanel').addEventListener('click', function () { document.body.classList.remove('panel-open'); document.body.classList.add('panel-hidden'); setTimeout(function () { if (map) map.resize(); }, 50); });
    $('closeDetail').addEventListener('click', closeDetail);
  }
  function syncUI() {
    writeChecks('y'); writeChecks('m'); writeChecks('w');
    $('h0').value = S.h0; $('h1').value = S.h1;
    $('party').value = S.pa; $('age').value = S.ag; $('wx').value = S.wx; $('dn').value = S.dn;
    $('wDeath').checked = S.wd; $('basemap').value = S.bm;
    Array.prototype.forEach.call(document.querySelectorAll('input[name=mode]'), function (r) { r.checked = r.value === S.mode; });
    Array.prototype.forEach.call(document.querySelectorAll('input[name=ac]'), function (r) { r.checked = r.value === S.ac; });
    Array.prototype.forEach.call(document.querySelectorAll('input[name=ty]'), function (r) { r.checked = r.value === S.ty; });
    $('hourLabel').textContent = S.h0 + '〜' + S.h1 + '時' + (S.h0 > S.h1 ? '（日またぎ）' : '');
  }

  /* ---------- フィルタ ---------- */
  function listOf(tbl, key) { var r = tbl.filter(function (x) { return x[0] === key; })[0]; return r ? r[2] : null; }
  function coreFilter() {
    var f = ['all'];
    f.push(['in', ['get', 'y'], ['literal', S.y.length ? S.y : [-1]]]);
    if (S.m.length < 12) f.push(['in', ['get', 'm'], ['literal', S.m.length ? S.m : [-1]]]);
    var dows = S.w.filter(function (x) { return x > 0; });
    if (S.w.length < 8) {
      var any = ['any', ['in', ['get', 'dw'], ['literal', dows.length ? dows : [-1]]]];
      if (S.w.indexOf(0) >= 0) any.push(['==', ['get', 'hl'], 1]);
      f.push(any);
    }
    if (S.h0 !== 0 || S.h1 !== 23) {
      if (S.h0 <= S.h1) f.push(['all', ['>=', ['get', 'h'], S.h0], ['<=', ['get', 'h'], S.h1]]);
      else f.push(['any', ['>=', ['get', 'h'], S.h0], ['<=', ['get', 'h'], S.h1]]);
    }
    if (S.ac !== 'all') f.push(['==', ['get', 'ac'], +S.ac]);
    if (S.ty !== 'all') f.push(['==', ['get', 'ty'], +S.ty]);
    var pg = listOf(PARTY, S.pa);
    if (pg) f.push(['any', ['in', ['get', 'pa'], ['literal', pg]], ['in', ['get', 'pb'], ['literal', pg]]]);
    var ag = listOf(AGE, S.ag);
    if (ag) f.push(['any', ['in', ['get', 'aa'], ['literal', ag]], ['in', ['get', 'ab'], ['literal', ag]]]);
    if (S.wx) f.push(['==', ['get', 'wx'], +S.wx]);
    if (S.dn) f.push(['==', ['get', 'dn'], +S.dn]);
    return f;
  }
  function meshWeight() {
    var tgs = S.ty === 'all' ? [1, 2, 3] : (S.ty === '1' ? [1] : (S.ty === '21' ? [2] : [3]));
    var acs = S.ac === 'all' ? [1, 2] : [+S.ac];
    var terms = [];
    S.y.forEach(function (y) { acs.forEach(function (a) { tgs.forEach(function (t) {
      var g = ['coalesce', ['get', 'c' + (y - 2000) + a + t], 0];
      terms.push(a === 1 && S.wd ? ['*', g, 5] : g);
    }); }); });
    return terms.length ? ['+'].concat(terms) : 0;
  }
  function coreWeight() { return S.wd ? ['case', ['==', ['get', 'ac'], 1], 5, 1] : 1; }

  /* ---------- 地図 ---------- */
  var map;
  var abs = function (p) { return 'pmtiles://' + new URL(p, location.href).href; };
  function initMap() {
    var protocol = new pmtiles.Protocol();
    maplibregl.addProtocol('pmtiles', protocol.tile);
    var style = { version: 8, sources: {}, layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#eef1f4' } }] };
    Object.keys(BASE).forEach(function (k) {
      style.sources['bm_' + k] = { type: 'raster', tiles: BASE[k].tiles, tileSize: 256, maxzoom: BASE[k].max, attribution: BASE[k].attr };
      style.layers.push({ id: 'bm_' + k, type: 'raster', source: 'bm_' + k, layout: { visibility: k === S.bm ? 'visible' : 'none' } });
    });
    var ini = hashView() || CFG.view || { center: [137.5, 37.5], zoom: 4.6 };
    map = new maplibregl.Map({ container: 'map', style: style, center: ini.center, zoom: ini.zoom, maxZoom: 18, hash: false, attributionControl: { compact: true } });
    if (!hashView() && CFG.bounds) map.fitBounds(CFG.bounds, { padding: 20, animate: false });
    window.__map = map; map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');
    map.on('load', function () {
      map.addSource('mesh', { type: 'vector', url: abs('data/mesh.pmtiles') });
      map.addSource('core', { type: 'vector', url: abs('data/core.pmtiles') });
      var ramp = ['interpolate', ['linear'], ['heatmap-density'], 0, 'rgba(44,123,182,0)', 0.15, 'rgba(44,123,182,0.55)', 0.35, 'rgba(171,217,233,0.75)', 0.55, 'rgba(255,255,191,0.85)', 0.75, 'rgba(253,174,97,0.9)', 1, 'rgba(215,25,28,0.95)'];
      map.addLayer({ id: 'hm-mesh', type: 'heatmap', source: 'mesh', 'source-layer': 'mesh', maxzoom: 11, paint: {
        'heatmap-weight': ['interpolate', ['linear'], 0, 0, 0, 1, 1],
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 3, 4 * MB, 5, 3 * MB, 7, 1.6 * MB, 9, 1.0 * MB, 11, 0.8 * MB],
        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 3, 8, 6, 13, 8, 18, 10, 28, 11, 34],
        'heatmap-color': ramp,
        'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 9, 0.85, 11, 0.7] } });
      map.addLayer({ id: 'hm-core', type: 'heatmap', source: 'core', 'source-layer': 'acc', minzoom: 11, paint: {
        'heatmap-weight': 1,
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 11, 0.25 * CB2, 14, 0.5 * CB2, 17, 1.1 * (1 + (CB2 - 1) * 0.3)],
        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 11, 6 * CR, 14, 14 * CR, 17, 32 * (1 + (CR - 1) * 0.3)],
        'heatmap-color': ramp,
        'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0.8, 15, 0.8, 17, 0.45] } });
      map.addSource('bound', { type: 'vector', url: abs('data/bound.pmtiles') });
      map.addLayer({ id: 'bd-city', type: 'line', source: 'bound', 'source-layer': 'city', minzoom: 6,
        layout: { visibility: bdVis('bdCity') },
        paint: { 'line-color': '#3f5166', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 6, 0.6, 9, 0.9],
          'line-width': ['interpolate', ['linear'], ['zoom'], 6, 0.8, 9, 1.4, 12, 1.9, 16, 2.4], 'line-dasharray': [3, 2] } });
      map.addLayer({ id: 'bd-pref', type: 'line', source: 'bound', 'source-layer': 'pref',
        layout: { visibility: bdVis('bdPref') },
        paint: { 'line-color': '#2b3a4a', 'line-opacity': 0.85,
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.8, 8, 2.0, 12, 3.0, 16, 4.0] } });
      var hlNone = ['==', ['get', 'c'], '__none'];
      map.addLayer({ id: 'hl-fill', type: 'fill', source: 'bound', 'source-layer': 'city', filter: hlNone, paint: { 'fill-color': '#e60012', 'fill-opacity': 0.06 } });
      map.addLayer({ id: 'hl-city', type: 'line', source: 'bound', 'source-layer': 'city', filter: hlNone, layout: { 'line-join': 'round' }, paint: { 'line-color': '#e60012', 'line-width': ['interpolate', ['linear'], ['zoom'], 5, 2, 10, 3.5, 14, 4.5] } });
      map.addLayer({ id: 'hl-pref', type: 'line', source: 'bound', 'source-layer': 'pref', filter: ['==', ['get', 'pc'], '__none'], layout: { 'line-join': 'round' }, paint: { 'line-color': '#e60012', 'line-width': ['interpolate', ['linear'], ['zoom'], 3, 2, 8, 3.5, 12, 4.5] } });
      map.addLayer({ id: 'pt', type: 'circle', source: 'core', 'source-layer': 'acc', minzoom: 11, layout: { 'circle-sort-key': ['case', ['==', ['get', 'ac'], 1], 1, 0] }, paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'],
          11, ['case', ['==', ['get', 'ac'], 1], 3, 1.2],
          14, ['case', ['==', ['get', 'ac'], 1], 6.5, 3],
          17, ['case', ['==', ['get', 'ac'], 1], 11, 7]],
        'circle-color': pointColorExpr(),
        'circle-opacity': ['case', ['==', ['get', 'ac'], 1], 1, 0.75],
        'circle-stroke-color': ['case', ['==', ['get', 'ac'], 1], '#fff', '#fff'],
        'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 12, ['case', ['==', ['get', 'ac'], 1], 1, 0], 15, ['case', ['==', ['get', 'ac'], 1], 1.6, 0.8]] } });
      map.addSource('sel', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'sel', type: 'circle', source: 'sel', paint: { 'circle-radius': 11, 'circle-color': 'rgba(255,255,255,0)', 'circle-stroke-color': '#111', 'circle-stroke-width': 2.5 } });
      map.on('mousemove', 'pt', onHover); map.on('mouseleave', 'pt', function () { $('tip').hidden = true; map.getCanvas().style.cursor = ''; });
      map.on('click', function (e) { document.body.classList.remove('panel-open'); onClick(e); });
      map.on('moveend', function () { saveHash(); updateCount(); });
      map.on('idle', updateCount);
      var ct; map.on('data', function () { clearTimeout(ct); ct = setTimeout(updateCount, 400); });
      initHeatK();
      apply();
      if (CFG.chome) initChome();
      if (CFG.local) initLocal();
    });
  }

  /* ---------- 町丁・字の境界（地域版のみ） ---------- */
  var CH = null, chReady = false, chCity = '';
  function bboxOf(c, b) {
    if (typeof c[0] === 'number') { if (c[0] < b[0]) b[0] = c[0]; if (c[1] < b[1]) b[1] = c[1]; if (c[0] > b[2]) b[2] = c[0]; if (c[1] > b[3]) b[3] = c[1]; return b; }
    c.forEach(function (x) { bboxOf(x, b); }); return b;
  }
  function initChome() {
    map.addSource('chome', { type: 'geojson', data: CFG.chome });
    map.addLayer({ id: 'chome-line', type: 'line', source: 'chome', minzoom: 11.5, layout: { visibility: bdVis('bdChome') }, paint: { 'line-color': '#8f4a12', 'line-width': ['interpolate', ['linear'], ['zoom'], 11.5, 0.7, 13, 1.1, 16, 1.8], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 11.5, 0, 12.5, 0.6, 14, 0.9], 'line-dasharray': [5, 3] } }, 'pt');
    map.addLayer({ id: 'chome-fill', type: 'fill', source: 'chome', filter: ['==', ['get', 'c'], '__none'], paint: { 'fill-color': '#f4a300', 'fill-opacity': 0.10 } }, 'hm-mesh');
    map.addLayer({ id: 'chome-sel', type: 'line', source: 'chome', filter: ['==', ['get', 'c'], '__none'], paint: { 'line-color': '#d35400', 'line-width': 3 } });
    fetch(CFG.chome).then(function (r) { return r.json(); }).then(function (g) {
      CH = {}; g.features.forEach(function (f) {
        var c = f.properties.c; (CH[c] = CH[c] || []).push({ n: f.properties.n, key: c + '|' + f.properties.n, p: f.properties.p || 0, k: f.properties.k || f.properties.n, bb: bboxOf(f.geometry.coordinates, [999, 999, -999, -999]) });
      });
      Object.keys(CH).forEach(function (c) { CH[c].sort(function (p, q) { return p.k.localeCompare(q.k, 'ja'); }); });  /* 読み仮名順 */
      chReady = true; if (chCity) selectCity(chCity); initStats();
    }).catch(function () { });
  }
  function selectCity(code) {
    chCity = code;
    var sel = $('chome'); if (!sel) return;
    var none = ['==', ['get', 'c'], '__none'];
    var f = code ? ['==', ['get', 'c'], code] : none;
    if (map.getLayer('chome-line')) { map.setFilter('chome-fill', none); map.setFilter('chome-sel', none); }
    sel.innerHTML = ''; var o = document.createElement('option'); o.value = ''; o.textContent = code ? '（町丁・字を選択）' : '（先に市町を選択）'; sel.appendChild(o);
    if (!code || !chReady || !CH[code]) { sel.disabled = !code || !chReady; refreshStats(); return; }
    CH[code].forEach(function (x, i) { var p = document.createElement('option'); p.value = i; p.textContent = x.n; sel.appendChild(p); });
    sel.disabled = false; refreshStats();
  }
  function chomeChange() {
    var v = $('chome').value; var none = ['==', ['get', 'c'], '__none'];
    if (v === '') { map.setFilter('chome-fill', none); map.setFilter('chome-sel', none); refreshStats(); return; }
    var x = CH[chCity][+v]; var flt = ['all', ['==', ['get', 'c'], chCity], ['==', ['get', 'n'], x.n]];
    map.setFilter('chome-fill', flt); map.setFilter('chome-sel', flt);
    map.fitBounds([[x.bb[0], x.bb[1]], [x.bb[2], x.bb[3]]], { padding: 40, maxZoom: 17 });
    refreshStats();
  }

  function apply() {
    syncUI();
    if (!map || !map.getLayer('pt')) return;
    Object.keys(BASE).forEach(function (k) { map.setLayoutProperty('bm_' + k, 'visibility', k === S.bm ? 'visible' : 'none'); });
    var f = coreFilter();
    map.setFilter('pt', f); map.setFilter('hm-core', f);
    map.setPaintProperty('hm-core', 'heatmap-weight', coreWeight());
    var w = meshWeight();
    map.setPaintProperty('hm-mesh', 'heatmap-weight', w === 0 ? 0 : ['interpolate', ['linear'], w, 0, 0, 3 * HS, 0.1, 20 * HS, 0.3, 100 * HS, 0.65, 400 * HS, 1]);
    var showH = S.mode !== 'points', showP = S.mode !== 'heat';
    ['hm-mesh', 'hm-core'].forEach(function (id) { map.setLayoutProperty(id, 'visibility', showH ? 'visible' : 'none'); });
    map.setLayoutProperty('pt', 'visibility', showP ? 'visible' : 'none');
    var low = S.m.length < 12 || S.h0 !== 0 || S.h1 !== 23 || S.w.length < 8 || S.pa || S.ag || S.wx || S.dn;
    $('lowzoomNote').style.color = low ? '#b45309' : '';
    saveHash(); updateCount();
    refreshStats();
  }

  /* ---------- 件数 ---------- */
  function uniq(fs) {
    var seen = {}, out = [];
    fs.forEach(function (f) { var c = f.geometry.coordinates; var k = c[0].toFixed(6) + ',' + c[1].toFixed(6) + JSON.stringify(f.properties); if (!seen[k]) { seen[k] = 1; out.push(f); } });
    return out;
  }
  function updateCount() {
    var z = map.getZoom();
    if (z < 12) { $('count').textContent = 'ズーム12以上で、画面内の件数（概数）を表示します'; return; }
    if (S.mode === 'heat') { $('count').textContent = ''; return; }
    var n = uniq(map.queryRenderedFeatures({ layers: ['pt'] })).length;
    $('count').textContent = '画面内の件数（概数）：' + n.toLocaleString() + '件';
  }

  /* ---------- ホバー・クリック ---------- */
  function lab(f, v) { var t = cb[f]; return t && t[String(v)] !== undefined ? t[String(v)] : v; }
  function hit(pt) {
    var r = 7, bb = [[pt.x - r, pt.y - r], [pt.x + r, pt.y + r]];
    return uniq(map.queryRenderedFeatures(bb, { layers: ['pt'] }));
  }
  function onHover(e) {
    var fs = hit(e.point); if (!fs.length) { $('tip').hidden = true; return; }
    map.getCanvas().style.cursor = 'pointer';
    var p = fs[0].properties;
    var t = $('tip');
    t.innerHTML = p.y + '年 ' + p.m + '月 ' + p.h + '時台<br>' + lab('ty', p.ty) + '／' + lab('ac', p.ac) + '（死者' + p.dead + '・負傷' + p.inj + '）' + (fs.length > 1 ? '<br>ほか ' + (fs.length - 1) + '件（クリックで一覧）' : '');
    t.hidden = false; t.style.left = (e.point.x + 14) + 'px'; t.style.top = (e.point.y + 14) + 'px';
  }
  var cands = [], curSel = 0, reqId = 0;
  function onClick(e) {
    if (!map.getLayer('pt') || map.getLayoutProperty('pt', 'visibility') === 'none' || map.getZoom() < 11) return;
    var fs = hit(e.point);
    if (!fs.length) { closeDetail(); return; }
    cands = fs; showCand(0);
  }
  function closeDetail() { $('detail').hidden = true; map.getSource('sel').setData({ type: 'FeatureCollection', features: [] }); map.resize(); }
  function showCand(i) {
    curSel = i; var f = cands[i];
    map.getSource('sel').setData({ type: 'FeatureCollection', features: [{ type: 'Feature', geometry: f.geometry, properties: {} }] });
    $('detail').hidden = false; map.resize();
    renderDetail(f, null, true);
    var id = ++reqId;
    fetchDetail(f, id);
  }
  function fetchDetail(f, id) {
    var y = f.properties.y, tries = 0;
    if (map.getLayer('det')) map.removeLayer('det'); if (map.getSource('det')) map.removeSource('det');
    map.addSource('det', { type: 'vector', url: abs('data/acc_' + y + '.pmtiles') });
    map.addLayer({ id: 'det', type: 'circle', source: 'det', 'source-layer': 'acc', minzoom: 11, paint: { 'circle-radius': 12, 'circle-opacity': 0.01, 'circle-stroke-width': 0 } });
    var cx = f.geometry.coordinates[0], cy = f.geometry.coordinates[1], pr = f.properties;
    (function poll() {
      if (id !== reqId) { cleanup(); return; }
      var res = map.isSourceLoaded('det') ? map.querySourceFeatures('det', { sourceLayer: 'acc' }).filter(function (g) {
        var c = g.geometry.coordinates, q = g.properties;
        return Math.abs(c[0] - cx) < 2e-5 && Math.abs(c[1] - cy) < 2e-5 && q.m === pr.m && q.h === pr.h && q.ac === pr.ac && q.dead === pr.dead && q.inj === pr.inj && q.dw === pr.dw && q.ty === pr.ty && q.pa === pr.pa && q.pb === pr.pb && q.aa === pr.aa && q.ab === pr.ab;
      }) : [];
      if (res.length) { renderDetail(f, res[0].properties, false); cleanup(); return; }
      if (++tries > 40) { renderDetail(f, null, false); cleanup(); return; }
      setTimeout(poll, 150);
    })();
    function cleanup() { if (map.getLayer('det')) map.removeLayer('det'); if (map.getSource('det')) map.removeSource('det'); }
  }
  /* 選んだ市区町村・都道府県の範囲を赤線で囲む */
  function setHL(pref, city) {
    if (!map.getLayer('hl-city')) return;
    var no = ['==', ['get', 'c'], '__none'];
    var fc = city ? ['==', ['get', 'c'], city] : no;
    map.setFilter('hl-city', fc); map.setFilter('hl-fill', fc);
    map.setFilter('hl-pref', ['==', ['get', 'pc'], (!city && pref) ? pref : '__none']);
  }
  /* ヒートマップの濃さ（スライダー）：色の出方を軽め〜重めに */
  function heatK(v) { return Math.pow(2, (v - 50) / 25); }
  function setHeatK(v) {
    var k = heatK(v);
    if (map.getLayer('hm-mesh')) map.setPaintProperty('hm-mesh', 'heatmap-intensity', ['interpolate', ['linear'], ['zoom'], 3, 4 * MB * k, 5, 3 * MB * k, 7, 1.6 * MB * k, 9, 1.0 * MB * k, 11, 0.8 * MB * k]);
    if (map.getLayer('hm-core')) map.setPaintProperty('hm-core', 'heatmap-intensity', ['interpolate', ['linear'], ['zoom'], 11, 0.25 * CB2 * k, 14, 0.5 * CB2 * k, 17, 1.1 * (1 + (CB2 - 1) * 0.3) * k]);
  }
  function initHeatK() {
    var s = $('hmK'); if (!s) return;
    var v = 50; try { var q = localStorage.getItem('hmK'); if (q !== null && !isNaN(+q)) v = +q; } catch (e) { }
    s.value = v; if (v !== 50) setHeatK(v);
    s.addEventListener('input', function () { setHeatK(+s.value); try { localStorage.setItem('hmK', s.value); } catch (e) { } });
    var r = $('hmKreset'); if (r) r.addEventListener('click', function () { s.value = 50; setHeatK(50); try { localStorage.setItem('hmK', '50'); } catch (e) { } });
  }
  var CT = null;
  function fillCities(pi) {
    var sel = $('jumpCity'); if (!sel) return;
    var put = function () {
      var rows = CT[(pi < 10 ? '0' : '') + pi] || [];
      sel.innerHTML = '<option value="">（市区町村を選択）</option>' + rows.map(function (r) { return '<option value="' + r[1] + '" data-bb="' + r.slice(2).join(',') + '">' + esc(r[0]) + '</option>'; }).join('');
      sel.hidden = !rows.length;
    };
    sel.hidden = true; if (pi < 1) return;
    if (CT) put(); else fetch('data/cities.json?v=20261212n').then(function (r) { return r.json(); }).then(function (j) { CT = j; put(); }).catch(function () { });
  }
  function bdVis(k) { var on = true; try { var v = localStorage.getItem(k); if (v !== null) on = v === '1'; } catch (e) { } return on ? 'visible' : 'none'; }
  function initBoundary() {
    ['bdPref', 'bdCity', 'bdChome'].forEach(function (k) {
      var el = $(k); if (!el) return; el.checked = bdVis(k) === 'visible';
      el.addEventListener('change', function () {
        try { localStorage.setItem(k, el.checked ? '1' : '0'); } catch (e) { }
        var id = k === 'bdPref' ? 'bd-pref' : k === 'bdChome' ? 'chome-line' : 'bd-city';
        if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', el.checked ? 'visible' : 'none');
      });
    });
  }
  function row(k, v) { return '<tr><th>' + k + '</th><td>' + v + '</td></tr>'; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function renderDetail(f, d, loading) {
    var p = f.properties, q = d || p, h = '';
    var fatal = p.ac === 1;
    var title = d ? (q.yo + '年' + q.m + '月' + q.d + '日（' + DOW[(q.dw + 6) % 7] + '）' + q.h + '時' + (q.mi < 10 ? '0' : '') + q.mi + '分') : (p.y + '年 ' + p.m + '月 ' + p.h + '時台');
    h += '<h3>' + title + '</h3><span class="badge" style="background:' + (fatal ? '#d7191c' : '#2f6fb3') + '">' + lab('ac', p.ac) + '</span>死者' + p.dead + '人・負傷者' + p.inj + '人';
    var gc = f.geometry.coordinates, gll = gc[1].toFixed(6) + ',' + gc[0].toFixed(6);
    h += '<div class="gbtns"><a target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' + gll + '">ストリートビューで見る</a>' +
      '<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + gll + '">Googleマップで見る</a></div>';
    if (cands.length > 1) {
      h += '<p style="margin:8px 0 0;font-size:12px;color:#6b7785">この付近の事故：' + cands.length + '件</p><ul class="cands">';
      cands.forEach(function (c, i) { h += '<li data-i="' + i + '" class="' + (i === curSel ? 'on' : '') + '">' + c.properties.y + '/' + c.properties.m + ' ' + c.properties.h + '時</li>'; });
      h += '</ul>';
    }
    h += '<table>';
    h += row('事故類型', lab('ty', p.ty));
    if (d) {
      h += row('都道府県', lab('pref', q.pref));
      var cn = CITY[q.pref] && CITY[q.pref][q.city];
      h += row('市区町村', cn ? esc(cn) + '（' + q.city + '）' : '（コード ' + q.city + '）');
      h += row('警察署等／本票番号', q.ps + ' ／ ' + q.no);
    }
    h += row('昼夜', lab('dn', p.dn)) + row('天候', lab('wx', p.wx));
    if (d) {
      h += row('路面状態', lab('rs', q.rs)) + row('地形', lab('tp', q.tp)) + row('道路形状', lab('rf', q.rf)) + row('信号機', lab('sg', q.sg)) + row('歩車道区分', lab('wk', q.wk)) + row('衝突地点', lab('cp', q.cp)) + row('祝日', lab('hl', q.hl));
    }
    h += row('当事者A', lab('pa', p.pa) + '<br>年齢：' + lab('aa', p.aa) + (d ? '<br>速度規制：' + lab('sa', q.sa) + '<br>人身損傷：' + lab('ia', q.ia) : ''));
    h += row('当事者B', lab('pb', p.pb) + '<br>年齢：' + lab('ab', p.ab) + (d ? '<br>速度規制：' + lab('sb', q.sb) + '<br>人身損傷：' + lab('ib', q.ib) : ''));
    h += '</table>';
    if (loading) h += '<p class="note">詳細項目を読み込み中…</p>';
    else if (!d) h += '<p class="note">詳細項目を取得できませんでした。</p>';
    $('detailBody').innerHTML = h;
    Array.prototype.forEach.call($('detailBody').querySelectorAll('.cands li'), function (li) { li.addEventListener('click', function () { showCand(+li.dataset.i); }); });
  }

  /* ---------- URL（共有） ---------- */
  function hashView() {
    var m = /(?:^|&)map=([\d.]+)\/(-?[\d.]+)\/(-?[\d.]+)/.exec(location.hash.slice(1)); if (!m) return null;
    return { zoom: +m[1], center: [+m[3], +m[2]] };
  }
  function isReload() {
    try { var n = performance.getEntriesByType('navigation')[0]; if (n) return n.type === 'reload'; return !!(performance.navigation && performance.navigation.type === 1); } catch (e) { return false; }
  }
  function loadHash() {
    /* 再読み込み(F5/Ctrl+F5)のときは絞り込み条件を初期状態に戻す（地図の位置だけ残す）。共有URLからの初回表示は従来どおり条件を復元 */
    if (isReload()) return;
    var P = new URLSearchParams(location.hash.slice(1));
    var num = function (s) { return s === '' ? [] : s.split(',').map(Number); };
    if (P.has('y')) S.y = num(P.get('y')); if (P.has('m')) S.m = num(P.get('m')); if (P.has('w')) S.w = num(P.get('w'));
    if (P.has('h')) { var h = num(P.get('h')); S.h0 = h[0]; S.h1 = h[1]; }
    ['ac', 'ty', 'pa', 'ag', 'wx', 'dn', 'mode', 'bm'].forEach(function (k) { if (P.has(k)) S[k] = P.get(k); });
    if (!BASE[S.bm]) S.bm = 'gsi_pale';
    if (P.has('wd')) S.wd = P.get('wd') === '1';
  }
  var hashTimer;
  function saveHash(now) {
    if (!map) return;
    var run = function () {
      var c = map.getCenter(), D = defaults(), P = new URLSearchParams();
      P.set('map', map.getZoom().toFixed(2) + '/' + c.lat.toFixed(5) + '/' + c.lng.toFixed(5));
      if (S.y.join() !== D.y.join()) P.set('y', S.y.join());
      if (S.m.join() !== D.m.join()) P.set('m', S.m.join());
      if (S.w.join() !== D.w.join()) P.set('w', S.w.join());
      if (S.h0 !== 0 || S.h1 !== 23) P.set('h', S.h0 + ',' + S.h1);
      ['ac', 'ty', 'pa', 'ag', 'wx', 'dn'].forEach(function (k) { if (S[k] !== D[k]) P.set(k, S[k]); });
      if (S.mode !== D.mode) P.set('mode', S.mode); if (S.bm !== D.bm) P.set('bm', S.bm); if (S.wd) P.set('wd', '1');
      history.replaceState(null, '', '#' + P.toString());
    };
    clearTimeout(hashTimer); if (now) run(); else hashTimer = setTimeout(run, 300);
  }


  /* ---------- 共有・案内・画像保存（全ページ共通） ---------- */
  function initExtras() {
    var hb = $('helpBtn'); if (!hb) return;
    var help = $('help');
    function openHelp() { help.hidden = false; }
    function closeHelp() { help.hidden = true; try { localStorage.setItem('helpSeen1', '1'); } catch (e) { } }
    hb.addEventListener('click', openHelp); $('helpClose').addEventListener('click', closeHelp);
    help.addEventListener('click', function (e) { if (e.target === help) closeHelp(); });
    try { if (!localStorage.getItem('helpSeen1') && !location.hash) openHelp(); } catch (e) { }

    var box = $('shareBox');
    function shareUrl() { return location.href; }
    $('shareBtn').addEventListener('click', function () {
      box.hidden = !box.hidden; $('shMsg').textContent = '';
      var u = encodeURIComponent(shareUrl()), t = encodeURIComponent(document.title);
      $('shX').href = 'https://twitter.com/intent/tweet?text=' + t + '&url=' + u;
      $('shLine').href = 'https://social-plugins.line.me/lineit/share?url=' + u;
      if (navigator.share) $('shNative').hidden = false;
    });
    $('shCopy').addEventListener('click', function () {
      var u = shareUrl();
      function ok() { $('shMsg').textContent = 'コピーしました'; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, fallback); else fallback();
      function fallback() { var ta = document.createElement('textarea'); ta.value = u; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (e) { $('shMsg').textContent = 'コピーできませんでした'; } document.body.removeChild(ta); }
    });
    $('shNative').addEventListener('click', function () { navigator.share({ title: document.title, url: shareUrl() }).catch(function () { }); });
    $('imgBtn').addEventListener('click', saveImage);
    if (window.ANALYTICS_TOKEN) {
      var s = document.createElement('script'); s.defer = true; s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
      s.setAttribute('data-cf-beacon', JSON.stringify({ token: window.ANALYTICS_TOKEN })); document.head.appendChild(s);
    }
  }
  function saveDownload(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 500);
  }
  function saveImage() {
    if (!map) return;
    $('imgBtn').disabled = true;
    map.once('render', function () {
      var cv = map.getCanvas(), w = cv.width, h = cv.height, bar = Math.round(Math.max(44, w * 0.045));
      var out = document.createElement('canvas'); out.width = w; out.height = h + bar;
      var g = out.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h + bar); g.drawImage(cv, 0, 0);
      g.fillStyle = '#1f2933'; var fs = Math.round(bar * 0.36); g.font = '600 ' + fs + 'px "Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif'; g.textBaseline = 'middle';
      var line = document.title.split('｜')[0] + '　出典：警察庁「交通事故統計情報のオープンデータ」（本票）を加工して作成（警察庁が作成したものではありません）　背景地図：国土地理院ほか　' + location.origin + location.pathname;
      while (g.measureText(line).width > w - bar * 0.6 && fs > 8) { fs -= 1; g.font = '600 ' + fs + 'px "Hiragino Sans","Yu Gothic UI",Meiryo,sans-serif'; }
      g.fillText(line, bar * 0.3, h + bar / 2);
      out.toBlob(function (b) { $('imgBtn').disabled = false; if (b) saveDownload(b, document.title.split('｜')[0] + '.png'); }, 'image/png');
    });
    map.triggerRepaint();
  }

  /* ---------- 福井版：集計・CSV・学校病院 ---------- */
  var LP = null, FAC = null, LPch = null, CITYN = {}, cityPop = {}, statReady = false;
  var KIND = { es: '小学校', js: '中学校', hs: '高等学校', kg: '幼稚園・こども園', hp: '病院' };
  function initLocal() {
    fetch(CFG.local.pts).then(function (r) { return r.json(); }).then(function (j) { LP = j; initStats(); initInsight(); }).catch(function () { });
    fetch(CFG.local.fac).then(function (r) { return r.json(); }).then(function (rows) {
      FAC = rows;
      var fc = { type: 'FeatureCollection', features: rows.map(function (r) { return { type: 'Feature', properties: { k: r[0], n: r[1] }, geometry: { type: 'Point', coordinates: [r[2], r[3]] } }; }) };
      map.addSource('fac', { type: 'geojson', data: fc });
      map.addLayer({ id: 'fac', type: 'circle', source: 'fac', minzoom: 10, filter: ['in', ['get', 'k'], ['literal', []]], paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 3.5, 14, 6, 17, 9],
        'circle-color': ['match', ['get', 'k'], 'es', '#2e9e5b', 'js', '#1a9aa8', 'hs', '#7b4fb5', 'kg', '#e6a817', 'hp', '#e84f9a', '#555'],
        'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } }, 'pt');
      map.addSource('buf', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      map.addLayer({ id: 'buf-fill', type: 'fill', source: 'buf', paint: { 'fill-color': ['match', ['get', 'r'], 500, '#f08c00', '#2b7bba'], 'fill-opacity': ['match', ['get', 'r'], 500, 0.16, 0.10] } }, 'fac');
      map.addLayer({ id: 'buf-line', type: 'line', source: 'buf', paint: { 'line-color': ['match', ['get', 'r'], 500, '#d97706', '#2b7bba'], 'line-width': 1.6, 'line-dasharray': [4, 2] } }, 'fac');
      ['buf500', 'buf1000'].forEach(function (id) { if ($(id)) $(id).addEventListener('change', facBuffer); });
      map.on('moveend', facBuffer);
      map.on('mousemove', 'fac', function (e) { var f = e.features && e.features[0]; if (!f) return; var t = $('tip'); t.textContent = KIND[f.properties.k] + '：' + f.properties.n; t.hidden = false; t.style.left = (e.point.x + 14) + 'px'; t.style.top = (e.point.y + 14) + 'px'; });
      map.on('mouseleave', 'fac', function () { $('tip').hidden = true; });
      Array.prototype.forEach.call(document.querySelectorAll('input.fac'), function (c) { c.addEventListener('change', facFilter); });
      facFilter(); map.on('moveend', facLabels); map.on('zoomend', facLabels);
    }).catch(function () { });
    Array.prototype.forEach.call(document.querySelectorAll('input[name=stab],input[name=ssort]'), function (r) { r.addEventListener('change', refreshStats); });
    $('csvBtn').addEventListener('click', saveCsv);
  }
  /*INS-BEGIN*/
  /* ---------- この範囲の事故の傾向（ブラウザ内の自動集計。福井県版のみ） ---------- */
  var insOn = false, insMk = [], insTimer = null, insText = '', insHot = [];
  var INS_BAND = [['朝（5〜9時）', 5, 9], ['昼（10〜15時）', 10, 15], ['夕方（16〜19時）', 16, 19], ['夜（20〜4時）', 20, 4]];
  var INS_TY = [['人対車両', 1], ['車両相互', 21], ['車両単独', 41]];
  function insBandOf(h) { for (var k = 0; k < INS_BAND.length; k++) { var b = INS_BAND[k]; if (b[1] <= b[2] ? (h >= b[1] && h <= b[2]) : (h >= b[1] || h <= b[2])) return k; } return 1; }
  function insHas(list, a, b) { return list.indexOf(a) >= 0 || list.indexOf(b) >= 0; }
  var INS_FEAT = [
    { n: '夕方（16〜19時）の事故', f: function (c, i) { return c.h[i] >= 16 && c.h[i] <= 19; }, tip: '夕方は薄暮の時間帯です。早めにライトをつけ、歩行者や自転車の横断に気をつけましょう。' },
    { n: '朝（7〜9時）の事故', f: function (c, i) { return c.h[i] >= 7 && c.h[i] <= 9; }, tip: '通勤・通学の時間帯です。交差点では一時停止と左右の確認を。' },
    { n: '夜間（20〜4時）の事故', f: function (c, i) { return c.h[i] >= 20 || c.h[i] <= 4; }, tip: '夜間は発見が遅れがちです。ハイビームを使い、歩行者は反射材を。' },
    { n: '65歳以上の方が関わる事故', f: function (c, i) { return c.aa[i] === 65 || c.aa[i] === 75 || c.ab[i] === 65 || c.ab[i] === 75; }, tip: '高齢の運転者・歩行者が関わる事故が目立ちます。横断や交差点では、お互いに余裕をもって。' },
    { n: '歩行者が関わる事故', f: function (c, i) { return c.pa[i] === 61 || c.pb[i] === 61; }, tip: '歩行者が関わる事故が多い範囲です。横断歩道では歩行者を優先し、速度を落としましょう。' },
    { n: '自転車が関わる事故', f: function (c, i) { return insHas([51, 52], c.pa[i], c.pb[i]); }, tip: '自転車との出会い頭に注意。右左折のときは、側方・後方の確認を。' },
    { n: '二輪車が関わる事故', f: function (c, i) { var m = [31, 32, 33, 34, 35, 36, 43]; return m.indexOf(c.pa[i]) >= 0 || m.indexOf(c.pb[i]) >= 0; }, tip: '二輪車は死角に入りやすいです。右折や車線変更の前に、よく確認を。' },
    { n: '車両単独の事故', f: function (c, i) { return c.ty[i] === 41; }, tip: 'カーブや路外へのはみ出しなど、単独の事故が目立ちます。速度を抑え、路面の状態に気をつけて。' },
    { n: '雨の日の事故', f: function (c, i) { return c.wx[i] === 3; }, tip: '雨の日はブレーキが効くまでの距離が伸びます。車間距離を広めに。' },
    { n: '雪の日の事故', f: function (c, i) { return c.wx[i] === 5; }, tip: '雪の日は、速度を落として、早めのブレーキを。' },
    { n: '冬（12〜2月）の事故', f: function (c, i) { return c.m[i] === 12 || c.m[i] <= 2; }, tip: '冬は路面の凍結や積雪に注意。時間に余裕をもって出かけましょう。' },
    { n: '土日・祝日の事故', f: function (c, i) { return c.dw[i] === 1 || c.dw[i] === 7 || c.hl[i] === 1; }, tip: '休日は行楽や買い物の車が増えます。普段と違う道では、特にゆとりを。' }
  ];
  function insPlace(idx) {
    var c = LP.cols, cnt = {}, best = '', bn = 0;
    idx.forEach(function (i) {
      var k = c.ch[i] >= 0 ? LP.L[c.ch[i]] : c.city[i] + '|';
      cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > bn) { bn = cnt[k]; best = k; }
    });
    var p = best.split('|'); return ((CITYN[p[0]] || '') + (p[1] ? ' ' + p[1] : '')).trim() || '福井県内';
  }
  function insAnalyze(inr, base, baseN) {
    var c = LP.cols, N = inr.length, r = { N: N };
    r.dead = 0; r.injured = 0; r.fatal = 0;
    var fc = INS_FEAT.map(function () { return 0; }), band = [0, 0, 0, 0], ty = [0, 0, 0, 0], city = {};
    inr.forEach(function (i) {
      r.dead += c.dead[i]; r.injured += c.inj[i]; if (c.ac[i] === 1) r.fatal++;
      INS_FEAT.forEach(function (ft, j) { if (ft.f(c, i)) fc[j]++; });
      band[insBandOf(c.h[i])]++;
      var t = c.ty[i]; ty[t === 1 ? 0 : t === 21 ? 1 : t === 41 ? 2 : 3]++;
      city[c.city[i]] = (city[c.city[i]] || 0) + 1;
    });
    r.band = band; r.ty = ty;
    var tc = Object.keys(city).sort(function (a, b) { return city[b] - city[a]; });
    r.cityTop = tc.length ? CITYN[tc[0]] || '' : ''; r.cityShare = tc.length ? city[tc[0]] / N : 0; r.cityNum = tc.length;
    r.feat = [];
    INS_FEAT.forEach(function (ft, j) {
      var s = fc[j] / N, bs = base[j] / baseN;
      if (fc[j] >= 6 && bs > 0 && s / bs >= 1.25) r.feat.push({ n: ft.n, tip: ft.tip, cnt: fc[j], s: s, bs: bs, ratio: s / bs });
    });
    r.feat.sort(function (a, b) { return b.ratio - a.ratio; }); r.feat = r.feat.slice(0, 4);
    /* 事故が集まっている場所：およそ220m四方のマスで数え、まわり8マスも足して順位をつける */
    var DX = 0.0025, DY = 0.002, cells = {};
    inr.forEach(function (i) {
      var gx = Math.floor(c.lon[i] / DX), gy = Math.floor(c.lat[i] / DY), k = gx + ',' + gy;
      (cells[k] = cells[k] || { gx: gx, gy: gy, idx: [] }).idx.push(i);
    });
    var ks = Object.keys(cells), sm = ks.map(function (k) {
      var q = cells[k], tot = 0, ids = [];
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var o = cells[(q.gx + a) + ',' + (q.gy + b)]; if (o) { tot += o.idx.length; ids = ids.concat(o.idx); } }
      return { gx: q.gx, gy: q.gy, tot: tot, ids: ids };
    }).sort(function (a, b) { return b.tot - a.tot; });
    var picked = [];
    sm.forEach(function (q) {
      if (picked.length >= 3 || q.tot < 5) return;
      for (var k = 0; k < picked.length; k++) if (Math.abs(picked[k].gx - q.gx) <= 2 && Math.abs(picked[k].gy - q.gy) <= 2) return;
      picked.push(q);
    });
    r.hot = picked.map(function (q) {
      var lo = 0, la = 0, f = 0, bd = [0, 0, 0, 0], td = [0, 0, 0, 0];
      q.ids.forEach(function (i) { lo += c.lon[i]; la += c.lat[i]; if (c.ac[i] === 1) f++; bd[insBandOf(c.h[i])]++; var t = c.ty[i]; td[t === 1 ? 0 : t === 21 ? 1 : t === 41 ? 2 : 3]++; });
      var m = q.ids.length, bi = bd.indexOf(Math.max.apply(null, bd)), ti = td.indexOf(Math.max.apply(null, td)), note = [];
      if (ti < 3 && td[ti] / m >= 0.5) note.push(INS_TY[ti][0] + 'が多い');
      if (bd[bi] / m >= 0.4) note.push(INS_BAND[bi][0].replace(/（.*/, '') + 'に多い');
      return { n: m, fatal: f, lon: lo / m, lat: la / m, name: insPlace(q.ids), note: note.join('・') };
    });
    return r;
  }
  function insYears() { return S.y.length === YEARS.length ? YEARS[0] + '〜' + YEARS[YEARS.length - 1] + '年' : S.y.slice().sort().join('・') + '年'; }
  function insFiltered() { return S.y.length < YEARS.length || S.m.length < 12 || S.h0 !== 0 || S.h1 !== 23 || S.w.length < 8 || S.pa || S.ag || S.wx || S.dn || S.ac !== 'all' || S.ty !== 'all'; }
  function insBars(labels, vals, N) {
    return labels.map(function (l, i) { var p = N ? vals[i] / N * 100 : 0; return '<div class="insBar"><span>' + l + '</span><i><b style="width:' + p.toFixed(0) + '%"></b></i><em>' + p.toFixed(0) + '%</em></div>'; }).join('');
  }
  function insClearMk() { insMk.forEach(function (m) { m.remove(); }); insMk = []; }
  function insRender() {
    if (!insOn) return;
    var box = $('insBody');
    if (!LP || !statReady) { box.innerHTML = '<p class="note">データを読み込んでいます…</p>'; setTimeout(insRender, 600); return; }
    var c = LP.cols, n = c.y.length, b = map.getBounds(), w = b.getWest(), e = b.getEast(), s = b.getSouth(), nn = b.getNorth();
    var inr = [], base = INS_FEAT.map(function () { return 0; }), baseN = 0;
    for (var i = 0; i < n; i++) {
      if (!matchPt(i)) continue;
      baseN++; INS_FEAT.forEach(function (ft, j) { if (ft.f(c, i)) base[j]++; });
      if (c.lon[i] >= w && c.lon[i] <= e && c.lat[i] >= s && c.lat[i] <= nn) inr.push(i);
    }
    insClearMk();
    var yr = insYears(), cond = insFiltered() ? '左の条件で絞り込んだ' : '', h = '';
    if (!inr.length) {
      insText = ''; insHot = [];
      box.innerHTML = '<p>この範囲には、' + yr + 'の' + cond + '人身事故がありません。地図を動かすか、左の条件を変えてみてください。</p>';
      return;
    }
    var r = insAnalyze(inr, base, baseN), lines = [];
    insHot = r.hot;
    var where = r.cityShare >= 0.6 ? '主に' + r.cityTop : (r.cityNum > 1 ? r.cityTop + 'ほか' + (r.cityNum - 1) + '市町' : r.cityTop);
    h += '<p class="insMeta">範囲：' + esc(where || '福井県内') + '<br>' + yr + 'の' + cond + '人身事故 <b>' + nf(r.N) + '件</b>（死亡事故 ' + nf(r.fatal) + '件・死者 ' + nf(r.dead) + '人・負傷者 ' + nf(r.injured) + '人）</p>';
    lines.push('【この範囲の事故の傾向】' + (where || '福井県内') + '／' + yr + 'の' + cond + '人身事故 ' + nf(r.N) + '件（死亡事故 ' + r.fatal + '件、死者 ' + r.dead + '人、負傷者 ' + r.injured + '人）');
    h += '<h4>気をつけたい点</h4>';
    if (r.feat.length) {
      h += '<ul class="insList">';
      r.feat.forEach(function (f) {
        h += '<li><b>' + f.n + 'が多め</b>：' + Math.round(f.s * 100) + '%（県内平均 ' + Math.round(f.bs * 100) + '%）<br><span>' + f.tip + '</span></li>';
        lines.push('・' + f.n + 'が多め：' + Math.round(f.s * 100) + '%（県内平均 ' + Math.round(f.bs * 100) + '%）。' + f.tip);
      });
      h += '</ul>';
    } else {
      h += '<p class="note">県内全体と比べて、目立った偏りは見つかりませんでした（件数が少ない場合は、範囲を広げてみてください）。</p>';
      lines.push('・県内全体と比べて、目立った偏りはありません。');
    }
    h += '<h4>事故が集まっている場所</h4>';
    if (r.hot.length) {
      h += '<ol class="insHot">';
      r.hot.forEach(function (q, k) {
        h += '<li data-k="' + k + '"><b>' + esc(q.name) + '付近</b>　' + nf(q.n) + '件' + (q.fatal ? '（うち死亡事故 ' + q.fatal + '件）' : '') + (q.note ? '<br><span>' + esc(q.note) + '</span>' : '') + '</li>';
        lines.push((k + 1) + '. ' + q.name + '付近：' + q.n + '件' + (q.fatal ? '（死亡事故 ' + q.fatal + '件）' : '') + (q.note ? '（' + q.note + '）' : ''));
        var el = document.createElement('div'); el.className = 'insMk'; el.textContent = k + 1;
        insMk.push(new maplibregl.Marker({ element: el }).setLngLat([q.lon, q.lat]).addTo(map));
      });
      h += '</ol><p class="note">約220m四方のマスで数え、まわりも含めて多い順に最大3か所を出しています。クリックで、その場所へ移動します。</p>';
    } else {
      h += '<p class="note">特に集中している場所は見つかりませんでした（件数が少ないか、散らばっています）。</p>';
      lines.push('・特に集中している場所はありません。');
    }
    h += '<h4>時間帯</h4>' + insBars(INS_BAND.map(function (x) { return x[0]; }), r.band, r.N);
    h += '<h4>事故の型</h4>' + insBars(['人対車両', '車両相互', '車両単独', 'その他'], r.ty, r.N);
    h += '<p class="note">警察庁の人身事故データ（物損事故を含まない）を、この画面の範囲で自動集計したものです。過去の傾向を示すもので、これから起きる事故を予測するものではありません。</p>';
    h += '<button type="button" id="insCopy">この結果をコピー</button>';
    insText = lines.join('\n') + '\n（出典：警察庁 交通事故統計情報オープンデータ。福井県交通事故マップ ' + location.origin + location.pathname + '）';
    box.innerHTML = h;
    Array.prototype.forEach.call(box.querySelectorAll('.insHot li'), function (li) { li.addEventListener('click', function () { var q = insHot[+li.dataset.k]; map.flyTo({ center: [q.lon, q.lat], zoom: Math.max(map.getZoom(), 16) }); }); });
    $('insCopy').addEventListener('click', function () {
      var btn = this, ok = function () { btn.textContent = 'コピーしました'; setTimeout(function () { btn.textContent = 'この結果をコピー'; }, 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(insText).then(ok, function () { });
      else { var ta = document.createElement('textarea'); ta.value = insText; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (er) { } document.body.removeChild(ta); }
    });
  }
  function insRefresh() { if (!insOn) return; clearTimeout(insTimer); insTimer = setTimeout(insRender, 250); }
  function insSet(on) {
    insOn = on; $('insight').hidden = !on; $('insBtn').classList.toggle('on', on);
    if (on) { insRender(); } else { insClearMk(); }
  }
  function initInsight() {
    if (!$('insBtn') || !$('insight')) return;
    $('insBtn').addEventListener('click', function () { insSet(!insOn); });
    if ($('insBtn2')) $('insBtn2').addEventListener('click', function () {
      if (window.matchMedia && window.matchMedia('(max-width:760px)').matches) document.body.classList.remove('panel-open');
      insSet(true); setTimeout(function () { if (map) map.resize(); }, 50);
    });
    if ($('insHelpLink')) $('insHelpLink').addEventListener('click', function (e) { e.preventDefault(); $('insHelp').hidden = false; });
    if ($('insHelp')) {
      $('insHelpClose').addEventListener('click', function () { $('insHelp').hidden = true; });
      $('insHelp').addEventListener('click', function (e) { if (e.target === $('insHelp')) $('insHelp').hidden = true; });
    }
    $('insClose').addEventListener('click', function () { insSet(false); });
    map.on('moveend', insRefresh);
  }
  /*INS-END*/

  /* 学校・病院からの距離圏（チェックを入れた瞬間に、いまの地図範囲の分だけ作る） */
  function circlePoly(lng, lat, m) {
    var dLat = m / 111320, dLon = m / (111320 * Math.cos(lat * Math.PI / 180)), ring = [];
    for (var i = 0; i < 48; i++) { var a = i / 48 * 2 * Math.PI; ring.push([lng + dLon * Math.cos(a), lat + dLat * Math.sin(a)]); }
    ring.push(ring[0]); return [ring];
  }
  function facBuffer() {
    var src = map.getSource('buf'); if (!src || !FAC) return;
    var rs = []; if ($('buf500') && $('buf500').checked) rs.push(500); if ($('buf1000') && $('buf1000').checked) rs.push(1000);
    var feats = [];
    if (rs.length && map.getZoom() >= 10 && window.polygonClipping) {
      var on = {}; Array.prototype.forEach.call(document.querySelectorAll('input.fac'), function (c) { if (c.checked) on[c.value] = 1; });
      var b = map.getBounds(), w = b.getWest() - 0.02, e = b.getEast() + 0.02, s = b.getSouth() - 0.015, n = b.getNorth() + 0.015;
      var list = FAC.filter(function (r) { return on[r[0]] && r[2] >= w && r[2] <= e && r[3] >= s && r[3] <= n; }).slice(0, 800);
      rs.forEach(function (m) {
        if (!list.length) return;
        try {
          var u = polygonClipping.union.apply(null, list.map(function (r) { return circlePoly(r[2], r[3], m); }));
          feats.push({ type: 'Feature', properties: { r: m }, geometry: { type: 'MultiPolygon', coordinates: u } });
        } catch (er) { }
      });
    }
    src.setData({ type: 'FeatureCollection', features: feats });
  }
  /* 学校・病院の名称ラベル（ズーム13以上、画面内のみ） */
  var FL = [];
  function facLabels() {
    FL.forEach(function (m) { m.remove(); }); FL = [];
    if (!FAC || map.getZoom() < 13) return;
    var on = {}; Array.prototype.forEach.call(document.querySelectorAll('input.fac'), function (c) { if (c.checked) on[c.value] = 1; });
    var b = map.getBounds(), n = 0, col = { es: '#2e9e5b', js: '#1a9aa8', hs: '#7b4fb5', kg: '#b98400', hp: '#d6337f' };
    for (var i = 0; i < FAC.length && n < 200; i++) {
      var r = FAC[i]; if (!on[r[0]] || !b.contains([r[2], r[3]])) continue;
      var el = document.createElement('div'); el.className = 'facLabel'; el.textContent = r[1]; el.style.color = col[r[0]] || '#333';
      FL.push(new maplibregl.Marker({ element: el, anchor: 'top', offset: [0, 7] }).setLngLat([r[2], r[3]]).addTo(map)); n++;
    }
  }
  function facFilter() {
    var on = Array.prototype.filter.call(document.querySelectorAll('input.fac'), function (c) { return c.checked; }).map(function (c) { return c.value; });
    if (map.getLayer('fac')) map.setFilter('fac', ['in', ['get', 'k'], ['literal', on]]); facLabels(); facBuffer();
  }
  function initStats() {
    if (statReady || !LP || !chReady) return;
    statReady = true;
    AREAS.forEach(function (j) { if (j[5]) CITYN[j[5]] = j[0]; });
    Object.keys(CH).forEach(function (c) { cityPop[c] = CH[c].reduce(function (s, x) { return s + x.p; }, 0); });
    var pos = {}; LPch = LP.L.map(function (k) { return k; });
    refreshStats();
  }
  function matchPt(i) {
    var c = LP.cols;
    if (S.y.indexOf(c.y[i]) < 0) return false;
    if (S.m.length < 12 && S.m.indexOf(c.m[i]) < 0) return false;
    if (S.w.length < 8) {
      var dw = c.dw[i], ok = dw > 0 && S.w.indexOf(dw) >= 0;
      if (!ok && S.w.indexOf(0) >= 0 && c.hl[i] === 1) ok = true;
      if (!ok) return false;
    }
    if (S.h0 !== 0 || S.h1 !== 23) {
      var h = c.h[i];
      if (S.h0 <= S.h1 ? (h < S.h0 || h > S.h1) : (h < S.h0 && h > S.h1)) return false;
    }
    if (S.ac !== 'all' && c.ac[i] !== +S.ac) return false;
    if (S.ty !== 'all' && c.ty[i] !== +S.ty) return false;
    var pg = listOf(PARTY, S.pa); if (pg && pg.indexOf(c.pa[i]) < 0 && pg.indexOf(c.pb[i]) < 0) return false;
    var ag = listOf(AGE, S.ag); if (ag && ag.indexOf(c.aa[i]) < 0 && ag.indexOf(c.ab[i]) < 0) return false;
    if (S.wx && c.wx[i] !== +S.wx) return false;
    if (S.dn && c.dn[i] !== +S.dn) return false;
    return true;
  }
  var nf = function (x) { return x.toLocaleString('ja-JP'); };
  function rankOf(arr, v) { var r = 1; arr.forEach(function (x) { if (x > v) r++; }); return r; }
  function refreshStats() {
    if (!statReady) return;
    var n = LP.cols.y.length, byCh = {}, byCity = {}, total = 0;
    for (var i = 0; i < n; i++) {
      if (!matchPt(i)) continue; total++;
      var k = LP.L[LP.cols.ch[i]]; if (LP.cols.ch[i] >= 0) byCh[k] = (byCh[k] || 0) + 1;
      var c = k ? k.split('|')[0] : LP.cols.city[i]; byCity[c] = (byCity[c] || 0) + 1;
    }
    var tab = document.querySelector('input[name=stab]:checked').value, sortBy = document.querySelector('input[name=ssort]:checked').value;
    var cityRows = Object.keys(CITYN).filter(function (c) { return c; }).map(function (c) { var p = cityPop[c] || 0, m = byCity[c] || 0; return { c: c, name: CITYN[c], n: m, p: p, r: p ? m / p * 1000 : 0 }; });
    var chRows = []; Object.keys(CH).forEach(function (c) { CH[c].forEach(function (x) { var m = byCh[x.key] || 0; chRows.push({ c: c, name: x.n, key: x.key, n: m, p: x.p, r: x.p >= 300 ? m / x.p * 1000 : -1 }); }); });
    // 選択中の地区
    var sel = '', cv = $('chome') ? $('chome').value : '';
    if (cv !== '' && chCity && CH[chCity]) {
      var x = CH[chCity][+cv], row = chRows.filter(function (r) { return r.key === x.key; })[0];
      var rn = rankOf(chRows.map(function (r) { return r.n; }), row.n);
      sel = '<b>' + CITYN[chCity] + ' ' + esc(x.n) + '</b><br>' + nf(row.n) + '件（県内' + nf(chRows.length) + '地区中 ' + rn + '位）<br>人口 ' + nf(row.p) + '人' +
        (row.r >= 0 ? '　千人あたり ' + row.r.toFixed(1) + '件（人口300人以上の地区中 ' + rankOf(chRows.filter(function (r) { return r.r >= 0; }).map(function (r) { return r.r; }), row.r) + '位）' : '　<span style="color:#6b7785">（人口が少ないため人口あたりは出しません）</span>');
    } else if (chCity && CITYN[chCity]) {
      var cr = cityRows.filter(function (r) { return r.c === chCity; })[0];
      sel = '<b>' + CITYN[chCity] + '</b><br>' + nf(cr.n) + '件（17市町中 ' + rankOf(cityRows.map(function (r) { return r.n; }), cr.n) + '位）<br>人口 ' + nf(cr.p) + '人　千人あたり ' + cr.r.toFixed(1) + '件（' + rankOf(cityRows.map(function (r) { return r.r; }), cr.r) + '位）';
    }
    $('statSel').innerHTML = sel + (sel ? '' : '');
    var rows, head;
    if (tab === 'city') {
      rows = cityRows.slice(); head = ['', '市町', '件数', '千人あたり'];
    } else {
      rows = chRows.filter(function (r) { return !chCity || r.c === chCity; });
      head = ['', chCity ? CITYN[chCity] + 'の町丁・字' : '町丁・字（県全体）', '件数', '千人あたり'];
    }
    rows.sort(function (a, b) { return sortBy === 'r' ? (b.r - a.r) || (b.n - a.n) : (b.n - a.n) || (b.r - a.r); });
    if (sortBy === 'r' && tab !== 'city') rows = rows.filter(function (r) { return r.r >= 0; });
    var show = rows.slice(0, tab === 'city' ? 17 : 15);
    var html = '<tr>' + head.map(function (t) { return '<th>' + t + '</th>'; }).join('') + '</tr>';
    show.forEach(function (r, i) {
      var nm = tab === 'city' ? r.name : (chCity ? r.name : (CITYN[r.c] || '') + ' ' + r.name);
      var on = (tab === 'city' && r.c === chCity) || (tab !== 'city' && cv !== '' && CH[chCity] && CH[chCity][+cv].key === r.key);
      html += '<tr class="row' + (on ? ' on' : '') + '" data-c="' + r.c + '" data-n="' + esc(tab === 'city' ? '' : r.name) + '"><td>' + (i + 1) + '</td><td>' + esc(nm) + '</td><td>' + nf(r.n) + '</td><td>' + (r.r >= 0 ? r.r.toFixed(1) : '-') + '</td></tr>';
    });
    $('statTable').innerHTML = html;
    Array.prototype.forEach.call($('statTable').querySelectorAll('tr.row'), function (tr) { tr.addEventListener('click', function () { gotoArea(tr.dataset.c, tr.dataset.n); }); });
    $('statNote').textContent = '条件に合う福井県内の事故：' + nf(total) + '件。千人あたり＝選択期間の合計件数÷令和2年国勢調査の人口×1000' + (tab === 'city' ? '。' : '（人口300人未満の地区は除外）。') + '行をクリックすると地図が移動します。';
    insRefresh();
  }
  function gotoArea(c, name) {
    var idx = -1; AREAS.forEach(function (j, i) { if (j[5] === c) idx = i; });
    if (idx < 0) return;
    $('jump').value = idx; $('jump').dispatchEvent(new Event('change'));
    if (name) {
      var list = CH[c] || [], at = -1; list.forEach(function (x, i) { if (x.n === name) at = i; });
      if (at >= 0) { $('chome').value = at; chomeChange(); }
    }
  }
  function csvq(v) { v = String(v == null ? '' : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function saveCsv() {
    if (!statReady) return;
    var c = LP.cols, n = c.y.length, cv = $('chome').value, key = (cv !== '' && chCity && CH[chCity]) ? CH[chCity][+cv].key : null;
    var rows = [['統計年', '発生月', '発生時', '曜日', '祝日', '事故内容', '死者数', '負傷者数', '事故類型', '昼夜', '天候', '当事者A', '当事者B', '年齢A', '年齢B', '市町', '町丁・字', '緯度', '経度']];
    for (var i = 0; i < n; i++) {
      if (!matchPt(i)) continue;
      var k = c.ch[i] >= 0 ? LP.L[c.ch[i]] : '', cc = k ? k.split('|')[0] : c.city[i];
      if (key && k !== key) continue; if (!key && chCity && cc !== chCity) continue;
      rows.push([c.y[i], c.m[i], c.h[i], lab('dw', c.dw[i]), c.hl[i] === 1 ? '祝日' : '', lab('ac', c.ac[i]), c.dead[i], c.inj[i], lab('ty', c.ty[i]), lab('dn', c.dn[i]), lab('wx', c.wx[i]), lab('pa', c.pa[i]), lab('pb', c.pb[i]), lab('aa', c.aa[i]), lab('ab', c.ab[i]), CITYN[cc] || cc, k ? k.split('|')[1] : '', c.lat[i], c.lon[i]]);
    }
    rows.push([]); rows.push(['出典：警察庁「交通事故統計情報のオープンデータ」（本票）（https://www.npa.go.jp/publications/statistics/koutsuu/opendata/index_opendata.html）を加工して作成（警察庁が作成したものではありません）']);
    var txt = '﻿' + rows.map(function (r) { return r.map(csvq).join(','); }).join('\r\n');
    saveDownload(new Blob([txt], { type: 'text/csv;charset=utf-8' }), '福井県交通事故_条件に合う事故' + (key ? '_' + key.split('|')[1] : (chCity ? '_' + CITYN[chCity] : '')) + '.csv');
  }
  function refreshStats0() { }

  /* ---------- 起動 ---------- */
  loadCB();
  var CITY = {};
  fetch('data/city.json').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (c) { CITY = c; });
  fetch('data/codebook.json').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (j) {
    cb = j; cb.pref = cb.pref || {};
    loadHash(); buildUI(); syncUI(); initMap(); initExtras(); initBoundary();
  });
})();
