# Fly.io Hack-mas 2026 — submission drafts (not yet submitted)

## One/two-sentence description (for the submission form)

Vera is a trilingual (EN/ES/FR) wholesale-buying assistant running on a
Fly.io Sprite: it answers overseas buyers' packing and shipping questions
from the business's real rules, refuses to invent prices, captures a
structured lead, and files it as a GitHub Issue through the Sprites GitHub
connector — so no GitHub credential ever lives inside the Sprite.

## Detailed description

**The problem.** Vera runs a mixed-bale wholesale clothing/shoes/bags
business from China. Buyers across North America, Europe, Africa and South
America message at all hours, in English, Spanish and French, asking the
same things: what categories, how is it packed, how much volume, how does
shipping to my country work, and what's the price? Prices depend on
category and quantity and are quoted privately on WhatsApp, so a careless
bot that invents prices would actively harm the business.

**The agent.** A zero-dependency Node.js personal agent on a Fly.io
Sprite, wearing a lovingly tacky Christmas-sweater stripe for Hack-mas:

- Auto-detects English/Spanish/French per message and replies in kind.
- Encodes the operation's confirmed rules: kids' clothes 100 pcs/carton
  (0.07 CBM) or 250 pcs/woven bag (0.18 CBM); women's dresses 200 pcs/woven
  bag (0.22 CBM); cartons + DDP door-to-door for North America, Europe and
  Australia; woven bags to the buyer's forwarder in China for Africa and
  South America (bags & shoes to Africa in cartons; Vera helps find a
  forwarder if needed). Unknown pack sizes are stated as unknown.
- Price questions never get an invented number — they start a structured
  lead capture (name, country/city, WhatsApp with format validation,
  category, quantity, forwarder status), prefilled from the conversation.
- Completed leads are filed as **GitHub Issues through the Sprites GitHub
  connector**: the connector gateway holds the credential and proxies the
  API call, so the Sprite itself contains no token. If the connector is
  unconfigured, the lead degrades gracefully to a local lead card.
- Buyer input is treated as untrusted: prompt-injection attempts get a
  polite refusal, and nothing about the system leaks.
- 21 automated tests (`node --test`) cover packing math, shipping rules,
  trilingual detection, no-invented-price behaviour, the full lead flow,
  connector filing and graceful degradation.

**Try it:** ask "Kids clothes, 500 pcs to Lagos — price?", answer the six
questions, and watch the lead land as a GitHub Issue. Then switch to
Spanish or French mid-chat.

Links to fill in before submitting:
- Code: <repo URL>
- Demo (Sprite): https://vera-agent-carq4.sprites.app
- Social post: <post URL>

## Social post draft (X / Bluesky / LinkedIn / Reddit — do not publish yet)

🎄 My Hack-mas agent is live on a Fly.io Sprite!

Meet Vera: a trilingual (EN/ES/FR) wholesale assistant for a real
mixed-bale clothing business. She does the packing math, knows the
shipping routes, refuses to invent prices, captures buyer leads — and
files each one as a GitHub Issue through the Sprites GitHub connector,
so no token ever lives in the Sprite. 🦌🧶

Demo: https://vera-agent-carq4.sprites.app
Code: <repo URL>

Built for Hack-mas with @flydotio #HackMas
