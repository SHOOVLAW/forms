// Static server for the SHOOV client welcome page (welcome.shoov.co.il)
// /q/<code> and /open/<type> serve the case-opening questionnaire (q.html). Its backend is the "SHOOV-שאלונים" Apps Script (Q_API).
const http = require("http");
const fs = require("fs");
const path = require("path");

const port = process.env.PORT || 3000;
const Q_API = process.env.Q_API || "";
const page = fs.readFileSync(path.join(__dirname, "index.html"), "utf8").split("%%Q_API%%").join(Q_API);
const thanksPage = fs.readFileSync(path.join(__dirname, "thanks.html"), "utf8");
const qPage = fs.readFileSync(path.join(__dirname, "q.html"), "utf8").split("%%Q_API%%").join(Q_API);
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta property="og:title" content="SHOOV - חברת עורכי דין">
<meta property="og:description" content="מכאן אנחנו איתך. כמה דקות, ותדע בדיוק מה קורה מכאן.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>[hidden]{display:none!important}img{max-width:100%}header.top img{display:block;height:34px!important;width:auto!important;max-width:220px;flex:0 0 auto;object-fit:contain;object-position:right center}@media (prefers-color-scheme: dark){header.top img{filter:brightness(0) invert(1)}}</style>
</head><body>${page}</body></html>`;
const head = html.split("<body>")[0];
const thanksHtml = head + "<body>" + thanksPage + "</body></html>";
const qHead = head.replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="שאלון פתיחת תיק | SHOOV">')
  .replace(/<meta property="og:description"[^>]*>/, '<meta property="og:description" content="כמה דקות, וכל מה שצריך כדי להתחיל לטפל בתיק שלך.">')
  .replace('<meta name="robots"', '<meta name="referrer" content="no-referrer"><meta name="robots"');
const qHtml = qHead + "<body>" + qPage + "</body></html>";

const logo = fs.readFileSync(path.join(__dirname, "logo.png"));
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#17294d"/><text x="32" y="42" font-family="Rubik,Arial" font-size="30" font-weight="700" text-anchor="middle" fill="#fff">S</text><rect x="14" y="48" width="36" height="3" fill="#c9961e"/></svg>`;
const H = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff" };

http.createServer((req, res) => {
  const url = (req.url || "/").split("?")[0];
  if (url === "/thanks" || url === "/thanks/") { res.writeHead(200, H); return res.end(thanksHtml); }
  if (/^\/q\/[a-f0-9]{16}\/?$/.test(url) || /^\/open(\/[a-z]*)?\/?$/.test(url)) {
    res.writeHead(200, Object.assign({}, H, { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" }));
    return res.end(qHtml);
  }
  if (url === "/healthz") { res.writeHead(200, {"Content-Type":"text/plain"}); return res.end("ok"); }
  if (url === "/logo.png") { res.writeHead(200, {"Content-Type":"image/png","Cache-Control":"public, max-age=604800"}); return res.end(logo); }
  if (url === "/favicon.svg") { res.writeHead(200, {"Content-Type":"image/svg+xml","Cache-Control":"public, max-age=86400"}); return res.end(favicon); }
  res.writeHead(200, H);
  res.end(html);
}).listen(port, () => console.log("welcome page on :" + port));
