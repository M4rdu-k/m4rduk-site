// M4RDUK page: static assets plus a locked-down header policy.
// No inline CSS or JS exists on the page, so the policy needs no
// 'unsafe-inline' anywhere. Posters come from i.ytimg.com, players from
// youtube-nocookie.com, everything else is same-origin.
//
// Cloudflare is allowlisted by host, never by wildcard:
//   static.cloudflareinsights.com ... loads the free Web Analytics beacon.
//   cloudflareinsights.com ........ where that beacon reports when the
//                                   snippet is pasted into the page. A site
//                                   Cloudflare proxies itself reports to its
//                                   own /cdn-cgi/rum, which 'self' covers.
// Nothing else from Cloudflare (challenges, Rocket Loader) is allowed.

const CSP = [
  "default-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "form-action 'none'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self'",
  "img-src 'self' data: https://i.ytimg.com",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-src https://www.youtube-nocookie.com",
  "upgrade-insecure-requests",
].join("; ");

const SECURITY_HEADERS = {
  "content-security-policy": CSP,
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy":
    "accelerometer=(self), camera=(), geolocation=(), gyroscope=(self), magnetometer=(), microphone=(), payment=(), usb=()",
  "cross-origin-opener-policy": "same-origin",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
};

export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
      headers.set(name, value);
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
