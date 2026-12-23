// v1.0.34（2026-12-07，同步猫源已真机确认的竞态修复）：crossEmbeds 改 pending 先行——
//   旧序先查 ts 回 list，详情预热在途（pending 条目 list=[]）时点播放直接拿到 []，
//   整轮跨源被跳过、只剩嗅探转圈；另加跨源空结果立即清缓存重试一轮（照猫源 round 2）。
// v1.0.31（2026-12-04）：最新可往下翻——第 1 页站方首页全部卡片（去重 62 部），
//   第 2 页起三大分类（有码/无码/素人）同页号并行取、交错去重（与猫源 v20 一致）。播放链不动。
// v1.0.30（2026-12-04）：与猫源 v19 同步——分类重排+全量（最新/LTX/无码流出/减码/大屁股/巨乳/
//   演员+其余 36 类，共 43 类；演员配 89 位女优枚举筛选，点女优看她的全部作品；
//   最新改站方首页全部卡片（去重 62 部，翻页返回空，下拉刷新看最新），不再三分类拼接；
//   big-tits/creampie/reducing-mosaic 三处 slug 以 2026-12-04 首页源码为准已换新。播放链不动。
// v1.0.7：AVDB 样式详情：分类小卡片 genreItems + 点按路由（D 组，只做分类）
// SexTB for REX (lai_sextb v1.0.6)
// v1.0.6（2026-11-23）：设备侧 ajax，修全线路转圈。根因：站方现 403 封
//   Cloudflare 出口——Worker /diag 回 FETCH_FAIL 403，Worker /ajax
//   （POST /ajax/player）回 HTTP_403（新鲜 pt/pk 实测）；模块取详情页
//   提 pt 再调 Worker /ajax 必然空手，loadResource 回 null → 全线转圈。
//   修复：POST /ajax/player 改由设备（手机住宅出口，站方不拦）直发，
//   XOR 解 player_enc 也在模块内做；Worker 只剩 /f4（f4scdn 不拦 CF）
//   继续用。Cookie：pt 与 PHPSESSID 同会话绑定，详情页直取时从响应头
//   取 set-cookie，POST 时原样带回；取不到也照发，E_SID/E_TOK 时重取
//   详情页换新 pt 再试一轮。
// v1.0.4（2026-11-21）：每条线探活后出多行——Worker 行（system，探活+实测分辨率）、直解 hls3 行
//   （system，嵌页直解，无 token 的 hls3）、站内嗅探行（app）；F4 行探死时照样留（host 恢复后自愈），
//   不进顶层；顶层取首个活的 system 行；/resolve 改并行；loadResource 点哪条解哪条（多行回落）。
// v1.0.3（2026-11-08）：按用户验收重写播放链——详情页必须出现全部线路
//   可选入口，点哪条播哪条：
//   ① 删模块内令牌流（pt/pk/XOR 解密/ajax/Cookie 双路/逐宿主直解/会话
//   快照共 34 个符号，见删表）：播放只调已部署 sextb-hls Worker v4
//   /resolve（Worker 侧自己取详情页、走完整令牌流、回可播地址），
//   模块内不再取详情页做播放、不发 ajax、不碰 Cookie；
//   ② loadDetail 预解全部线路：F4/SW/DD/FL/ST 五条线同时进 episodes、
//   seasons[0].episodes、episodeItems（24jav 1.1.0 同款结构），集内带
//   videoUrl——F4/SW 为 Worker 直链 playerType "system"，DD/FL/ST 为
//   Worker 回的原 embed、playerType "app" 交 WebView 嗅探；某条线
//   /resolve 解不出时线名照样留出来（videoUrl 回详情页、link 留
//   durl@线 token，点它走 loadResource 再解一次），不整条线消失；
//   详情页取不到（无 html）或解析异常时也照样回五条线（规范五线
//   F4/SW/FL/DD/ST），永不回 0 集、永不只剩一条正片、永不只剩嗅探卡；
//   ③ loadResource 点哪条解哪条（单次 /resolve，指定线解不出回落
//   默认线 ep=0 再试一次，全灭回嗅探行）；已是 Worker 直链或 embed
//   直链的入参直接原样出流，不再误当详情页去解。
// v1.0.2（2026-11-08）：修播放（只动播放链，列表/分类/详情取页不动）：
//   ① loadDetail 加 unwrapLink（App 传卡片对象时旧版 String(对象) 得
//   "[object Object]"，详情取不到、0 集）；②站方改版令牌流——详情页
//   #sextb-player 已无 iframe（旧版 extractDefaultEmbed 恒空），ajax 须带
//   pt（详情页 window.__pt）+ 同会话 PHPSESSID Cookie 否则 403
//   E_TOK_LEN/E_SID（旧版 ajax 不带 pt，15 次全 403，恒回嗅探行）：
//   本版从同次详情页响应取 pt/pk（__pk 做 XOR 解 player_enc，成功后轮换
//   next_pt/next_pk），Cookie 双路——运行侧若回传响应头则显式取
//   Set-Cookie 发 Cookie 头，若不回传则靠 App 共享 Cookie jar；失败重取
//   详情页换新令牌重试一次；默认线无 iframe 时走 ajax episode=0；
//   ③真实播放行 playerType "app"→"system"（Worker 直返行，24jav/
//   chaturbate/hornyjav 同款已证可播；嗅探兜底行仍留 "app"）。
//   真机结论（2026-11-08 06:07，SSIS-804-RM）：1.0.2 仍无法播放——
//   VM nocookie 复现：ajax 30 次全 403 E_SID、F4/SW/裸链全回嗅探行；
//   且 1.0.2 的 loadDetail 只回无 videoUrl 的 token 集（episodes），
//   无 seasons/episodeItems，详情页没有可点的线路入口（用户 06:08
//   补充：压根没有线路选择，F4、SW 都不出）。根治办法即本版 v1.0.3。
WidgetMetadata = {
  id: "lai_sextb",
  title: "SexTB",
  description: "SexTB：最新/有码/无码/素人/中文字幕/无码流出/减码等 28 个分类，线路可选（F4/SW/DD/FL/ST），详情页预解全部线路、每线探活带分辨率、播放走已部署 sextb-hls Worker v6 /ajax",
  author: "lai",
  version: "1.0.44",
  requiredVersion: "0.0.1",
  site: "https://sextb.cc",
  detailCacheDuration: 180,
  modules: [
    {
      title: "搜索",
      functionName: "search",
      cacheDuration: 60,
      params: [
        { name: "keyword", title: "关键词", type: "input", value: "" },
        { name: "page", title: "页码", type: "page", value: "1" }
      ]
    },
    { title: "最新", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "latest" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "LTX", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "ltx" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "无码流出", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "uncensored-leaked" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "减码", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "reducing-mosaic" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "大屁股", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "big-asses" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "巨尻", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "huge-butt" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "巨乳", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "big-tits" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    {
      title: "演员", functionName: "loadList", cacheDuration: 180,
      params: [
        { name: "path", title: "分类", type: "constant", value: "actress" },
        { name: "actress", title: "女优", type: "enumeration", value: "ai-sayama", enumOptions: [
            { title: "Ai Sayama", value: "ai-sayama" },
            { title: "Aika", value: "aika" },
            { title: "Airi", value: "airi" },
            { title: "Aka Asuka", value: "qhcvgnp21" },
            { title: "Akari", value: "akari" },
            { title: "Aki", value: "aki" },
            { title: "Aoi", value: "aoi" },
            { title: "Aya", value: "aya" },
            { title: "Ayaka", value: "ayaka" },
            { title: "Hana", value: "hana" },
            { title: "Hana Haruna", value: "hana-haruna" },
            { title: "Haru", value: "haru" },
            { title: "HIKARI", value: "hikari" },
            { title: "Hikaru", value: "hikaru" },
            { title: "Hikaru Nagi", value: "hikaru-nagi" },
            { title: "Him", value: "him" },
            { title: "HIMARI", value: "himari" },
            { title: "Hina", value: "hina" },
            { title: "Hitomi", value: "hitomi-hitomi-tanaka" },
            { title: "Ichika", value: "ichika" },
            { title: "Julia", value: "julia" },
            { title: "Kaho", value: "kaho" },
            { title: "Kana", value: "kana" },
            { title: "Kanako Ioka", value: "kanako-ioka" },
            { title: "Kanna", value: "kanna" },
            { title: "Kanna Seto", value: "kanna-seto" },
            { title: "Karen", value: "karen" },
            { title: "Mai", value: "mai" },
            { title: "Maki", value: "maki" },
            { title: "Mako", value: "mako" },
            { title: "Mako Oda", value: "mako-oda" },
            { title: "Mari", value: "mari" },
            { title: "Maria", value: "maria" },
            { title: "Marina", value: "marina" },
            { title: "Meari Tachibana", value: "kn257tc95" },
            { title: "Meguri", value: "meguri" },
            { title: "Mei", value: "mei" },
            { title: "Mia", value: "mia" },
            { title: "Mina", value: "mina" },
            { title: "Mina Kitano", value: "mina-kitano" },
            { title: "Minami", value: "minami" },
            { title: "MINAMO", value: "minamo" },
            { title: "Mio", value: "mio" },
            { title: "Miru", value: "miru" },
            { title: "Miu", value: "miu" },
            { title: "Miu Shiromine", value: "miu-shiromine" },
            { title: "Miyu", value: "miyu" },
            { title: "Momo", value: "momo" },
            { title: "Momoka", value: "momoka" },
            { title: "Nagi", value: "nagi" },
            { title: "Nana", value: "nana" },
            { title: "Nanami", value: "nanami" },
            { title: "Nao", value: "nao" },
            { title: "Nao Jinguji", value: "nao-jinguji" },
            { title: "Nene", value: "nene" },
            { title: "Rara Anzai", value: "rara-anzai" },
            { title: "Rei", value: "rei" },
            { title: "Rei Kamiki", value: "rei-kamiki" },
            { title: "Rei Kimura", value: "rei-kimura" },
            { title: "Reiko", value: "reiko" },
            { title: "Ren", value: "ren--ran" },
            { title: "Rena", value: "rena" },
            { title: "Rin", value: "rin" },
            { title: "Rio", value: "rio" },
            { title: "Riri", value: "riri" },
            { title: "Ririko", value: "ririko" },
            { title: "Saeko Matsushita", value: "saeko-matsushita" },
            { title: "Saika Kawakita", value: "saika-kawakita" },
            { title: "Saki", value: "saki" },
            { title: "Sakura", value: "sakura" },
            { title: "Sayuri", value: "sayuri" },
            { title: "Sayuri Hayama", value: "sayuri-hayama" },
            { title: "Shiori", value: "shiori" },
            { title: "Sora", value: "sora" },
            { title: "Suzu", value: "suzu" },
            { title: "Tina", value: "tina" },
            { title: "Tsukasa Aoi", value: "tsukasa-aoi" },
            { title: "Yua", value: "yua" },
            { title: "Yua Mikami", value: "yua-mikami" },
            { title: "YUI", value: "yui" },
            { title: "Yui Hatano", value: "yui-hatano" },
            { title: "Yuka", value: "yuka" },
            { title: "Yuki", value: "yuki" },
            { title: "Yumi", value: "yumi" },
            { title: "Yumi Kazama", value: "yumi-kazama" },
            { title: "Yuna", value: "yuna" },
            { title: "Yuri", value: "yuri" },
            { title: "Yuri Oshikawa", value: "yuri-oshikawa" },
            { title: "Yuu", value: "yuu" }
        ] },
        { name: "page", title: "页码", type: "page", value: "1" }
      ]
    },
    { title: "有码", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "censored" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "无码", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "uncensored" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "素人", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "amateur" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "中文字幕", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "subtitle" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "英字幕", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "english-subtitle" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "数码有码", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "digital-mosaic" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "低马赛克", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "minimal-mosaic" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "肛交", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "anal" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "AV偶像", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "av-idol" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "美少女", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "beautiful-girl" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "美鲍", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "beautiful-pussy" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "口交", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "blowjob" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "捆绑", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "bondage" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "口爆", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "bukkake" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "人妻", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "cheating-wife" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "Cosplay", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "cosplay" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "中出", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "creampie" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "射精", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "cumshot" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "深喉", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "deep-throat" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "后入", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "doggy-style" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "剧情", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "drama" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "颜射", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "facials" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "FC2", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "fc2" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "精选女优", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "featured-actress" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "蕾丝", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "lesbian" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "女仆", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "maid" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "按摩", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "massage" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "成熟女性", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "mature-woman" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "熟女", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "milf" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "护士", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "nurse" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "OL", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "office-lady" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "学生", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "school-girl" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "潮吹", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "squirting" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "少女", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "teen" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "3P4P", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "threesome" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    { title: "偷拍", functionName: "loadList", cacheDuration: 180, params: [ { name: "path", title: "分类", type: "constant", value: "voyeur" }, { name: "page", title: "页码", type: "page", value: "1" } ] },
    {
      id: "loadResource",
      title: "SexTB播放源",
      description: "点播所选线路：按线路名出流（F4/SW/PM/FL/DD…），全灭时交网页嗅探兜底",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 0,
      params: []
    }
  ],
  search: {
    title: "搜索",
    functionName: "search",
    params: [
      { name: "keyword", title: "关键词", type: "input" },
      { name: "page", title: "页码", type: "page" }
    ]
  }
};

var HOSTS = ["https://sextb.cc", "https://sextb.net"];
var SITE = HOSTS[0];
var UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
var REFERER = SITE + "/";
// SexTB 专用 HLS 代理 Worker（用户已部署，沿用蜘蛛写死地址）
var SEXTB_WORKER = "https://sextb-hls.li768435813.workers.dev";

// 核心分类（与蜘蛛 CATS 一致；2026-12-04 v1.0.30 按用户令重排 + 全量分类）
// 顺序：最新 / LTX / 无码流出 / 减码 / 大屁股 / 巨乳 / 演员（枚举筛选卡片）/ 其余全部分类
// slug 以 2026-12-04 首页源码为准（big-tits/creampie/reducing-mosaic 三处已换新 slug）
var CATS = [
  { type_id: "latest", type_name: "最新" },
  { type_id: "ltx", type_name: "LTX", slug: "ltx-encode-s69gd8nr" },
  { type_id: "uncensored-leaked", type_name: "无码流出", slug: "uncensored-leaked-8iodxgmu" },
  { type_id: "reducing-mosaic", type_name: "减码", slug: "reducing-mosaic-jq0v0jfe" },
  { type_id: "big-asses", type_name: "大屁股", slug: "big-asses-5wu4ywmm" },
  { type_id: "huge-butt", type_name: "巨尻" },
  { type_id: "big-tits", type_name: "巨乳", slug: "big-tits-31o5h91z" },
  { type_id: "actress", type_name: "演员" },
  { type_id: "censored", type_name: "有码", slug: "censored" },
  { type_id: "uncensored", type_name: "无码", slug: "uncensored-dc02d84q" },
  { type_id: "amateur", type_name: "素人", slug: "amateur-9yvovjqr" },
  { type_id: "subtitle", type_name: "中文字幕", slug: "subtitle" },
  { type_id: "english-subtitle", type_name: "英字幕", slug: "english-subtitle-8rpwhwew" },
  { type_id: "digital-mosaic", type_name: "数码有码", slug: "digital-mosaic-merf7vyh" },
  { type_id: "minimal-mosaic", type_name: "低马赛克", slug: "minimal-mosaic-csskw5dg" },
  { type_id: "anal", type_name: "肛交", slug: "anal-i110qb2f" },
  { type_id: "av-idol", type_name: "AV偶像", slug: "av-idol-iehlutfv" },
  { type_id: "beautiful-girl", type_name: "美少女", slug: "beautiful-girl-gfj6q48a" },
  { type_id: "beautiful-pussy", type_name: "美鲍", slug: "beautiful-pussy-8f77qp0x" },
  { type_id: "blowjob", type_name: "口交", slug: "blowjob-6w43evzo" },
  { type_id: "bondage", type_name: "捆绑", slug: "bondage-wywuaggb" },
  { type_id: "bukkake", type_name: "口爆", slug: "bukkake-x1shvx5k" },
  { type_id: "cheating-wife", type_name: "人妻", slug: "cheating-wife-5t8dbpw4" },
  { type_id: "cosplay", type_name: "Cosplay", slug: "cosplay-d5rzeneh" },
  { type_id: "creampie", type_name: "中出", slug: "creampie-3zhce80d" },
  { type_id: "cumshot", type_name: "射精", slug: "cumshot-6tipk14z" },
  { type_id: "deep-throat", type_name: "深喉", slug: "deep-throat-mdtpchzx" },
  { type_id: "doggy-style", type_name: "后入", slug: "doggy-style-qvhstnax" },
  { type_id: "drama", type_name: "剧情", slug: "drama-77m63t0l" },
  { type_id: "facials", type_name: "颜射", slug: "facials-h095hk17" },
  { type_id: "fc2", type_name: "FC2", slug: "fc2" },
  { type_id: "featured-actress", type_name: "精选女优", slug: "featured-actress-voyryejw" },
  { type_id: "lesbian", type_name: "蕾丝", slug: "lesbian-9akyznh5" },
  { type_id: "maid", type_name: "女仆", slug: "maid-vkrzm0oo" },
  { type_id: "massage", type_name: "按摩", slug: "massage-0ypm730h" },
  { type_id: "mature-woman", type_name: "成熟女性", slug: "mature-woman-pj7rh291" },
  { type_id: "milf", type_name: "熟女", slug: "milf-k01m582n" },
  { type_id: "nurse", type_name: "护士", slug: "nurse-kor7sr6n" },
  { type_id: "office-lady", type_name: "OL", slug: "office-lady-pjv31x9c" },
  { type_id: "school-girl", type_name: "学生", slug: "school-girl-aze0q30d" },
  { type_id: "squirting", type_name: "潮吹", slug: "squirting-1t5r5wb9" },
  { type_id: "teen", type_name: "少女", slug: "teen-gk3kz0pk" },
  { type_id: "threesome", type_name: "3P4P", slug: "threesome--foursome-3r7836if" },
  { type_id: "voyeur", type_name: "偷拍", slug: "voyeur-9thq5fr5" }
];

// 女优枚举筛选（2026-12-04 v1.0.30：从用户发的首页源码提取，去重 89 位；名字型 slug 优先，hash 型兜底）
var ACTRESSES = [
  { n: "Ai Sayama", v: "ai-sayama" }, { n: "Aika", v: "aika" }, { n: "Airi", v: "airi" }, { n: "Aka Asuka", v: "qhcvgnp21" },
  { n: "Akari", v: "akari" }, { n: "Aki", v: "aki" }, { n: "Aoi", v: "aoi" }, { n: "Aya", v: "aya" },
  { n: "Ayaka", v: "ayaka" }, { n: "Hana", v: "hana" }, { n: "Hana Haruna", v: "hana-haruna" }, { n: "Haru", v: "haru" },
  { n: "HIKARI", v: "hikari" }, { n: "Hikaru", v: "hikaru" }, { n: "Hikaru Nagi", v: "hikaru-nagi" }, { n: "Him", v: "him" },
  { n: "HIMARI", v: "himari" }, { n: "Hina", v: "hina" }, { n: "Hitomi", v: "hitomi-hitomi-tanaka" }, { n: "Ichika", v: "ichika" },
  { n: "Julia", v: "julia" }, { n: "Kaho", v: "kaho" }, { n: "Kana", v: "kana" }, { n: "Kanako Ioka", v: "kanako-ioka" },
  { n: "Kanna", v: "kanna" }, { n: "Kanna Seto", v: "kanna-seto" }, { n: "Karen", v: "karen" }, { n: "Mai", v: "mai" },
  { n: "Maki", v: "maki" }, { n: "Mako", v: "mako" }, { n: "Mako Oda", v: "mako-oda" }, { n: "Mari", v: "mari" },
  { n: "Maria", v: "maria" }, { n: "Marina", v: "marina" }, { n: "Meari Tachibana", v: "kn257tc95" }, { n: "Meguri", v: "meguri" },
  { n: "Mei", v: "mei" }, { n: "Mia", v: "mia" }, { n: "Mina", v: "mina" }, { n: "Mina Kitano", v: "mina-kitano" },
  { n: "Minami", v: "minami" }, { n: "MINAMO", v: "minamo" }, { n: "Mio", v: "mio" }, { n: "Miru", v: "miru" },
  { n: "Miu", v: "miu" }, { n: "Miu Shiromine", v: "miu-shiromine" }, { n: "Miyu", v: "miyu" }, { n: "Momo", v: "momo" },
  { n: "Momoka", v: "momoka" }, { n: "Nagi", v: "nagi" }, { n: "Nana", v: "nana" }, { n: "Nanami", v: "nanami" },
  { n: "Nao", v: "nao" }, { n: "Nao Jinguji", v: "nao-jinguji" }, { n: "Nene", v: "nene" }, { n: "Rara Anzai", v: "rara-anzai" },
  { n: "Rei", v: "rei" }, { n: "Rei Kamiki", v: "rei-kamiki" }, { n: "Rei Kimura", v: "rei-kimura" }, { n: "Reiko", v: "reiko" },
  { n: "Ren", v: "ren--ran" }, { n: "Rena", v: "rena" }, { n: "Rin", v: "rin" }, { n: "Rio", v: "rio" },
  { n: "Riri", v: "riri" }, { n: "Ririko", v: "ririko" }, { n: "Saeko Matsushita", v: "saeko-matsushita" }, { n: "Saika Kawakita", v: "saika-kawakita" },
  { n: "Saki", v: "saki" }, { n: "Sakura", v: "sakura" }, { n: "Sayuri", v: "sayuri" }, { n: "Sayuri Hayama", v: "sayuri-hayama" },
  { n: "Shiori", v: "shiori" }, { n: "Sora", v: "sora" }, { n: "Suzu", v: "suzu" }, { n: "Tina", v: "tina" },
  { n: "Tsukasa Aoi", v: "tsukasa-aoi" }, { n: "Yua", v: "yua" }, { n: "Yua Mikami", v: "yua-mikami" }, { n: "YUI", v: "yui" },
  { n: "Yui Hatano", v: "yui-hatano" }, { n: "Yuka", v: "yuka" }, { n: "Yuki", v: "yuki" }, { n: "Yumi", v: "yumi" },
  { n: "Yumi Kazama", v: "yumi-kazama" }, { n: "Yuna", v: "yuna" }, { n: "Yuri", v: "yuri" }, { n: "Yuri Oshikawa", v: "yuri-oshikawa" },
  { n: "Yuu", v: "yuu" },
];

function t(v) {
  return String(v == null ? "" : v).trim();
}

function clean(s) {
  return t(s)
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ");
}

function fixUrl(u) {
  u = t(u);
  if (!u) return "";
  if (u.indexOf("//") === 0) return "https:" + u;
  if (u.charAt(0) === "/") return SITE + u;
  if (/^https?:\/\//.test(u)) return u;
  return SITE + "/" + u;
}

function hostOf(u) {
  var m = String(u || "").match(/^https?:\/\/([^/]+)/i);
  return m ? m[1].toLowerCase() : "";
}

function originOf(u) {
  var m = String(u || "").match(/^(https?:\/\/[^/]+)/i);
  return m ? m[1] : "";
}

function codeOf(u) {
  var path = String(u || "").split("?")[0].split("#")[0];
  var parts = path.split("/").filter(function (x) { return x !== ""; });
  return parts.length ? parts[parts.length - 1] : "";
}

function pathOf(url) {
  var u = t(url);
  var m = u.match(/^https?:\/\/[^/]+(\/.*)$/i);
  if (m) return m[1];
  return u.charAt(0) === "/" ? u : "/" + u;
}

// 拦截/验证页判定（与蜘蛛 isBlockedPage 一致，只认拦截页特有文案）
function isBlockedPage(html) {
  if (!html || typeof html !== "string") return true;
  if (html.length < 500) return true;
  var head = html.slice(0, 3000);
  if (/Your request was blocked/i.test(head)) return true;
  if (/<title>[^<]*(Just a moment|Attention Required)/i.test(head)) return true;
  if (/Performing security verification/i.test(head)) return true;
  if (/Sorry, you have been blocked/i.test(head)) return true;
  return false;
}

function pageHeaders(referer, extra) {
  var h = {
    "User-Agent": UA,
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.7",
    "Referer": referer || REFERER
  };
  if (extra) for (var k in extra) h[k] = extra[k];
  return h;
}

function sxResolveUrl(rel, base) {
  rel = String(rel || "").trim();
  if (!rel) return "";
  if (/^https?:\/\//i.test(rel)) return rel;
  var bm = String(base || "").match(/^(https?:\/\/[^/]+)(\/[^?#]*)?/i);
  if (!bm) return rel;
  if (rel.indexOf("//") === 0) return bm[1].split(":")[0] + ":" + rel;
  if (rel.charAt(0) === "/") return bm[1] + rel;
  var dir = (bm[2] || "/").replace(/[^/]*$/, "");
  return bm[1] + dir + rel;
}
async function rawGetText(url, headers) {
  // 2026-12-12 照猫源：每域名 10 秒、手动跟跳（Widget.http 不自动跟 301/302，
  // sextb 跳转时旧版拿到空体直接判失败，列表全灭）
  var cur = url;
  for (var hop = 0; hop < 4; hop++) {
    try {
      var res = await Widget.http.get(cur, { headers: headers, timeout: 10000 });
      var hh = (res && res.headers) || {};
      var loc = hh.location || hh.Location || "";
      if (res && res.status >= 300 && res.status < 400 && loc) { cur = sxResolveUrl(loc, cur); continue; }
      var body = res && res.data != null ? (typeof res.data === "string" ? res.data : JSON.stringify(res.data)) : "";
      if (body && !isBlockedPage(body)) return body;
      return "";
    } catch (e) { return ""; }
  }
  return "";
}

// jina reader 兜底（直连全失败时用，与蜘蛛 fetchViaJina 一致）
async function fetchViaJina(host, path) {
  var jinaUrl = "https://r.jina.ai/" + host + path;
  try {
    // 照猫源：jina 40 秒、失败重试一次（10 秒在手机上常超时，列表兜底全灭）
    for (var ja = 0; ja < 2; ja++) {
      var res = await Widget.http.get(jinaUrl, { headers: { "User-Agent": UA, "x-respond-with": "html" }, timeout: 40000 });
      var body = res && res.data != null ? String(res.data) : "";
      if (body && !isBlockedPage(body) && (body.indexOf("tray-item") >= 0 || body.length > 5000)) return body;
    }
  } catch (e) { /* 失败返回空 */ }
  return "";
}

// 多域名 failover 取本站页面：.cc/.net 直连，全失败再逐个走 jina
async function getHtml(url, extraHeaders) {
  var host = hostOf(url);
  if (!/sextb\.(net|cc)$/.test(host)) {
    // 非本站 URL（embed 页等）直接原地址请求，不做拦截页判定
    try {
      var res = await Widget.http.get(url, { headers: pageHeaders(host ? "https://" + host + "/" : REFERER, extraHeaders) });
      var body = res && res.data != null ? (typeof res.data === "string" ? res.data : JSON.stringify(res.data)) : "";
      return body || "";
    } catch (e) { return ""; }
  }
  var path = pathOf(url);
  var order = [];
  var first = "https://" + host;
  if (HOSTS.indexOf(first) >= 0) order.push(first);
  for (var i = 0; i < HOSTS.length; i++) if (order.indexOf(HOSTS[i]) < 0) order.push(HOSTS[i]);
  for (var j = 0; j < order.length; j++) {
    var html = await rawGetText(order[j] + path, pageHeaders(order[j] + "/", extraHeaders));
    if (html) {
      return html;
    }
  }
  for (var k = 0; k < order.length; k++) {
    var jh = await fetchViaJina(order[k], path);
    if (jh) {
      return jh;
    }
  }
  return "";
}

// ================= 列表 / 搜索 / 详情 =================

// 卡片解析（与蜘蛛 parseCards 一致）：div.tray-item > a[href="/{code}"]
// 封面取 data-src（src 是 default-cover 占位图），标题取 img alt，番号取 tray-item-code
var SX_CODE_CACHE = {};
function sxCacheCode(durl, code) {
  if (!durl || !code) return;
  SX_CODE_CACHE[durl] = String(code);
  var keys = Object.keys(SX_CODE_CACHE);
  if (keys.length > 3000) delete SX_CODE_CACHE[keys[0]];
}
function parseCards(html) {
  var out = [];
  var seen = {};
  var re = /<div class="tray-item(?:\s[^"]*)?">\s*<a\s[^>]*href="(?:https?:\/\/sextb\.(?:net|cc))?(\/[a-z0-9][a-z0-9\-]{3,40})"[^>]*>/gi;
  var m;
  while ((m = re.exec(html)) !== null) {
    var path = m[1];
    if (seen[path]) continue;
    seen[path] = true;
    var win = html.slice(m.index, m.index + 2500);
    var title = "";
    var altM = win.match(/<img[^>]+alt="([^"]+)"/);
    if (altM) title = clean(altM[1]);
    var pic = "";
    var dsM = win.match(/data-src="(https?:\/\/[^"]+)"/) || win.match(/data-src="(\/\/[^"]+)"/);
    if (dsM && dsM[1].indexOf("default-cover") < 0) pic = fixUrl(dsM[1]);
    if (!pic) {
      var srcM = win.match(/<img[^>]+src="(https?:\/\/[^"]+)"/) || win.match(/<img[^>]+src="(\/\/[^"]+)"/);
      if (srcM && srcM[1].indexOf("default-cover") < 0) pic = fixUrl(srcM[1]);
    }
    var code = "";
    var cdM = win.match(/tray-item-code">([^<]+)</);
    if (cdM) code = clean(cdM[1]);
    var link = fixUrl(path);
    if (code) sxCacheCode(link, code);
    out.push({
      id: link,
      type: "url",
      title: title || code || path.replace(/^\//, ""),
      posterPath: pic,
      coverUrl: pic,
      backdropPath: pic,
      link: link,
      description: code,
      mediaType: "movie"
    });
  }
  return out;
}

function catOf(tid) {
  for (var i = 0; i < CATS.length; i++) if (CATS[i].type_id === tid) return CATS[i];
  return CATS[0];
}

function catUrl(cat, page) {
  if (cat.type_id === "latest") {
    return page > 1 ? SITE + "/pg-" + page : SITE + "/";
  }
  var slug = cat.slug || cat.type_id;
  var base = slug.indexOf("/") >= 0 ? SITE + "/" + slug : SITE + "/genre/" + slug;
  return page > 1 ? base + "/pg-" + page : base;
}

// 巨尻分类（2026-12-06 用户令加在大屁股后）：站方 genre slug 带随机后缀，
// 现取 /genres 自动找（30 分钟缓存）；找不到时回诊断卡列候选。
var HB_CACHE = { slug: "", ts: 0, cands: [] };
async function resolveHugeButtSlug() {
  if (HB_CACHE.slug && Date.now() - HB_CACHE.ts < 30 * 60 * 1000) return HB_CACHE.slug;
  var html = "";
  try { html = await getHtml(SITE + "/genres"); } catch (e) { html = ""; }
  var found = [];
  var re = /<a[^>]*href="\/genre\/([a-z0-9-]+)"[^>]*>([^<]*)/gi;
  var m;
  while ((m = re.exec(html)) !== null) found.push([m[1], t(m[2])]);
  if (!found.length) {
    var re2 = /\/genre\/([a-z0-9-]+)/gi;
    while ((m = re2.exec(html)) !== null) found.push([m[1], ""]);
  }
  HB_CACHE.cands = [];
  for (var ci = 0; ci < found.length; ci++) {
    if (/butt|ass/i.test(found[ci][0]) || /butt|ass/i.test(found[ci][1])) HB_CACHE.cands.push(found[ci][0]);
  }
  var pick = null;
  for (var pi = 0; pi < found.length; pi++) { if (/huge butt|big butt|giant butt|huge ass/i.test(found[pi][1])) { pick = found[pi]; break; } }
  if (!pick) for (var pj = 0; pj < found.length; pj++) { if (/^(huge-butt|big-butt|giant-butt|huge-ass|big-ass)-/.test(found[pj][0])) { pick = found[pj]; break; } }
  HB_CACHE.slug = pick ? pick[0] : "";
  HB_CACHE.ts = Date.now();
  return HB_CACHE.slug;
}

async function loadList(params) {
  params = params || {};
  var page = parseInt(params.page, 10) || 1;
  var tid = t(params.path || params.cat || "latest");
  try {
    if (tid === "huge-butt") {
      var hbSlug = await resolveHugeButtSlug();
      if (!hbSlug) return [{ id: "diag", type: "url", title: "巨尻地址没找到（截图发我）", description: "候选:" + (HB_CACHE.cands.join(",") || "无") }];
      var hbUrl = SITE + "/genre/" + hbSlug + (page > 1 ? "/pg-" + page : "");
      var hbHtml = await getHtml(hbUrl);
      if (!hbHtml) return [{ id: "err", type: "url", title: "载入失败（站点无响应或被拦截）" }];
      var hbList = parseCards(hbHtml);
      for (var hpi = 0; hpi < Math.min(8, hbList.length); hpi++) {
        var hpu = hbList[hpi] && hbList[hpi].link ? String(hbList[hpi].link) : "";
        if (hpu) crossEmbeds(hpu, "").catch(function () {});
      }
      return hbList.length ? hbList : [{ id: "empty", type: "url", title: "没有找到相关影片" }];
    }
    if (tid === "actress") {
      // v1.0.30：演员分类——枚举筛女优（默认第一位），点女优看她的全部作品。
      var av = t(params.actress || params.model || "");
      var okAv = false;
      for (var ai = 0; ai < ACTRESSES.length; ai++) { if (ACTRESSES[ai].v === av) { okAv = true; break; } }
      if (!okAv) av = ACTRESSES[0].v;
      var aUrl = SITE + "/actress/" + av;
      if (page > 1) aUrl += "/pg-" + page;
      var aHtml = await getHtml(aUrl);
      if (!aHtml) return [{ id: "err", type: "url", title: "载入失败（站点无响应或被拦截）" }];
      var aList = parseCards(aHtml);
      for (var api = 0; api < Math.min(8, aList.length); api++) {
        var apu = aList[api] && aList[api].link ? String(aList[api].link) : "";
        if (apu) crossEmbeds(apu, "").catch(function () {});
      }
      return aList.length ? aList : [{ id: "empty", type: "url", title: "没有找到相关影片" }];
    }
    if (tid === "latest") {
      // v1.0.31：最新可往下翻。第 1 页 = 站方首页全部卡片（去重 62 部）；
      // 第 2 页起 = 三大分类（有码/无码/素人）同页号并行取、交错去重，继续往下翻。
      // （首页本身无翻页，翻页只能靠分类页续；第 1 页与分类第 1 页内容有重叠，
      //  故第 2 页起直接取分类第 2 页，避免重复。与猫源 v20 一致。）
      if (page === 1) {
        var homeHtml = await getHtml(SITE + "/");
        if (!homeHtml) return [{ id: "err", type: "url", title: "载入失败（站点无响应或被拦截）" }];
        var homeList = parseCards(homeHtml);
        for (var hp = 0; hp < Math.min(8, homeList.length); hp++) {
          var hpu = homeList[hp] && homeList[hp].link ? String(homeList[hp].link) : "";
          if (hpu) crossEmbeds(hpu, "").catch(function () {});
        }
        return homeList.length ? homeList : [{ id: "empty", type: "url", title: "没有找到相关影片" }];
      }
      var latestCats = [catOf("censored"), catOf("uncensored"), catOf("amateur")];
      var htmls = await Promise.all(latestCats.map(function (c) { return getHtml(catUrl(c, page)).catch(function () { return ""; }); }));
      var per = htmls.map(function (h) { return h ? parseCards(h) : []; });
      var merged = [];
      var seenM = {};
      var maxLen = Math.max(per[0].length, per[1].length, per[2].length);
      for (var mi = 0; mi < maxLen; mi++) {
        for (var mj = 0; mj < per.length; mj++) {
          var it = per[mj][mi];
          if (it && it.id && !seenM[it.id]) { seenM[it.id] = true; merged.push(it); }
        }
      }
      for (var pi2 = 0; pi2 < Math.min(8, merged.length); pi2++) {
        var pu2 = merged[pi2] && merged[pi2].link ? String(merged[pi2].link) : "";
        if (pu2) crossEmbeds(pu2, "").catch(function () {});
      }
      return merged.length ? merged : [{ id: "empty", type: "url", title: "没有更多内容" }];
    }
    var html = await getHtml(catUrl(catOf(tid), page));
    if (!html) return [{ id: "err", type: "url", title: "载入失败（站点无响应或被拦截）" }];
    var list = parseCards(html);
    for (var pi = 0; pi < Math.min(8, list.length); pi++) {
      var pu = list[pi] && list[pi].link ? String(list[pi].link) : "";
      if (pu) crossEmbeds(pu, "").catch(function () {});
    }
    return list.length ? list : [{ id: "empty", type: "url", title: "没有找到相关影片" }];
  } catch (e) {
    return [{ id: "err", type: "url", title: "载入失败: " + String((e && e.message) || e).slice(0, 50) }];
  }
}

function pickKeyword(params) {
  if (params == null) return "";
  if (typeof params === "string" || typeof params === "number") return String(params).trim();
  var keys = ["keyword", "q", "search", "text", "query", "wd", "key"];
  for (var i = 0; i < keys.length; i++) {
    if (params[keys[i]]) return String(params[keys[i]]).trim();
  }
  return "";
}

async function search(params) {
  params = params || {};
  var wd = pickKeyword(params);
  var page = parseInt(params.page, 10) || 1;
  if (!wd) return [{ id: "tip", type: "url", title: "输入关键词搜索" }];
  var url = SITE + "/search/" + encodeURIComponent(wd);
  if (page > 1) url += "/pg-" + page;
  try {
    var html = await getHtml(url);
    if (!html) return [{ id: "err", type: "url", title: "搜索失败（站点无响应或被拦截）" }];
    var list = parseCards(html);
    return list.length ? list : [{ id: "empty", type: "url", title: "没有找到相关影片" }];
  } catch (e) {
    return [{ id: "err", type: "url", title: "搜索失败: " + String((e && e.message) || e).slice(0, 50) }];
  }
}

// 从详情页提取 filmId 和服务器（episode）列表
function extractPlayerInfo(html) {
  var filmId = "";
  var fm = html.match(/filmId\s*[:=]\s*["']?(\d+)/);
  if (fm) filmId = fm[1];
  var episodes = [];
  var re = /<button[^>]*class="[^"]*btn-player episode[^"]*"[^>]*data-source="(\d+)"[^>]*data-id="(\d+)"[^>]*>(?:<i[^>]*><\/i>)?\s*([A-Z0-9]+)</g;
  var m;
  while ((m = re.exec(html)) !== null) {
    episodes.push({ filmId: m[1], episode: m[2], name: m[3] });
  }
  return { filmId: filmId, episodes: episodes };
}

// ================= 线路分集 + 点播解析（v1.0.1） =================

// 线路 token：<详情页>@<线路真名>（如 https://sextb.cc/jur-914@SW）；
// 无后缀 = 默认链；"sniff:" 前缀 = 网页嗅探兜底。
function lineToken(durl, line) {
  return durl + "@" + line;
}

function parseLineToken(raw) {
  var s = t(raw);
  var m = s.match(/@([A-Za-z0-9]+)$/);
  if (m) return { durl: s.slice(0, -m[0].length), line: m[1].toUpperCase() };
  return { durl: s, line: "" };
}

// App 运行时常把卡片对象直接传给 loadDetail（chaturbate/24jav 同款）：
// 先摊平成字符串再用，String(对象) 会得 "[object Object]" 而断链。
function unwrapLink(x) {
  if (x == null) return "";
  if (typeof x === "string") return x;
  if (typeof x === "object") return String(x.link || x.id || x.url || x.href || "");
  return String(x);
}

// ---------- 设备侧 ajax（v1.0.6）：Worker /ajax 已死，见文件头 ----------
// Set-Cookie -> Cookie 头（只取真实 cookie 名值，剔 expires/path/domain 等属性；
// lai_javdo 同款写法，Widget.http 回传响应头时可用，取不到则回空串）。
function cookieFromHeaders(headers) {
  try {
    if (!headers) return "";
    var raw = "";
    if (typeof headers.getSetCookie === "function") {
      var arr = headers.getSetCookie();
      if (arr && arr.length) raw = arr.join(", ");
    }
    if (!raw) raw = headers["set-cookie"] || headers["Set-Cookie"] || "";
    if (Array.isArray(raw)) raw = raw.join(", ");
    if (typeof raw !== "string" || !raw) return "";
    var attrs = { expires: 1, path: 1, domain: 1, "max-age": 1, samesite: 1, secure: 1, httponly: 1 };
    var pairs = [];
    var seen = {};
    var re = /([A-Za-z0-9_-]+)=([^;,]+)/g;
    var m;
    while ((m = re.exec(raw))) {
      var name = m[1];
      if (attrs[name.toLowerCase()]) continue;
      if (seen[name]) continue;
      seen[name] = 1;
      pairs.push(name + "=" + m[2]);
    }
    return pairs.join("; ");
  } catch (e) { return ""; }
}

// 直取详情页，同时拿 Cookie（与 pt 同会话；只走直连，jina 腿无 Cookie）
// 手动跟跳逐跳收 set-cookie 进 jar：自动跟跳只暴露末跳响应头，中间跳的
// 会话 cookie 会丢，pt 与会话对不上时 ajax 被站方拒（全线转圈）。
async function fetchDetailFull(durl) {
  var host = hostOf(durl);
  var order = [];
  var first = "https://" + host;
  if (HOSTS.indexOf(first) >= 0) order.push(first);
  for (var i = 0; i < HOSTS.length; i++) if (order.indexOf(HOSTS[i]) < 0) order.push(HOSTS[i]);
  var diags = [];
  for (var j = 0; j < order.length; j++) {
    var jar = {};
    var hd0 = pageHeaders(order[j] + "/", null);
    hd0["Sec-CH-UA"] = '"Google Chrome";v="128", "Chromium";v="128", "Not;A=Brand";v="24"';
    hd0["Sec-CH-UA-Mobile"] = "?0";
    hd0["Sec-CH-UA-Platform"] = '"Windows"';
    hd0["Upgrade-Insecure-Requests"] = "1";
    try { var wres = await Widget.http.get(order[j] + "/", { headers: hd0, timeout: 12000 }); if (wres) absorbCookies(jar, wres.headers || {}); } catch (e) { /* 继续 */ }
    var cur = order[j] + pathOf(durl);
    var lastDiag = "EXC";
    for (var hop = 0; hop < 5; hop++) {
      var res = null;
      try {
        var hd = pageHeaders(order[j] + "/", null);
        hd["Sec-CH-UA"] = hd0["Sec-CH-UA"]; hd["Sec-CH-UA-Mobile"] = "?0"; hd["Sec-CH-UA-Platform"] = '"Windows"'; hd["Upgrade-Insecure-Requests"] = "1";
        var ck = jarToString(jar);
        if (ck) hd["Cookie"] = ck;
        res = await Widget.http.get(cur, { headers: hd, timeout: 15000 });
      } catch (e) { res = null; }
      if (!res) { lastDiag = "EXC"; break; }
      absorbCookies(jar, res.headers || {});
      var status = res.status != null ? res.status : (res.statusCode || 0);
      var hh = res.headers || {};
      var loc = hh.location || hh.Location || "";
      if (loc && status >= 300 && status < 400) {
        cur = /^https?:\/\//i.test(loc) ? loc : (order[j] + (loc.charAt(0) === "/" ? loc : "/" + loc));
        continue;
      }
      var body = res.data != null ? (typeof res.data === "string" ? res.data : JSON.stringify(res.data)) : "";
      lastDiag = status + ":" + body.length + (body && isBlockedPage(body) ? ":BLK" : "");
      if (body && !isBlockedPage(body)) { SX_DIR = order[j].replace("https://", "") + ":" + lastDiag; return { html: body, cookie: jarToString(jar), origin: order[j] }; }
      break;
    }
    diags.push(order[j].replace("https://", "") + ":" + lastDiag);
  }
  SX_DIR = diags.join(",");
  return { html: "", cookie: "", origin: "" };
}
function jarToString(jar) {
  var pairs = [];
  for (var k in jar) pairs.push(k + "=" + jar[k]);
  return pairs.join("; ");
}
function absorbCookies(jar, headers) {
  var c = cookieFromHeaders(headers);
  if (!c) return;
  var parts = c.split("; ");
  for (var i = 0; i < parts.length; i++) {
    var ix = parts[i].indexOf("=");
    if (ix > 0) jar[parts[i].slice(0, ix).trim()] = parts[i].slice(ix + 1).trim();
  }
}

var B64TAB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function b64ToBytes(b64) {
  var clean = String(b64 || "").replace(/[^A-Za-z0-9+/=]/g, "");
  while (clean.length % 4) clean += "=";
  var rev = {};
  var i;
  for (i = 0; i < B64TAB.length; i++) rev[B64TAB[i]] = i;
  var out = [];
  for (i = 0; i + 4 <= clean.length; i += 4) {
    var c0 = rev[clean[i]];
    var c1 = rev[clean[i + 1]];
    var c2 = clean[i + 2] === "=" ? 0 : rev[clean[i + 2]];
    var c3 = clean[i + 3] === "=" ? 0 : rev[clean[i + 3]];
    if (c0 == null || c1 == null || c2 == null || c3 == null) return null;
    out.push((c0 << 2) | (c1 >> 4));
    if (clean[i + 2] !== "=") out.push(((c1 & 15) << 4) | (c2 >> 2));
    if (clean[i + 3] !== "=") out.push(((c2 & 3) << 6) | c3);
  }
  return out;
}
// XOR 解密 player_enc（Worker xorDecryptPlayer 同款，纯字符串操作）
function xorDecryptPlayer(enc, key) {
  if (!enc || !key) return "";
  var bytes = b64ToBytes(enc);
  if (!bytes || !bytes.length) return "";
  var out = "";
  for (var i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i] ^ key.charCodeAt(i % key.length));
  return out;
}
function iframeSrc(playerHtml) {
  var html = String(playerHtml || "");
  var em = html.match(/<iframe[^>]+src="(https?:\/\/[^"]+)"/) || html.match(/<iframe[^>]+src="(\/\/[^"]+)"/);
  if (!em) return "";
  return em[1].indexOf("//") === 0 ? "https:" + em[1] : em[1];
}
function embedFromAjaxJson(j, pk) {
  if (!j || j.error) return "";
  if (j.player) return iframeSrc(j.player);
  if (j.player_enc && pk) return iframeSrc(xorDecryptPlayer(j.player_enc, pk));
  return "";
}

// 设备侧 POST /ajax/player（Worker v4Ajax 同款请求体与请求头）
var SX_STAGE = "";
var SX_DIR = "";
async function postAjaxPlayer(origin, filmId, episode, pt, pk, cookie, durl) {
  if (!Widget.http || typeof Widget.http.post !== "function") return "";
  var body = "episode=" + encodeURIComponent(episode) + "&filmId=" + encodeURIComponent(filmId) + "&pt=" + encodeURIComponent(pt);
  var headers = {
    "User-Agent": UA,
    "Referer": durl || (origin + "/"),
    "Origin": origin,
    "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    "Accept": "application/json, text/javascript, */*; q=0.01",
    "X-Requested-With": "XMLHttpRequest",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.7",
    "Sec-CH-UA": '"Google Chrome";v="128", "Chromium";v="128", "Not;A=Brand";v="24"',
    "Sec-CH-UA-Mobile": "?0",
    "Sec-CH-UA-Platform": '"Windows"',
    "Sec-Fetch-Site": "same-origin",
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Dest": "empty"
  };
  if (cookie) headers["Cookie"] = cookie;
  try {
    var res = await Widget.http.post(origin + "/ajax/player", body, { headers: headers, timeout: 12000 });
    var raw = res && res.data != null ? (typeof res.data === "string" ? res.data : JSON.stringify(res.data)) : "";
    var j = null;
    try { j = raw ? JSON.parse(raw) : null; } catch (e) { j = null; }
    if (j && j.error) SX_STAGE = "AJAX_ERR:" + String(j.error).slice(0, 24);
    else if (res && res.status && res.status !== 200) SX_STAGE = "AJAX_HTTP:" + res.status;
    else if (!j) SX_STAGE = /just a moment|challenge-platform|cf_chl/i.test(raw) ? "AJAX_CF" : "AJAX_HTML:" + raw.length;
    var em = embedFromAjaxJson(j, pk);
    if (em) { SX_STAGE = "EMBED_OK"; return em; }
    if (j && !j.error) SX_STAGE = "NO_EMBED";
  } catch (e) { SX_STAGE = "AJAX_EXC:" + String((e && e.message) || e).slice(0, 24); }
  try {
    var wu = "https://sextb-hls.li768435813.workers.dev/ajax?o=" + encodeURIComponent(origin) + "&filmId=" + encodeURIComponent(filmId) + "&episode=" + encodeURIComponent(episode) + "&pt=" + encodeURIComponent(pt) + "&pk=" + encodeURIComponent(pk || "");
    var wr = await Widget.http.get(wu, { headers: { "User-Agent": UA }, timeout: 12000 });
    var wraw = wr && wr.data != null ? (typeof wr.data === "string" ? wr.data : JSON.stringify(wr.data)) : "";
    var wj = null;
    try { wj = wraw ? JSON.parse(wraw) : null; } catch (e) { wj = null; }
    if (wj && wj.ok && wj.embed) { SX_STAGE = "EMBED_OK_W"; return wj.embed; }
    SX_STAGE = (SX_STAGE ? SX_STAGE + "|" : "") + "WAJAX:" + String((wj && wj.error) || ("HTTP_" + (wr && wr.status))).slice(0, 20);
  } catch (e) { SX_STAGE = (SX_STAGE ? SX_STAGE + "|" : "") + "WAJAX_EXC"; }
  return "";
}

// 解析一条线路的嵌页（v1.0.6：设备侧 ajax 为主，Worker /ajax 仅作回落）。
// 回包形状不变：F4 嵌页 → Worker /f4 直链（sniff:false），其余 → 嵌页（sniff:true）。
async function resolveViaWorker(durl, ep) {
  var origin = "";
  origin = originOfManual(durl); if (!origin) return null;
  for (var round = 0; round < 2; round++) {
    // 直取详情页 + Cookie（同会话）；直取失败回落 getHtml（jina，无 Cookie）
    var html = "";
    var cookie = "";
    var det = await fetchDetailFull(durl);
    if (det.html) { html = det.html; cookie = det.cookie; if (det.origin) origin = det.origin; }
    else {
      html = await getHtml(durl);
      try { var wr2 = await Widget.http.get(origin + "/", { headers: pageHeaders(origin + "/", null), timeout: 10000 }); if (wr2) cookie = cookieFromHeaders(wr2.headers || {}) || cookie; } catch (e) { /* 无 cookie 也试 */ }
    }
    if (!html) { SX_STAGE = "NO_HTML"; return null; }
    var pt = (html.match(/__pt\s*[:=]\s*["']([0-9a-fA-F]{16,})["']/) || [])[1] || "";
    var pk = (html.match(/__pk\s*[:=]\s*["']([0-9a-fA-F]{16,})["']/) || [])[1] || "";
    var info = extractPlayerInfo(html);
    if (!pt) { SX_STAGE = "NO_PT"; return null; }
    if (!info.filmId) { SX_STAGE = "NO_FILM"; return null; }
    if (!info.episodes.length) { SX_STAGE = "NO_EP"; return null; }
    var epObj = null;
    if (ep && ep !== "0") {
      for (var i = 0; i < info.episodes.length; i++) {
        if (String(info.episodes[i].name).toUpperCase() === String(ep).toUpperCase()) { epObj = info.episodes[i]; break; }
      }
    }
    if (!epObj) epObj = info.episodes[0];
    if (!epObj) return null;
    // 主：设备侧 POST
    var embed = await postAjaxPlayer(origin, info.filmId, epObj.episode, pt, pk, cookie, durl);
    if (embed) {
      var host = hostOf(embed);
      if (isF4Host(host)) {
        return { ok: true, url: SEXTB_WORKER + "/f4?u=" + encodeURIComponent(embed) + "&r=" + encodeURIComponent(durl), host: "f4", line: epObj.name, sniff: false };
      }
      return { ok: true, url: embed, host: host, line: epObj.name, sniff: true };
    }
    // 回落：Worker /ajax（站方 403 封 CF，基本已死，留作兜底）
    var u = SEXTB_WORKER + "/ajax?o=" + encodeURIComponent(origin)
      + "&filmId=" + encodeURIComponent(info.filmId)
      + "&episode=" + encodeURIComponent(epObj.episode)
      + "&pt=" + encodeURIComponent(pt) + "&pk=" + encodeURIComponent(pk);
    try {
      var res = await Widget.http.get(u, { headers: { "User-Agent": UA } });
      var body = res && res.data != null ? (typeof res.data === "string" ? res.data : JSON.stringify(res.data)) : "";
      var o = null;
      try { o = body ? JSON.parse(body) : null; } catch (e) { o = null; }
      if (o && o.ok && o.embed) {
        var embed2 = String(o.embed);
        var host2 = hostOf(embed2);
        if (isF4Host(host2)) {
          return { ok: true, url: SEXTB_WORKER + "/f4?u=" + encodeURIComponent(embed2) + "&r=" + encodeURIComponent(durl), host: "f4", line: epObj.name, sniff: false };
        }
        return { ok: true, url: embed2, host: host2, line: epObj.name, sniff: true };
      }
    } catch (e) { /* 下一轮换新 pt */ }
  }
  return null;
}

// 主播单最高分辨率（只读实测值，没有就回 0，绝不编造）
function topResOf(text) {
  var top = 0;
  var re = /RESOLUTION=(\d+)x(\d+)/gi;
  var m;
  while ((m = re.exec(String(text || "")))) {
    var h = parseInt(m[2], 10) || 0;
    if (h > top) top = h;
  }
  return top;
}

// 探播单：{alive: true 主播单可读 / false 明确死了 / null 探不到}；探不到按活处理，不藏线
async function probePlaylist(url, headers) {
  try {
    var res = await Widget.http.get(url, { headers: headers || { "User-Agent": UA }, timeout: 10000 });
    var body = res && res.data != null ? String(res.data) : "";
    if (body.indexOf("#EXTM3U") >= 0) return { alive: true, topH: topResOf(body) };
    if (/no playable playlist|embed fetch|f4 embed|playlist fetch failed|not a playlist|bad u/i.test(body)) return { alive: false, topH: 0 };
    return { alive: null, topH: 0 };
  } catch (e) {
    return { alive: null, topH: 0 };
  }
}

function jsUnescapeSingle(s) {
  return String(s || "").replace(/\\(.)/g, function (m, c) {
    if (c === "n") return "\n";
    if (c === "r") return "\r";
    if (c === "t") return "\t";
    return c;
  });
}

// 纯字符串 Dean Edwards packer 解包（Worker 同款逻辑，禁 eval，纯字符串运算）
function unpackDeanEdwards(html) {
  var m = String(html || "").match(/eval\(function\(p,a,c,k,e,d\)[\s\S]*?\}\s*\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'((?:[^'\\]|\\.)*)'\.split\('\|'\)/);
  if (!m) return "";
  var p = jsUnescapeSingle(m[1]);
  var a = parseInt(m[2], 10);
  var c = parseInt(m[3], 10);
  var k = jsUnescapeSingle(m[4]).split("|");
  var enc = function (n) {
    return (n < a ? "" : enc(Math.floor(n / a))) + ((n % a) > 35 ? String.fromCharCode((n % a) + 29) : (n % a).toString(36));
  };
  var i = c;
  while (i--) {
    if (k[i]) {
      var word = k[i];
      p = p.replace(new RegExp("\\b" + enc(i) + "\\b", "g"), function () { return word; });
    }
  }
  return p;
}

// 从解包文本提取 hls 链接：hls2/hls3/hls4…，兜底找 file: 的 m3u8
function extractHlsLinks(text) {
  var links = {};
  var re = /"hls(\d+)"\s*:\s*"([^"]+)"/g;
  var m;
  while ((m = re.exec(String(text || "")))) links["hls" + m[1]] = m[2];
  if (!Object.keys(links).length) {
    var f = String(text || "").match(/"file"\s*:\s*"(https?:[^"]+?\.m3u8[^"]*)"/) || String(text || "").match(/(https?:\/\/[^\s"'\\]+\.m3u8[^\s"'\\]*)/);
    if (f) links.hls2 = f[1];
  }
  return links;
}

function resolveAbs(uri, base) {
  uri = t(uri);
  if (!uri) return "";
  if (/^https?:\/\//i.test(uri)) return uri;
  if (uri.indexOf("//") === 0) return "https:" + uri;
  var m = String(base || "").match(/^(https?:\/\/[^\/]+)(\/.*)?$/i);
  if (!m) return uri;
  var origin = m[1];
  var path = m[2] || "/";
  if (uri.charAt(0) === "/") return origin + uri;
  var dir = path.slice(0, path.lastIndexOf("/") + 1);
  return origin + dir + uri;
}

function isF4Host(host) {
  return /f4scdn\.com|f4jav\.xyz|f4splay\.vip|f4stream\.com/i.test(host || "");
}

function workerUrl(embed, durl) {
  var f4 = isF4Host(hostOf(embed));
  return SEXTB_WORKER + (f4 ? "/f4" : "/v") + "?u=" + encodeURIComponent(embed) + "&r=h";
}

// 直解嵌页：取嵌页（设备 IP）→ 解 packer → 取 hls3（无 token）或 hls2；
// hls4 不要（其变体是带 PNG 假头的广告播单，直链无 Worker 剥头，原生播放器播不了）。
// 返回 {url, topH} 或 null；主播单探不到分辨率时 topH 为 0，地址照样可用。
async function extractDirectHls(embed, referer) {
  try {
    var res = await Widget.http.get(embed, { headers: { "User-Agent": UA, "Referer": referer || REFERER }, timeout: 20000 });
    var html = res && res.data != null ? String(res.data) : "";
    if (!html) return null;
    var links = extractHlsLinks(unpackDeanEdwards(html) || html);
    var raw = links.hls3 || links.hls2 || "";
    if (!raw) return null;
    var url = resolveAbs(raw, embed);
    var topH = 0;
    try {
      var pr = await probePlaylist(url, { "User-Agent": UA, "Referer": embed });
      if (pr.alive) topH = pr.topH;
    } catch (e) { /* 探不到按活处理 */ }
    return { url: url, topH: topH };
  } catch (e) {
    return null;
  }
}

// 单条线解线：Worker 行（system，探活+分辨率）→ 直解 hls3 行（system）→ 站内嗅探行（app）。
// r 为 /resolve 回包（或 null）；嗅探回包自带嵌页地址。F4 无嵌页可直解，Worker 行
// 探死时照样留出来（host 恢复后自愈），live=false 的行不进顶层。
function isDoodHost(u) {
  var host = "";
  host = hostOfManual(u);
  return /(^|\.)(dood\.[a-z]+|dsvplay\.com|doodstream\.[a-z]+|playmogo\.com)$/i.test(host || "");
}
async function resolveDoodDirect(embed, referer) {
  try {
    var res = await Widget.http.get(embed, { headers: { "User-Agent": UA, "Referer": referer || REFERER, "Accept": "text/html,*/*" }, timeout: 15000 });
    var page = res && res.data != null ? String(res.data) : "";
    if (!page) return "";
    var pm = page.match(/\/pass_md5\/[^'"]+/) || page.match(/pass_md5\/[^'"]+/);
    if (!pm) return "";
    var origin = originOfManual(embed);
    var passPath = pm[0].charAt(0) === "/" ? pm[0] : "/" + pm[0];
    var token = passPath.split("/").pop();
    var r2 = await Widget.http.get(origin + passPath, { headers: { "User-Agent": UA, "Referer": embed, "Accept": "*/*" }, timeout: 12000 });
    var base = r2 && r2.data != null ? String(r2.data).trim() : "";
    if (/^https?:\/\//.test(base)) {
      return base + Math.random().toString(36).slice(2, 12) + "?token=" + token + "&expiry=" + Date.now();
    }
  } catch (e) { /* fallthrough */ }
  return "";
}


// 跨源现解：SexTB 详情被验证墙锁死时，用番号 slug 去同族站（javct/javplayer）
// 经 f4-sess 会话配对现铸嵌页，再走 resolveLine 解析腿。
var SESS_URL = "https://f4-sess-acme-a76e1.vercel.app/api/sess";
async function sessEmbed(u, line) {
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      var r = await Widget.http.get(SESS_URL + "?u=" + encodeURIComponent(u) + "&line=" + encodeURIComponent(line), { headers: { "User-Agent": UA, "Accept": "application/json" }, timeout: 12000 });
      var j = r && r.data != null ? (typeof r.data === "string" ? JSON.parse(r.data) : r.data) : null;
      if (j && j.ok && j.embed) return j.embed;
      if (j && j.error === "NO_LINE") return "";
    } catch (e) {}
  }
  return "";
}
// 快波现铸：单次 6 秒，不重试——冷启动播放不等慢腿（重试只在整轮落空时补一波）
async function sessEmbedFast(u, line) {
  try {
    var r = await Widget.http.get(SESS_URL + "?u=" + encodeURIComponent(u) + "&line=" + encodeURIComponent(line), { headers: { "User-Agent": UA, "Accept": "application/json" }, timeout: 6000 });
    var j = r && r.data != null ? (typeof r.data === "string" ? JSON.parse(r.data) : r.data) : null;
    if (j && j.ok && j.embed) return j.embed;
  } catch (e) {}
  return "";
}
function slugVariants(durl) {
  var m = String(durl).match(/\/([^/]+)\/?$/);
  var slug = m ? m[1].toLowerCase() : "";
  if (!slug) return [];
  var out = [];
  // 真番号优先（乱码 slug 时 slug 候选必 404），slug 变体兜底
  var cached = SX_CODE_CACHE[durl] || "";
  if (cached) {
    var cslug = cached.toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (cslug) out.push(cslug);
  }
  if (out.indexOf(slug) < 0) out.push(slug);
  var base = slug;
  while (/-(rm|ltx|sub|leak|uncensored|english|chinese)$/i.test(base)) base = base.replace(/-(rm|ltx|sub|leak|uncensored|english|chinese)$/i, "");
  if (base !== slug) out.push(base);
  if (!/-rm$/i.test(slug)) out.push(slug + "-rm");
  if (base !== slug && out.indexOf(base + "-rm") < 0) out.push(base + "-rm");
  return out;
}
var SX_CROSS_CACHE = {};
async function crossEmbeds(durl, hint) {
  var hit = SX_CROSS_CACHE[durl];
  // 2026-12-07 修竞态（同步猫源）：预热在途时先等在途结果，不能先回空 list——
  // 旧序（先查 ts 回 list）让详情预热未完时点播放直接拿到 []，整轮跨源被跳过只剩嗅探转圈。
  if (hit && hit.pending) return hit.pending;
  if (hit && Date.now() - hit.ts < 600000) return hit.list;
  var p = (async function () {
    var variants = slugVariants(durl);
    if (!variants.length) return [];
    var primary = [];
    for (var v = 0; v < variants.length; v++) primary.push("https://javct.net/v/" + variants[v]);
    var base = variants[variants.length - 1].replace(/-rm$/i, "");
    primary.push("https://javplayer.org/v/" + base);
    primary.push("https://javplayer.org/v/" + base + "-rm");
    var secondary = ["https://pubjav.com/play/" + base, "https://pubjav.com/play/" + base + "-rm"];
    var found = [];
    var collect = function (rs) { for (var i = 0; i < rs.length; i++) if (rs[i] && found.indexOf(rs[i]) < 0) found.push(rs[i]); };
    // F4 分波：快站先行（6 秒），落空才轮 PubJav，再落空才带重试补一波
    collect(await Promise.all(primary.map(function (du) { return sessEmbedFast(du, "F4"); })));
    if (!found.length) collect(await Promise.all(secondary.map(function (du) { return sessEmbedFast(du, "F4"); })));
    if (!found.length) collect(await Promise.all(primary.map(function (du) { return sessEmbed(du, "F4"); })));
    if (!found.length) {
      var all = primary.concat(secondary);
      var lines = ["SW", "FL", "DD", "ST"];
      for (var l = 0; l < lines.length; l++) {
        collect(await Promise.all(all.map(function (du) { return sessEmbedFast(du, lines[l]); })));
        if (found.length) break;
      }
    }
    return found.slice(0, 4);
  })();
  SX_CROSS_CACHE[durl] = { ts: Date.now(), pending: p, list: [] };
  var list = await p;
  // 空结果不缓存：一次抖动落空不锁死 10 分钟，下次点播重新现铸
  if (list.length) SX_CROSS_CACHE[durl] = { ts: Date.now(), list: list };
  else delete SX_CROSS_CACHE[durl];
  return list;
}

async function resolveLine(line, durl, r) {
  var rows = [];
  var embed = (r && r.sniff) ? r.url : "";
  var wUrl = "";
  if (r && r.ok && !r.sniff) wUrl = r.url;
  else if (embed) wUrl = workerUrl(embed, durl);
  if (wUrl) {
    var probe = await probePlaylist(wUrl, { "User-Agent": UA });
    if (probe.alive) {
      rows.push({ name: line + (probe.topH ? " · " + probe.topH + "p" : ""), url: wUrl, playerType: "system", customHeaders: { "User-Agent": UA }, live: true });
      // Worker 行已验活：不再串行取直链（省 3-4 趟取数，冷启动起播优先）
      if (embed) rows.push({ name: line + "·站内播放", url: embed, playerType: "app", customHeaders: { "User-Agent": UA, "Referer": durl }, live: true });
      return rows;
    }
    if (probe.alive === null) {
      rows.push({ name: line, url: wUrl, playerType: "system", customHeaders: { "User-Agent": UA }, live: true });
      return rows;
    }
    if (!embed) {
      rows.push({ name: line, url: wUrl, playerType: "system", customHeaders: { "User-Agent": UA }, live: false });
      return rows;
    }
  }
  if (embed && isDoodHost(embed)) {
    var mp4 = await resolveDoodDirect(embed, durl);
    if (mp4) {
      var dorg = "";
      dorg = originOfManual(embed);
      rows.push({ name: line + "·MP4", url: mp4, playerType: "system", customHeaders: { "User-Agent": UA, "Referer": dorg + "/" }, live: true });
      rows.push({ name: line + "·站内播放", url: embed, playerType: "app", customHeaders: { "User-Agent": UA, "Referer": durl }, live: true });
      return rows;
    }
  }
  if (embed) {
    var d = await extractDirectHls(embed, durl);
    if (d) {
      var eorg = "";
      eorg = originOfManual(embed);
      var dh = { "User-Agent": UA, "Referer": embed };
      if (eorg) dh["Origin"] = eorg;
      // v1.0.10：直链行置首（javct 同款直链+Referer/Origin 真机已证能播；
      // Vercel 代理出口取分片常被 CDN 拒，故代理行降为第二行）。
      var px = "https://f4-sess-acme-a76e1.vercel.app/api/hls?u=" + encodeURIComponent(d.url) + "&r=" + encodeURIComponent(embed);
      rows.push({ name: line + "·直链" + (d.topH ? "·" + d.topH + "p" : ""), url: d.url, playerType: "system", customHeaders: dh, live: true });
      rows.push({ name: line + "·代理" + (d.topH ? "·" + d.topH + "p" : ""), url: px, playerType: "system", customHeaders: { "User-Agent": UA }, live: true });
      rows.push({ name: line + "·站内播放", url: embed, playerType: "app", customHeaders: { "User-Agent": UA, "Referer": durl }, live: true });
      return rows;
    }
    rows.push({ name: line + "·站内播放", url: embed, playerType: "app", customHeaders: { "User-Agent": UA, "Referer": durl }, live: true });
    return rows;
  }
  return rows;
}

// 详情页线路入口：每条线同时进 episodes、seasons[0].episodes、episodeItems，集内带 videoUrl。
// rowsByLine 为 {线名: [行...]}；某条线一行都解不出时线名照样留出来（videoUrl 回详情页、
// link 留 token，点它走 loadResource 再解一次），不整条线消失。
function lineEntries(durl, lines, rowsByLine, pic) {
  var eps = [];
  var seasonEps = [];
  var items = [];
  var liveArr = [];
  for (var i = 0; i < lines.length; i++) {
    var nm = t(lines[i]).toUpperCase();
    if (!nm) continue;
    var tok = lineToken(durl, nm);
    var rows = rowsByLine ? rowsByLine[nm] : null;
    if (!rows || !rows.length) {
      // CF JS 验证墙挡住 ajax 时：网页播放行直开详情页（App 内置浏览器过验证，站内播放器播）
      eps.push({ name: nm + "·网页播放", id: tok, link: tok });
      seasonEps.push({ title: nm + "·网页播放", videoUrl: durl, episodeNumber: eps.length, playerType: "app", customHeaders: { "User-Agent": UA, "Referer": durl } });
      items.push({ id: durl, type: "url", title: nm + "·网页播放", mediaType: "movie", posterPath: pic, videoUrl: durl, link: durl, episode: eps.length, episodeNumber: eps.length, seasonIndex: 1, seasonNumber: 1, customHeaders: { "User-Agent": UA, "Referer": durl }, playerType: "app", description: "在网页播放器中播放（过站方验证）" });
      liveArr.push(true);
      continue;
    }
    for (var j = 0; j < rows.length; j++) {
      var row = rows[j];
      eps.push({ name: row.name, id: tok, link: tok });
      seasonEps.push({ title: row.name, videoUrl: row.url, episodeNumber: eps.length, customHeaders: row.customHeaders });
      items.push({ id: row.url, type: "url", title: row.name, mediaType: "movie", posterPath: pic, videoUrl: row.url, link: row.url, episode: eps.length, episodeNumber: eps.length, seasonIndex: 1, seasonNumber: 1, customHeaders: row.customHeaders, playerType: row.playerType });
      liveArr.push(row.live !== false);
    }
  }
  return { episodes: eps, seasonEps: seasonEps, items: items, liveArr: liveArr };
}

// loadDetail 只取详情页、不逐线解析：每条线路一集（集名即线路真名）
// （F4/SW/PM/FL/DD/US/ST/PP，按 F4>SW>PM>FL>DD>US>ST>PP 排序）；
// 点集时 stream 模块 loadResource 按所选线路现解。App 的季名按顺序
// 写死第 N 季、模块改不了，线路名只放集标题。
// v1.0.3：详情页取页/标题/封面解析一字不动；回包改为全量线路入口——
// 每条线预解 /resolve，同时进 episodes、seasons、episodeItems，集内带
// videoUrl（F4/SW 为 Worker 直链 system 行，DD/FL/ST 为原 embed 的
// app 嗅探行）；取不到详情页或解析异常时也回规范五线，永不 0 集。
// ---- AVDB 样式详情：分类小卡片（点按出该分类的全部内容）----
var TAX_GENRE_RE = /\/(genres?|tags?|categor(?:y|ies)|labels?|makers?)\//i;
var TAX_NAV_NAME_RE = /^(genres?|tags?|categor(?:y|ies)|labels?|makers?|all|全部|分类|标签|题材|片商)$/i;
function extractGenreItemsFromHtml(html) {
  var out = [];
  var seen = {};
  var baseHost = String(SITE || "").replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
  var re = /<a[^>]+href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  var m;
  html = String(html || "");
  while ((m = re.exec(html)) !== null) {
    var href = m[1] || "";
    var name = String(m[2] || "").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
    if (!name || name.length > 40 || TAX_NAV_NAME_RE.test(name)) continue;
    var abs = fixUrl(href);
    if (!/^https?:\/\//i.test(abs)) continue;
    var host = abs.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase();
    if (baseHost && host !== baseHost && host !== "sextb.net" && host !== "sextb.cc") continue;
    if (!TAX_GENRE_RE.test(abs)) continue;
    var after = abs.split(/\/(?:genres?|tags?|categor(?:y|ies)|labels?|makers?)\//i)[1] || "";
    after = after.split("?")[0].split("#")[0].replace(/\/+$/, "");
    if (!after) continue;
    if (seen[abs]) continue;
    seen[abs] = 1;
    out.push({ id: abs, title: name });
    if (out.length >= 20) break;
  }
  return out;
}

var SX_BLOCKED_UNTIL = 0;
async function loadDetail(link) {
  var durl = unwrapLink(link);
  try {
    if (!/^https?:\/\//.test(durl)) durl = fixUrl(durl);
    // AVDB 样式：点按分类（/genre/<slug>/）→ 该分类的全部影片（只加路由与分类卡片，不动播放逻辑）。
    var genreM = durl.match(/\/genre\/([^/?#]+)\/?/i);
    if (genreM) {
      var gSlug = genreM[1];
      var gCat = null;
      for (var gi = 0; gi < CATS.length; gi++) {
        if (CATS[gi].slug === gSlug) { gCat = CATS[gi]; break; }
      }
      var gWorks = [];
      try {
        if (gCat) gWorks = await loadList({ path: gCat.type_id, page: 1 });
        else {
          var gName = "";
          try { gName = decodeURIComponent(gSlug); } catch (_) { gName = gSlug; }
          gWorks = await search({ keyword: gName, page: 1 });
        }
      } catch (e) { gWorks = []; }
      if (!Array.isArray(gWorks)) gWorks = [];
      var gReal = gWorks.filter(function (w) { return w && w.id !== "err" && w.id !== "err_cf" && w.id !== "empty"; });
      var gTitle = gCat ? gCat.type_name : gSlug;
      return {
        id: durl,
        type: "detail",
        mediaType: "movie",
        title: gTitle,
        link: durl,
        description: "分类 · 共 " + gReal.length + " 部作品",
        videoUrl: "",
        childItems: [],
        relatedItems: gReal.length ? gReal : gWorks
      };
    }
    var html = "";
    // 快速判定：单跳 4 秒直连，撞墙立刻回兜底详情（线路秒出）；判定缓存 10 分钟
    function hasPlayer(h) { return !!h && (h.indexOf("sextb-player") >= 0 || h.indexOf("btn-player") >= 0); }
    try {
      var qr = await Widget.http.get(durl, { headers: pageHeaders(durl), timeout: 4000 });
      var qh = (qr && qr.headers) || {};
      var qloc = qh.location || qh.Location || "";
      if (qr && qr.status >= 300 && qr.status < 400 && qloc) {
        qr = await Widget.http.get(sxResolveUrl(qloc, durl), { headers: pageHeaders(durl), timeout: 4000 });
      }
      var qd = qr && qr.data != null ? (typeof qr.data === "string" ? qr.data : JSON.stringify(qr.data)) : "";
      if (hasPlayer(qd)) html = qd;
    } catch (e) {}

    // 标题
    var name = "";
    var tm = html.match(/<title>([^<]*)<\/title>/);
    if (tm) name = clean(tm[1]).replace(/\s*-\s*SEXTB.*$/i, "").replace(/Free JAV.*$/i, "").trim();
    if (name) {
      var cm = name.match(/\b([A-Za-z]{2,7})-?(\d{2,5})\b/);
      if (cm) sxCacheCode(durl, (cm[1] + "-" + cm[2]).toUpperCase());
    }
    // 封面：页面内 webp poster（公开 CDN 直读）> video poster > og:image
    var pic = "";
    var wm = html.match(/data-src="(https?:\/\/cdn001\.imggle\.net\/webp\/poster[^"]+)"/);
    if (wm) pic = wm[1];
    if (!pic) {
      var vm2 = html.match(/<video[^>]+poster="(https?:\/\/[^"]+)"/);
      if (vm2) pic = vm2[1];
    }
    if (!pic) {
      var ogm = html.match(/<meta property="og:image" content="([^"]+)"/);
      if (ogm) pic = ogm[1];
    }
    pic = fixUrl(pic);

    var info = html ? extractPlayerInfo(html) : { filmId: "", episodes: [] };
    if (!info.episodes.length) {
      // 取不到带播放器的详情 HTML（挑战页）：立即回网页播放兜底详情，不再逐线预解拖慢
      var slugM = durl.match(/\/([^/]+)\/?$/);
      var code = SX_CODE_CACHE[durl] || (slugM ? slugM[1].toUpperCase() : durl);
      crossEmbeds(durl, "").catch(function () {});
      var webEps = ["SW", "F4", "FL", "DD", "ST"].map(function (n, i) {
        var tok = lineToken(durl, n);
        return { id: tok, type: "url", title: n, name: n, mediaType: "movie", seasonNumber: 1, episodeNumber: i + 1, link: tok, posterPath: pic, coverUrl: pic, backdropPath: pic, customHeaders: { "User-Agent": UA, "Referer": SITE + "/" } };
      });
      return {
        id: durl,
        type: "detail",
        mediaType: "movie",
        title: name || code,
        link: durl,
        description: "",
        posterPath: pic, coverUrl: pic, backdropPath: pic,
        videoUrl: "",
        seasons: [{ id: "s1", type: "season", title: "SexTB", seasonNumber: 1, episodes: webEps }],
        episodeItems: webEps,
        childItems: [],
        relatedItems: []
      };
    }
    var PREF = { F4: 0, SW: 1, PM: 2, FL: 3, DD: 4, US: 5, ST: 6, PP: 7 };
    var sorted = info.episodes.slice().sort(function (a, b) {
      var pa = PREF[t(a.name).toUpperCase()] != null ? PREF[t(a.name).toUpperCase()] : 90;
      var pb = PREF[t(b.name).toUpperCase()] != null ? PREF[t(b.name).toUpperCase()] : 90;
      return pa - pb;
    });
    var lines = [];
    var seenName = {};
    for (var i = 0; i < sorted.length; i++) {
      var nm = t(sorted[i].name).toUpperCase();
      if (!nm || seenName[nm]) continue;
      seenName[nm] = true;
      lines.push(nm);
    }
    // 解析不到线路名（详情页无响应/结构变了）时也回规范五线，不回 0 集
    if (!lines.length) lines = ["F4", "SW", "FL", "DD", "ST"];
    // 逐线串行、每线用新鲜 pt（2026-11-23）：pt 一次一用，并行共用 60 秒缓存的
    // 同一 pt 时只有第一线能通。串行且每线先清缓存重取详情页，每线拿到自己的
    // 新鲜 pt 再调 Worker /ajax。
    // 详情只预解 F4/SW 两条（历史上能播的线），其余线点播时 loadResource 现解：
    // 逐线全解要在详情打开瞬间发十几个请求，会打挂用户 VPN。全程串行。
    var DETAIL_LINES = { F4: 1, SW: 1 };
    var resolved = {};
    for (var j = 0; j < lines.length; j++) {
      if (!DETAIL_LINES[lines[j]]) continue;
      delete ajaxHtmlCache[durl];
      resolved[lines[j]] = await resolveViaWorker(durl, lines[j]);
    }
    var rowsByLine = {};
    for (var j2 = 0; j2 < lines.length; j2++) {
      if (!DETAIL_LINES[lines[j2]]) continue;
      try { rowsByLine[lines[j2]] = await resolveLine(lines[j2], durl, resolved[lines[j2]]); }
      catch (e) { rowsByLine[lines[j2]] = []; }
    }
    var built = lineEntries(durl, lines, rowsByLine, pic);
    var episodes = built.episodes;
    episodes.push({ name: "网页嗅探·兜底", id: "sniff:" + durl, link: "sniff:" + durl });
    var topUrl = "";
    var topType = "app";
    for (var k = 0; k < built.items.length; k++) {
      if (built.items[k].playerType === "system" && built.liveArr[k]) { topUrl = built.items[k].videoUrl; topType = "system"; break; }
    }
    if (!topUrl) {
      for (var k2 = 0; k2 < built.items.length; k2++) {
        if (built.items[k2].playerType !== "system") { topUrl = built.items[k2].videoUrl; topType = built.items[k2].playerType; break; }
      }
    }
    if (!topUrl && built.items.length) { topUrl = built.items[0].videoUrl; topType = built.items[0].playerType; }
    var ret = {
      id: durl,
      type: "detail",
      title: name || durl,
      name: name || durl,
      link: durl,
      posterPath: pic,
      coverUrl: pic,
      backdropPath: pic,
      description: name || "",
      videoUrl: topUrl,
      playerType: topType,
      customHeaders: { "User-Agent": UA },
      episodes: episodes,
      seasons: [{ seasonNumber: 1, title: "线路", name: "线路", episodes: built.seasonEps }],
      episodeItems: built.items
    };
    var taxGenres = extractGenreItemsFromHtml(html || "");
    if (taxGenres.length) ret.genreItems = taxGenres;
    return ret;
  } catch (e) {
    // 异常也不回 0 集：五条线照样留名，点播时现解
    var lines2 = ["F4", "SW", "FL", "DD", "ST"];
    var built2 = lineEntries(durl || String(link || "err"), lines2, null, "");
    var eps2 = built2.episodes;
    eps2.push({ name: "网页嗅探·兜底", id: "sniff:" + (durl || ""), link: "sniff:" + (durl || "") });
    return { id: durl || String(link || "err"), type: "url", title: "请求错误", description: String((e && e.message) || e), episodes: eps2, seasons: [{ seasonNumber: 1, title: "线路", name: "线路", episodes: built2.seasonEps }], episodeItems: built2.items };
  }
}

// 嗅探兜底行：交播放器 WebView 嗅探详情页（与蜘蛛 parse:1 兜底同义）
function sniffLine(durl) {
  return [{
    name: "网页嗅探",
    url: durl,
    playerType: "app",
    customHeaders: { "User-Agent": UA, "Referer": REFERER },
    description: "各线路均未解出，交播放器 WebView 嗅探详情页。"
  }];
}

// stream 模块入口：点集时按所选线路现解（v1.0.4：只调 Worker /resolve，现解多行，
// 模块内不再取详情页、不做 ajax、不碰 Cookie）。
// token 形如 <durl>@<线路名>；无后缀 = 默认链；sniff: 前缀 = 嗅探兜底；
// 已是 Worker 直链（/f4?//v?）或 embed 直链的入参直接原样出流。
async function loadResource(params) {
  if (typeof params === "string") params = { link: params };
  params = params || {};
  var raw = unwrapLink(params.link || params.url || params.id || (params.item && (params.item.link || params.item.id || params.item.url)) || "");
  if (!raw) return [];
  if (raw.indexOf("sniff:") === 0) {
    var sd = raw.slice(6);
    return sd ? sniffLine(sd) : [];
  }
  // 已是 Worker 直链：直接出 system 行（详情页 episodeItems 点播即此路）
  if (raw.indexOf(SEXTB_WORKER + "/f4?") === 0 || raw.indexOf(SEXTB_WORKER + "/v?") === 0) {
    return [{ name: "SexTB播放", url: raw, playerType: "system", customHeaders: { "User-Agent": UA } }];
  }
  // 已是某线路 embed 直链（非本站 URL）：交 WebView 嗅探
  if (/^https?:\/\//.test(raw) && raw.indexOf("sextb.") < 0) {
    return [{ name: "网页嗅探", url: raw, playerType: "app", customHeaders: { "User-Agent": UA, "Referer": REFERER }, description: "各线路均未解出，交播放器 WebView 嗅探详情页。" }];
  }
  var tok = parseLineToken(raw);
  var durl = tok.durl;
  var hint = tok.line;
  if (!/^https?:\/\//.test(durl)) durl = fixUrl(durl);
  try {
    // 跨源优先：本站详情被验证墙锁死，Worker 令牌流必败且串行取数久，
    // 冷启动先走跨源现铸（快波），解不出再回落 Worker 令牌流
    var crossTry = async function () {
      var cems = await crossEmbeds(durl, hint);
      for (var ce = 0; ce < cems.length; ce++) {
        var crows = await resolveLine(hint || "F4", durl, { sniff: true, url: cems[ce] });
        var playable = crows.filter(function (r) { return r.playerType === "system"; });
        if (playable.length) {
          var cout = [];
          for (var ci = 0; ci < crows.length; ci++) cout.push({ name: crows[ci].name, url: crows[ci].url, playerType: crows[ci].playerType, customHeaders: crows[ci].customHeaders });
          return cout;
        }
      }
      return null;
    };
    var out1 = await crossTry();
    if (out1) return out1;
    // 跨源空结果立即清缓存重试一轮（照猫源 round 2）：预热抖动落空不锁死点播
    delete SX_CROSS_CACHE[durl];
    var out1b = await crossTry();
    if (out1b) return out1b;
    var r = await resolveViaWorker(durl, hint || "0");
    var rows = await resolveLine(hint || (r && r.line) || "SexTB播放", durl, r);
    if (rows.length) {
      var out = [];
      for (var i = 0; i < rows.length; i++) out.push({ name: rows[i].name, url: rows[i].url, playerType: rows[i].playerType, customHeaders: rows[i].customHeaders });
      return out;
    }
    delete SX_CROSS_CACHE[durl];
    var out2 = await crossTry();
    if (out2) return out2;
    return sniffLine(durl);
  } catch (e) {
    return sniffLine(durl);
  }
}
