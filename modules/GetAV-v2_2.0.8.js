// v2.0.8（2026-12-19 用户令）：getav.co 作主域名（不开 VPN 可直连），getav.me 作备用。
// 两域同一站（页脚品牌 GetAV.NET，API 结构一致，实测 co 的 /api/genres/232 回同款 JSON）。
// api() 取数顺序：co 直连 → me 直连 → dfetch(me) → site-fetch(me)。底稿为 2.0.7
// （2026-12-13 同步猫源确认修复：女优索引、分类排序参数、dfetch 腿），一并保留。
// v2.0.2：AVDB 样式详情修正（真 API 实测）：/api/movies?search= 与 ?genre= 会被站方忽略（恒回全站 61995 条），
// 演员/分类点按与搜索原来全是错内容。改走实测干净的 ID 端点：演员 /api/stars/<id>（白石茉莉奈 103 部，
// JUR-851/840 验真为本人作品）、分类 /api/genres/<id>（巨乳 DLDSS-587/START-654 验真）；搜索改 /api/search?q=
// （演员名搜 20/20 全含该演员）。另修 loadDetail 取影片对象（d.data 即影片本身）与 videoSources 取流。
WidgetMetadata = {
  id: "getav-v2",
  title: "GetAV",
  version: "2.0.8",
  requiredVersion: "0.0.1",
  description: "GetAV - 高清AV在线",
  author: "rewrite",
  site: "https://getav.co",
  detailCacheDuration: 1800,
  modules: [
    { id: "latest", title: "最新", functionName: "loadLatest", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "leak", title: "无码流出", functionName: "loadLeak", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "bigass", title: "大屁股", functionName: "loadBigAss", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "bigboobs", title: "巨乳", functionName: "loadBigBoobs", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "hot", title: "热门", functionName: "loadHot", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "uncensored", title: "无码", functionName: "loadUncensored", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "censored", title: "有码", functionName: "loadCensored", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "actress", title: "女优", functionName: "loadStarIndex", cacheDuration: 3600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "subtitle", title: "字幕", functionName: "loadSubtitle", cacheDuration: 600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "genres", title: "类别", functionName: "loadGenreIndex", cacheDuration: 3600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "series", title: "系列", functionName: "loadSeriesIndex", cacheDuration: 3600, params: [{ name: "page", title: "页码", type: "page" }] },
    { id: "studios", title: "片商", functionName: "loadStudioIndex", cacheDuration: 3600, params: [{ name: "page", title: "页码", type: "page" }] }
  ],
  search: {
    title: "搜索",
    functionName: "searchVideos",
    params: [
      { name: "keyword", title: "关键词", type: "input" },
      { name: "page", title: "页码", type: "page" }
    ]
  }
};

var BASES = ["https://getav.co", "https://getav.me"];
var BASE = BASES[0];

function ok(resp) {
  if (!resp) return false;
  if (resp.ok !== undefined) return !!resp.ok;
  var code = resp.statusCode !== undefined ? resp.statusCode : resp.status;
  return typeof code === "number" ? (code >= 200 && code < 300) : !!resp.data;
}

async function api(path) {
  var urls = [];
  for (var b = 0; b < BASES.length; b++) urls.push(BASES[b] + path);
  urls.push("https://f4-sess-acme-a76e1.vercel.app/api/dfetch?u=" + encodeURIComponent(BASES[1] + path));
  urls.push("https://site-fetch.li768435813.workers.dev/?u=" + encodeURIComponent(BASES[1] + path));
  for (var i = 0; i < urls.length; i++) {
    try {
      var resp = await Widget.http.get(urls[i], {
        headers: { "Accept": "application/json", "User-Agent": "Mozilla/5.0" },
        timeout: 12000
      });
      if (!ok(resp)) continue;
      var d = resp.data;
      if (typeof d === "string") {
        try { var j = JSON.parse(d); if (j && (j.success !== undefined || j.data)) return j; } catch (e) { continue; }
      } else if (d && (d.success !== undefined || d.data)) return d;
    } catch (e) { /* next leg */ }
  }
  return null;
}

var STATIC_HOST = "https://static.worldstatic.com";

function formatPoster(raw) {
  if (!raw) return "";
  var pic = String(raw).trim();
  if (pic.indexOf("//") === 0) pic = "https:" + pic;
  else if (pic.charAt(0) === "/") pic = STATIC_HOST + pic;
  return pic;
}

function toItems(movies) {
  var items = [];
  (movies || []).forEach(function(m) {
    var code = m.code || m.id;
    if (!code) return;
    var poster = formatPoster(m.localImg || m.img || m.poster || "");
    items.push({
      id: "getav_" + code,
      type: "url",
      title: m.title || m.name || "",
      posterUrl: poster,
      posterPath: poster,
      remark: m.duration || "",
      link: "getav://detail/" + code
    });
  });
  return items;
}

async function loadCat(category, params) {
  params = params || {};
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var extra = "";
  if (category === "hot") extra = "&sortBy=views";
  else if (category === "subtitle") extra = "&subtitle=true";
  else if (category === "uncensored" || category === "censored") extra = "&category=" + category;
  var d = await api("/api/movies?limit=24&page=" + page + "&locale=zh" + extra);
  if (!d) return [];
  var movies = (d.data && d.data.movies) || d.movies || [];
  return toItems(movies);
}

async function searchVideos(params) {
  params = params || {};
  var kw = String(params.keyword || "").trim();
  if (!kw) return [];
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var d = await api("/api/search?q=" + encodeURIComponent(kw) + "&limit=20&page=" + page + "&locale=zh");
  if (!d) return [];
  var movies = (d.data && d.data.movies) || d.movies || [];
  return toItems(movies);
}

// 演员/分类 ID 端点（实测干净，见文件头）：/api/stars/<id>、/api/genres/<id> 均自带 movies + pagination
async function starMovies(id, page) {
  var pg = Math.max(1, parseInt(page, 10) || 1);
  var d = await api("/api/stars/" + encodeURIComponent(String(id)) + "?locale=zh&page=" + pg + "&limit=24");
  if (!d) return [];
  var movies = (d.data && d.data.movies) || [];
  return toItems(movies);
}

async function genreMovies(id, page) {
  var pg = Math.max(1, parseInt(page, 10) || 1);
  var d = await api("/api/genres/" + encodeURIComponent(String(id)) + "?locale=zh&page=" + pg + "&limit=20");
  if (!d) return [];
  var movies = (d.data && d.data.movies) || [];
  return toItems(movies);
}

async function seriesMovies(id, page) {
  var pg = Math.max(1, parseInt(page, 10) || 1);
  var d = await api("/api/series/" + encodeURIComponent(String(id)) + "?locale=zh&page=" + pg + "&limit=20");
  if (!d) return [];
  var movies = (d.data && d.data.movies) || [];
  return toItems(movies);
}

async function studioMovies(id, page) {
  var pg = Math.max(1, parseInt(page, 10) || 1);
  var d = await api("/api/studios/" + encodeURIComponent(String(id)) + "?locale=zh&page=" + pg + "&limit=20");
  if (!d) return [];
  var movies = (d.data && d.data.movies) || [];
  return toItems(movies);
}

function taxCard(token, name, count, cover, origName) {
  var card = {
    id: token,
    type: "url",
    title: name,
    name: name,
    link: token,
    mediaType: "movie",
    description: origName || (count != null ? ("共 " + count + " 部") : ""),
    remark: count != null ? (count + " 部") : ""
  };
  if (cover) {
    card.posterPath = cover;
    card.posterUrl = cover;
    card.coverUrl = cover;
    card.backdropPath = cover;
  }
  return card;
}
function taxCoverOf(g) {
  var rm = (g && g.recentMovies) || [];
  for (var i = 0; i < rm.length; i++) {
    var img = rm[i] && (rm[i].localImg || rm[i].img || rm[i].poster);
    if (img) return formatPoster(img);
  }
  return "";
}

async function loadGenreIndex(params) {
  params = params || {};
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var d = await api("/api/genres?locale=zh&limit=100&page=" + page);
  var arr = (d && d.data && d.data.genres) || [];
  return arr.map(function (g) { return taxCard("tag:" + g.id, g.name, g.movieCount, taxCoverOf(g), g.originalName || ""); });
}

async function loadSeriesIndex(params) {
  params = params || {};
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var d = await api("/api/series?locale=zh&limit=100&page=" + page);
  var arr = (d && d.data && d.data.series) || [];
  return arr.map(function (g) { return taxCard("series:" + g.id, g.name, g.movieCount, taxCoverOf(g), g.originalName || ""); });
}

async function loadStudioIndex(params) {
  params = params || {};
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var d = await api("/api/studios?locale=zh&limit=100&page=" + page);
  var arr = (d && d.data && d.data.studios) || [];
  return arr.map(function (g) { return taxCard("studio:" + g.id, g.name, g.movieCount, taxCoverOf(g), g.originalName || ""); });
}

async function loadStarIndex(params) {
  params = params || {};
  var page = Math.max(1, parseInt(params.page, 10) || 1);
  var d = await api("/api/stars?locale=zh&limit=100&page=" + page);
  var arr = (d && d.data && d.data.stars) || [];
  return arr.map(function (g) {
    var cover = g.localAvatar ? STATIC_HOST + g.localAvatar : (g.avatar || taxCoverOf(g));
    return taxCard("actor:" + g.id, g.name, g.movieCount, cover, g.originalName || "");
  });
}

async function loadLeak(p) { return genreMovies("232", p && p.page); }
async function loadBigAss(p) { return genreMovies("230", p && p.page); }
async function loadBigBoobs(p) { return genreMovies("1", p && p.page); }

function taxWorksFor(token, page) {
  var t = String(token || "");
  var pg = Math.max(1, parseInt(page, 10) || 1);
  if (t.indexOf("actor:") === 0) {
    var aid = t.slice(6);
    if (/^\d+$/.test(aid)) return starMovies(aid, pg);
    return searchVideos({ keyword: aid, page: pg });
  }
  if (t.indexOf("tag:") === 0) {
    var gid = t.slice(4);
    if (/^\d+$/.test(gid)) return genreMovies(gid, pg);
    return searchVideos({ keyword: gid, page: pg });
  }
  if (t.indexOf("series:") === 0) return seriesMovies(t.slice(7), pg);
  if (t.indexOf("studio:") === 0) return studioMovies(t.slice(7), pg);
  return searchVideos({ keyword: t, page: pg });
}

// App 可能以 loadList({ peopleId / genreId }) 调演员/分类页
async function loadList(params) {
  params = params || {};
  var token = params.peopleId || params.genreId || params.url || params.link || params.id || params.title || params.name || "";
  token = String(token || "");
  if (!token) return loadCat("latest", params);
  if (token.indexOf("actor:") === 0 || token.indexOf("tag:") === 0 || token.indexOf("series:") === 0 || token.indexOf("studio:") === 0) return taxWorksFor(token, params.page);
  var sm = token.match(/\/stars?\/(\d+)/);
  if (sm) return starMovies(sm[1], params.page);
  var gm = token.match(/\/genres?\/(\d+)/);
  if (gm) return genreMovies(gm[1]);
  if (token.indexOf("/") < 0) return searchVideos({ keyword: token, page: 1 });
  return loadCat("latest", params);
}


// ---- AVDB 样式详情：演员/分类（点按出对应全部内容）----
// 本站是纯 API 站：/api/movies/<code> 返回影片对象。演员/分类字段名站方
// 未定死，这里按常见键防御式取（actress/actors/stars/tags/genres/categories
// 等），有才挂、没有留空、不编造。link 用 actor:/tag: 记号，路由里走 searchVideos。
function taxTrim(v) { return String(v == null ? "" : v).trim(); }

function namesFromValue(v) {
  var out = [];
  if (typeof v === "string") {
    var parts = v.split(",");
    for (var i = 0; i < parts.length; i++) {
      var nm = taxTrim(parts[i]);
      if (nm) out.push({ name: nm, id: "" });
    }
  } else if (Array.isArray(v)) {
    for (var j = 0; j < v.length; j++) {
      var it = v[j];
      if (typeof it === "string") { if (taxTrim(it)) out.push({ name: taxTrim(it), id: "" }); }
      else if (it && typeof it === "object") {
        var nm2 = taxTrim(it.name || it.title || "");
        var id2 = (it.id != null) ? String(it.id) : "";
        var av2 = "";
        if (it.localAvatar) av2 = STATIC_HOST + String(it.localAvatar);
        else if (it.avatar) av2 = String(it.avatar);
        if (nm2) out.push({ name: nm2, id: id2, avatar: av2 });
      }
    }
  } else if (v && typeof v === "object") {
    var nm3 = taxTrim(v.name || v.title || "");
    if (nm3) out.push({ name: nm3, id: (v.id != null) ? String(v.id) : "" });
  }
  return out;
}

function apiTaxFromMovie(m) {
  var peoples = [];
  var genreItems = [];
  var seenP = {};
  var seenG = {};
  var actorKeys = ["actress", "actresses", "actors", "actor", "stars", "star", "performers", "performer", "cast"];
  var tagKeys = ["tags", "tag", "genres", "genre", "categories", "category", "labels"];
  // 系列/片商（producer/publisher）/导演：站方对象带 hex id，走 series:/studio: 记号
  if (m) {
    var extraTax = [
      { v: m.series, tok: "series:", kind: "系列" },
      { v: m.producer, tok: "studio:", kind: "片商" },
      { v: m.publisher, tok: "studio:", kind: "片商" }
    ];
    for (var ei = 0; ei < extraTax.length; ei++) {
      var ev = extraTax[ei].v;
      if (ev && typeof ev === "object" && ev.name && ev.id) {
        var eTok = extraTax[ei].tok + String(ev.id);
        if (!seenG[eTok]) { seenG[eTok] = 1; genreItems.push({ id: eTok, title: String(ev.name), link: eTok }); }
      }
    }
    if (m.director && typeof m.director === "object" && m.director.name) {
      peoples.push({ id: "actor:" + String(m.director.name), title: String(m.director.name), name: String(m.director.name), link: "actor:" + String(m.director.name), role: "导演" });
    }
  }
  var k, arr, q;
  for (k = 0; k < actorKeys.length; k++) {
    if (!m || m[actorKeys[k]] == null) continue;
    arr = namesFromValue(m[actorKeys[k]]);
    for (q = 0; q < arr.length; q++) {
      if (seenP[arr[q].name]) continue;
      seenP[arr[q].name] = 1;
      var aId = arr[q].id || "";
      var aTok = aId ? ("actor:" + aId) : ("actor:" + arr[q].name);
      var aAv = arr[q].avatar || "";
      var pObj = { id: aTok, title: arr[q].name, name: arr[q].name, link: aTok, role: "演员" };
      if (aAv) pObj.avatar = aAv;
      peoples.push(pObj);
    }
  }
  for (k = 0; k < tagKeys.length; k++) {
    if (!m || m[tagKeys[k]] == null) continue;
    arr = namesFromValue(m[tagKeys[k]]);
    for (q = 0; q < arr.length; q++) {
      if (seenG[arr[q].name]) continue;
      seenG[arr[q].name] = 1;
      var gId = arr[q].id || "";
      var gTok = gId ? ("tag:" + gId) : ("tag:" + arr[q].name);
      genreItems.push({ id: gTok, title: arr[q].name, link: gTok });
    }
  }
  return { peoples: peoples, genreItems: genreItems };
}

function taxonomyDetail(url, kind, name, works) {
  if (!Array.isArray(works)) works = [];
  var real = works.filter(function (w) { return w && w.id !== "err" && w.id !== "err_cf" && w.id !== "empty"; });
  return {
    id: url,
    type: "detail",
    mediaType: "movie",
    title: name || kind,
    link: url,
    description: kind + " · 共 " + real.length + " 部作品",
    videoUrl: "",
    childItems: [],
    relatedItems: real.length ? real : works
  };
}


function subExtractCode(text) {
  var t = String(text || "");
  var m = t.match(/FC2-?PPV-?(\d{6,7})/i);
  if (m) return "FC2-PPV-" + m[1];
  m = t.match(/HEYZO-?(\d{4})/i);
  if (m) return "HEYZO-" + m[1];
  m = t.match(/CARIBBEANCOM-?(\d{6})-?(\d{3})/i);
  if (m) return "CARIBBEANCOM-" + m[1] + "-" + m[2];
  m = t.match(/1PONDO-?(\d{6})-?(\d{3})/i);
  if (m) return "1PONDO-" + m[1] + "-" + m[2];
  m = t.match(/\b([A-Za-z]{2,5})-?(\d{3,5})\b/);
  if (m) return (m[1] + "-" + m[2]).toUpperCase();
  return "";
}

// ---- AVDB 回落（loadResource 由 add_lr.py 加入）----
function avdbTierOf(name) {
  var t = String(name || "");
  if (/无码|流出|破解|去码|减码| uncensored|leak|RM|LTX/i.test(t)) return 1;
  return 0;
}
function avdbRowsFromDetail(dd) {
  var rows = [];
  if (!dd || typeof dd !== "object") return rows;
  var eps = dd.episodeItems || dd.childItems || [];
  for (var i = 0; i < eps.length; i++) {
    var e = eps[i] || {};
    var u = String(e.videoUrl || e.url || e.link || "");
    if (!u) continue;
    rows.push({ name: String(e.title || e.name || "播放"), videoUrl: u });
  }
  if (!rows.length && dd.videoUrl) {
    rows.push({ name: String(dd.title || "播放"), videoUrl: String(dd.videoUrl) });
  }
  return rows;
}
function codeFromParams(params) {
  var p = params || {};
  var fields = [p.title, p.seriesName, p.description, p.name, p.link, p.url, p.id];
  for (var i = 0; i < fields.length; i++) {
    var c = subExtractCode(String(fields[i] || ""));
    if (c) return c;
  }
  return "";
}
async function loadResource(params) {
  try {
    var code = codeFromParams(params);
    if (!code) return [];
    var hits = await search({ keyword: code, page: 1 });
    var target = "";
    var normCode = code.toLowerCase().replace(/[-_]/g, "");
    for (var h = 0; h < (hits || []).length; h++) {
      var it = hits[h] || {};
      if (it.id === "err" || it.id === "empty" || it.id === "tip") continue;
      var lk0 = String(it.link || it.id || "");
      var tt0 = String(it.title || "");
      if (lk0.indexOf("/empty") >= 0 || tt0.indexOf("没有找到") >= 0 || tt0.indexOf("没有相关") >= 0 || tt0.toLowerCase().indexOf("not found") >= 0) continue;
      var lk = String(it.link || it.id || "");
      if (!lk) continue;
      var tt = tt0 + " " + lk;
      var cc = subExtractCode(tt).toLowerCase().replace(/[-_]/g, "");
      if (cc && cc === normCode) { target = lk; break; }
      if (!target && tt.toLowerCase().indexOf(code.toLowerCase()) >= 0) target = lk;
    }
    if (!target) return [];
    var dd = await loadDetail(target);
    var rows = avdbRowsFromDetail(dd);
    rows.sort(function (a, b) { return avdbTierOf(b.name) - avdbTierOf(a.name); });
    return rows;
  } catch (e) { return []; }
}

async function loadDetail(link) {
  try {
    // AVDB 样式：点按演员/分类 → 打开该演员/分类的全部影片（走站内搜索）。
    var rawTax = String(link || "");
    if (rawTax.indexOf("actor:") === 0 || rawTax.indexOf("tag:") === 0 || rawTax.indexOf("series:") === 0 || rawTax.indexOf("studio:") === 0) {
      var tTok = rawTax.slice(rawTax.indexOf(":") + 1);
      var tWorks = await taxWorksFor(rawTax, 1);
      var tName = tTok;
      var tKind = rawTax.indexOf("actor:") === 0 ? "演员" : (rawTax.indexOf("series:") === 0 ? "系列" : (rawTax.indexOf("studio:") === 0 ? "片商" : "分类"));
      var tApi = rawTax.indexOf("actor:") === 0 ? "/api/stars/" : (rawTax.indexOf("series:") === 0 ? "/api/series/" : (rawTax.indexOf("studio:") === 0 ? "/api/studios/" : "/api/genres/"));
      var tMeta = await api(tApi + encodeURIComponent(tTok) + "?locale=zh");
      if (tMeta && tMeta.data && tMeta.data.name) tName = tMeta.data.name;
      return taxonomyDetail(rawTax, tKind, tName, tWorks);
    }
    if (rawTax && rawTax.indexOf("/") < 0 && rawTax.indexOf("getav://") !== 0 && !/^[A-Za-z0-9]+-\d+[A-Za-z]*$/.test(rawTax)) {
      var bWorks = await searchVideos({ keyword: rawTax, page: 1 });
      return taxonomyDetail(rawTax, "演员", rawTax, bWorks);
    }
    var code = String(link).replace("getav://detail/", "");
    var d = await api("/api/movies/" + code);
    if (!d) return { id: link, title: "加载失败", link: link };
    var m = (d.data && d.data.movie) || d.data || d.movie || d;
    var videoUrl = m.video_url || m.play_url || m.url || "";
    // 可能有多线路：videoSources（实测 STAR-727 在此，raw_1080p）
    var srcList = m.videoSources || m.sources || [];
    if (!videoUrl && srcList && srcList.length) {
      var pick = null;
      for (var si = 0; si < srcList.length; si++) {
        var sv = srcList[si];
        if (sv && sv.url && String(sv.type || "").indexOf("1080") >= 0) { pick = sv; break; }
      }
      if (!pick) pick = srcList[0];
      videoUrl = (pick && (pick.url || pick.src)) || "";
    }
    var poster = formatPoster(m.localImg || m.img || m.poster || "");
    var ret = {
      id: link,
      type: "detail",
      title: m.title || "",
      link: link,
      posterPath: poster,
      coverUrl: poster,
      backdropPath: poster,
      posterUrl: poster,
      videoUrl: videoUrl,
      playerType: "system",
      episodes: [{ name: "播放", link: link }],
      seasons: [{ seasonNumber: 1, title: "播放", name: "播放", episodes: [{ title: "播放", videoUrl: videoUrl, episodeNumber: 1 }] }],
      episodeItems: [{
        id: link,
        type: "url",
        title: "播放",
        mediaType: "movie",
        posterPath: poster,
        videoUrl: videoUrl,
        link: link,
        episode: 1,
        episodeNumber: 1,
        seasonIndex: 1,
        seasonNumber: 1,
        playerType: "system"
      }]
    };
    ret.childItems = ret.episodeItems;
    // AVDB 样式：影片对象里的演员/分类字段建成 peoples / genreItems（有才挂、没有留空）。
    var tax = apiTaxFromMovie(m);
    if (tax.peoples.length) ret.peoples = tax.peoples;
    if (tax.genreItems.length) ret.genreItems = tax.genreItems;
    return ret;
  } catch (e) {
    return { id: link, title: "加载失败", link: link };
  }
}

async function loadLatest(p) { return loadCat("latest", p); }
async function loadHot(p) { return loadCat("hot", p); }
async function loadUncensored(p) { return loadCat("uncensored", p); }
async function loadCensored(p) { return loadCat("censored", p); }
async function loadSubtitle(p) { return loadCat("subtitle", p); }
async function load4K(p) { return loadCat("4k", p); }
async function loadNew(p) { return loadCat("new-releases", p); }
