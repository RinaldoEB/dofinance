export default {
  async fetch(request) {
    // Proxy all requests to the Cloudflare Pages deployment at
    // dofinance.pages.dev. This allows the frontend to be served at
    // dofinance.rinaldoedbm.workers.dev with proper SPA fallback
    // (handled by the Pages Function at functions/[[path]].js).
    const url = new URL(request.url);
    const target = "https://dofinance.pages.dev" + url.pathname + url.search;
    return await fetch(target, request);
  },
};
