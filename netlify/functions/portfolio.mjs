// Static pages retain the site-wide frame denial. Only this inert shell
// receives a separate policy. It loads the same public assets as the homepage.
const html = `<!doctype html>
<html lang="en" data-preview="portfolio">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#060605">
<meta name="robots" content="noindex">
<title>Star Pavilion</title>
<link rel="icon" href="/compass.svg">
<link rel="preload" href="/cormorant.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/observatory.css">
<link rel="stylesheet" href="/themes.css">
<link rel="stylesheet" href="/theme-pages.css">
<link rel="stylesheet" href="/atelier.css">
<link rel="stylesheet" href="/nocturne.css">
<link rel="stylesheet" href="/editions-pages.css">
<link rel="stylesheet" href="/editions.css">
<style>html,body{overflow:hidden}</style>
</head>
<body inert>
<header id="siteHeader"></header>
<main id="app"></main>
<!-- Use the homepage's own renderer, without booting the router, readings or audio. -->
<script src="/lunar.js"></script>
<script src="/art.js"></script>
<script src="/onyx-marks.js"></script>
<script src="/insignia.js"></script>
<script src="/app.js"></script>
<script src="/themes.js"></script>
<script src="/orrery.js"></script>
<script src="/locale.js"></script>
<script src="/en-common.js"></script>
<script src="/scarlet.js"></script>
<script src="/editions.js"></script>
<script src="/prints.js"></script>
<script src="/portfolio/playback.js"></script>
</body>
</html>
`

const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy': [
    "default-src 'self'", "script-src 'self'", "connect-src 'self'",
    "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "font-src 'self' data:",
    "base-uri 'none'", "object-src 'none'", "form-action 'none'", "media-src 'none'",
    "frame-src 'none'", "frame-ancestors https://changjianxiong.com https://www.changjianxiong.com",
  ].join('; '),
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'geolocation=(), camera=(), microphone=()',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'Netlify-CDN-Cache-Control': 'public, s-maxage=3600',
}

export default async function portfolio(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, {status: 405, headers: {...headers, Allow: 'GET, HEAD'}})
  }
  return new Response(request.method === 'HEAD' ? null : html, {headers})
}

export const config = {path: ['/portfolio', '/portfolio/', '/portfolio/index.html']}
