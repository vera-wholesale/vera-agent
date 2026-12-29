# Vera Wholesale Assistant 🎄

A trilingual personal agent for a real wholesale business, built for
**Fly.io Hack-mas 2026**. It runs on a Fly.io **Sprite** and uses the
**GitHub connector** so no GitHub credential ever lives inside the Sprite.

Vera sells mixed-bale wholesale clothing, shoes and bags from China to
buyers in North America, Europe, Australia, Africa and South America.
This agent is her always-on front desk:

- **Speaks the buyer's language** — English, Spanish and French are
  auto-detected per message.
- **Knows the real operation** — confirmed packing rules (kids' clothes:
  100 pcs/carton at 0.07 CBM, or 250 pcs/woven bag at 0.18 CBM; women's
  dresses: 200 pcs/woven bag at 0.22 CBM) and shipping routes (cartons with
  DDP door-to-door for North America/Europe/Australia; woven bags to the
  buyer's forwarder in China for Africa/South America, with bags & shoes to
  Africa in cartons). Unknown pack sizes are never invented.
- **Never invents a price** — wholesale prices are quoted privately on
  WhatsApp. Price questions start a structured lead capture instead:
  name → country/city → WhatsApp (format-validated) → category → quantity →
  whether the buyer has a forwarder in China.
- **Files every lead as a GitHub Issue** through the Sprites GitHub
  connector, so Vera's follow-up queue is just her repo's issue list.
- **Treats buyer input as untrusted** — prompt-injection attempts get a
  polite refusal; no system details leak.
- Wears a lovingly tacky Christmas-sweater stripe (🦌🎄⭐) in honour of the
  Ugliest Sweater Award, while staying professional where it counts.

Zero dependencies: plain Node.js ≥ 20, `node:http`, no build step.

## Run locally

```bash
npm test          # node --test, 21 tests
npm start         # http://localhost:8080  (PORT env overrides)
```

Open the page and try the quick-start chips, or chat freely, e.g.
"Kids clothes, 500 pcs to Lagos — price?".

## Run on a Fly.io Sprite

```bash
fly sprites create -o <org> vera-agent --skip-console
# copy this repo into the Sprite, then inside it:
fly sprites exec -o <org> -s vera-agent -- npm start
fly sprites services register -o <org> -s vera-agent http --port 8080 -- npm start
fly sprites config update -o <org> vera-agent --url-auth public
```

The demo URL is then `https://vera-agent-<orgcode>.sprites.app/`.

## GitHub connector configuration

The connector gateway address is injected at deploy time, so it is read
from the environment (see `.env.example`):

| Variable | Meaning |
|---|---|
| `GITHUB_CONNECTOR_URL` | Sprites GitHub connector gateway base URL, e.g. `http://sprite.internal/v1/gateway/github/<connector-id>` (no trailing `/v1` — the dashboard's example paths append the GitHub API path directly, so `<url>/user` works and `<url>/v1/user` 404s). The agent POSTs `{title, body, labels}` to `<url>/repos/<owner>/<repo>/issues`; the gateway injects the GitHub credential, so **no token lives in the Sprite**. |
| `GITHUB_CONNECTOR_TOKEN` | Optional bearer token if the gateway requires one. |
| `GITHUB_REPO` | `owner/repo` that receives lead Issues. |
| `GITHUB_TOKEN` | Local/dev fallback only, outside Sprites. |

With nothing configured, leads are kept in memory and the UI shows the
lead card with a "saved locally" note — the demo never breaks.

`GET /health` reports whether the connector is configured and how many
leads were captured locally.

## Demo flow (60 seconds)

1. Click **"Kids clothes, 500 pcs to Lagos"** — packing math (5 cartons /
   0.35 CBM or 2 woven bags / 0.36 CBM) plus the Africa woven-bag route.
2. Ask **"price?"** — the agent refuses to guess and starts lead capture.
3. Answer the six questions — a lead card appears, filed as a GitHub Issue
   via the connector (or saved locally if unconfigured).
4. Switch to Spanish or French mid-chat — replies follow your language.

## Layout

```
src/rules.js    confirmed packing/shipping rules, detection, validation
src/i18n.js     EN/ES/FR copy and language detection
src/agent.js    dialogue engine + lead-capture state machine
src/github.js   lead → GitHub Issue via Sprites connector (configurable)
src/server.js   zero-dependency HTTP server (UI + /api/chat + /health)
public/         chat UI (single file, no build)
test/           node --test suites for rules, agent, connector, server
docs/           submission + social post drafts
```

MIT licensed.
