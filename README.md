# 彡★ Gaming vibe ★彡 – Live-Karte

Cloudflare Worker, der die **BlueMap** des Minecraft-Servers `gaming.mintservers.com` unter einer HTTPS-Adresse
bereitstellt – inklusive Live-Spielerpositionen.

```
Browser ──HTTPS──▶ Cloudflare Worker (gaming-vibe-map.<account>.workers.dev)
                         │
                         └─HTTP──▶ BlueMap-Webserver  141.94.142.172:25991  (MintServers, Paper 26.4)
```

## Einstellungen

| Was | Wo |
|---|---|
| Ziel-Server | `BLUEMAP_ORIGIN` in `wrangler.toml` |
| BlueMap-Port | `plugins/BlueMap/webserver.conf` → `port: 25991` (Allocation im MintServers-Panel) |

Ändert sich die Server-IP oder der Port, nur `BLUEMAP_ORIGIN` anpassen und neu deployen.

## Deploy

Im Cloudflare-Dashboard: **Workers & Pages → Erstellen → Repository importieren** → dieses Repo wählen.
Jeder Push auf `main` deployt automatisch.

Manuell: `npx wrangler deploy`

## Wenn der Server aus ist

Der Worker zeigt dann eine kleine „Karte offline“-Seite statt eines Fehlers.
