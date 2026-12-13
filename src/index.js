/**
 * Gaming vibe – BlueMap Proxy
 * Reicht die BlueMap des Minecraft-Servers über Cloudflare durch (HTTPS, eigene Adresse,
 * Live-Spielerpositionen per Server-Sent Events).
 */
export default {
  async fetch(request, env) {
    const origin = (env.BLUEMAP_ORIGIN || "").replace(/\/$/, "");
    if (!origin) return new Response("BLUEMAP_ORIGIN ist nicht gesetzt", { status: 500 });

    const url = new URL(request.url);
    const target = origin + url.pathname + url.search;

    const headers = new Headers(request.headers);
    headers.delete("host");

    let upstream;
    try {
      upstream = await fetch(target, {
        method: request.method,
        headers,
        body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
        redirect: "manual",
      });
    } catch (err) {
      return offline(String(err));
    }

    if (upstream.status >= 520) return offline("Status " + upstream.status);

    const out = new Headers(upstream.headers);
    out.set("x-served-by", "gaming-vibe-map");
    // Live-Daten (Spieler, Marker, SSE) nie cachen
    if (url.pathname.includes("/live/") || (out.get("content-type") || "").includes("text/event-stream")) {
      out.set("cache-control", "no-store");
    }
    return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: out });
  },
};

function offline(reason) {
  const html = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gaming vibe – Karte offline</title><style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0b16;color:#e8e6f0;font-family:system-ui,sans-serif;text-align:center}
h1{font-size:2rem;background:linear-gradient(90deg,#54DAF4,#C45CFF,#FF6EC7);-webkit-background-clip:text;color:transparent;margin:0 0 .5rem}
p{color:#9b97ad;max-width:28rem;line-height:1.5}small{color:#5c5870}</style></head><body><div>
<h1>彡★ Gaming vibe ★彡</h1><p>Die Karte ist gerade nicht erreichbar – der Minecraft-Server ist vermutlich offline oder startet neu. Versuch es in ein paar Minuten nochmal.</p>
<small>${reason.replace(/[<>&]/g, "")}</small></div></body></html>`;
  return new Response(html, { status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
