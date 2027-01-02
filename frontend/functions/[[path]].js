export async function onRequest(context) {
  const { env } = context;
  const url = new URL(context.request.url);

  // Serve static assets directly (JS, CSS, images, fonts, etc.)
  // so they keep their correct Content-Type (text/css, application/javascript, etc.)
  if (url.pathname.startsWith("/assets/")) {
    const assetResponse = await env.ASSETS.fetch(context.request);
    // Cloudflare Pages serves index.html (text/html) for missing assets by
    // default. Detect this and return a proper 404 so browsers don't try to
    // parse HTML as CSS or JavaScript.
    const contentType = assetResponse.headers.get("content-type") || "";
    if (assetResponse.status === 404 || contentType.includes("text/html")) {
      return new Response("Not Found", { status: 404 });
    }
    return assetResponse;
  }

  // SPA fallback: for frontend navigation routes without a file
  // extension (/login, /register, /dashboard, etc.), serve index.html
  // so React Router can handle client-side routing.
  return await env.ASSETS.fetch(new Request(`${url.origin}/index.html`));
}
