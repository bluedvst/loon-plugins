// Reza-Link v1.1.0: intercept common Telegram web deep links before upstream.
// Only GET navigation requests on Telegram short-link hosts are handled.
(function () {
  var m = /^https?:\/\/(?:www\.)?(?:t\.me|telegram\.me|telegram\.dog)(?::443)?\/([^?#]*)(?:\?([^#]*))?(?:#.*)?$/i.exec($request.url);
  if (!m || String($request.method || "GET").toUpperCase() !== "GET") return $done({});
  var path = m[1].replace(/\/$/, ""), query = m[2] || "", target = "";
  var invite = /^(?:\+|%2b|joinchat\/)([A-Za-z0-9_-]+)$/i.exec(path);
  var privatePost = /^c\/(\d+)\/(\d+)(?:\/(\d+))?$/.exec(path);
  var publicPost = /^(?:s\/)?([A-Za-z0-9_]+)(?:\/(\d+)(?:\/(\d+))?)?$/.exec(path);
  var reserved = /^(?:s|c|joinchat|share|proxy|socks|addstickers|addemoji|setlanguage|login|confirmphone|bg|addtheme|invoice|giftcode|boost|contact|m|addlist|iv|faq|blog|apps|privacy|terms|api|assets|js|css|img|favicon|web|k|a)$/i;
  function append(q) { return q ? "&" + q : ""; }
  if (invite) target = "reza://join?invite=" + invite[1];
  else if (privatePost) target = "reza://privatepost?channel=" + privatePost[1] + "&post=" + (privatePost[3] || privatePost[2]) + (privatePost[3] ? "&thread=" + privatePost[2] : "") + append(query);
  else if (publicPost && !reserved.test(publicPost[1])) {
    target = "reza://resolve?domain=" + publicPost[1] + (publicPost[2] ? "&post=" + (publicPost[3] || publicPost[2]) : "") + (publicPost[3] ? "&thread=" + publicPost[2] : "") + append(query);
  }
  if (!target) return $done({});
  function esc(s) { return s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  var href = esc(target);
  var html = '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>在 Reza 中打开</title><style>body{font:17px -apple-system,BlinkMacSystemFont,sans-serif;text-align:center;margin:20vh 24px;color:CanvasText;background:Canvas;color-scheme:light dark}a{display:inline-block;padding:14px 28px;background:#1688ed;color:#fff;border-radius:14px;text-decoration:none;font-weight:600}p{opacity:.7}</style></head><body><h2>在 Reza 中打开</h2><p>若没有自动跳转，请点击下方按钮。</p><a id="open" href="' + href + '">打开 Reza</a><script>location.href=document.getElementById("open").href;<\/script></body></html>';
  console.log("[Reza-Link] matched Telegram web navigation");
  $done({response:{status:200,headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","X-Reza-Link":"1.1.0"},body:html}});
})();
