// Files a completed buyer lead as a GitHub Issue.
//
// On Fly.io Sprites this goes through the GitHub *connector*: the connector
// gateway holds the GitHub credential and proxies the API call, so no token
// ever lives inside the Sprite. The exact gateway address is injected at
// deploy time, so it is read from the environment:
//
//   GITHUB_CONNECTOR_URL   connector gateway base URL (preferred on Sprites)
//   GITHUB_CONNECTOR_TOKEN optional bearer for the gateway, if it needs one
//   GITHUB_REPO            "owner/repo" that receives lead Issues
//   GITHUB_TOKEN           only for local/dev use outside Sprites
//
// With nothing configured the lead is kept locally and the UI shows the lead
// card instead — the demo never breaks for lack of credentials.

export function leadIssueTitle(lead) {
  return `[Lead] ${lead.name} — ${lead.category} x${lead.quantity} (${lead.location})`;
}

export function leadIssueBody(lead) {
  return [
    'New wholesale buyer lead captured by the Vera agent on Fly.io Sprites.',
    '',
    `- **Name:** ${lead.name}`,
    `- **Country / city:** ${lead.location}`,
    `- **WhatsApp:** ${lead.whatsapp}`,
    `- **Category:** ${lead.category}`,
    `- **Approx. quantity:** ${lead.quantity} pcs`,
    `- **Forwarder in China:** ${lead.hasForwarder ? 'yes' : 'no — may need help finding one'}`,
    `- **Language:** ${lead.language}`,
    `- **Captured:** ${lead.capturedAt}`,
    '',
    'Next step: Vera sends the exact private quote on WhatsApp.',
  ].join('\n');
}

export function connectorConfig(env = process.env) {
  return {
    connectorUrl: (env.GITHUB_CONNECTOR_URL || '').replace(/\/+$/, ''),
    connectorToken: env.GITHUB_CONNECTOR_TOKEN || '',
    repo: env.GITHUB_REPO || '',
    token: env.GITHUB_TOKEN || '',
  };
}

/**
 * @returns {Promise<{filed: boolean, via: string, url?: string, reason?: string}>}
 */
export async function fileLeadAsIssue(lead, { env = process.env, fetchImpl = fetch } = {}) {
  const cfg = connectorConfig(env);
  const title = leadIssueTitle(lead);
  const body = leadIssueBody(lead);

  let url;
  let headers = { 'content-type': 'application/json', accept: 'application/vnd.github+json' };
  let payload;

  if (cfg.connectorUrl && cfg.repo) {
    // Sprites connector gateway: same REST shape as the GitHub API, but the
    // gateway injects the credential — no GitHub token inside the Sprite.
    url = `${cfg.connectorUrl}/repos/${cfg.repo}/issues`;
    if (cfg.connectorToken) headers.authorization = `Bearer ${cfg.connectorToken}`;
    payload = { title, body, labels: ['lead'] };
  } else if (cfg.token && cfg.repo) {
    url = `https://api.github.com/repos/${cfg.repo}/issues`;
    headers.authorization = `Bearer ${cfg.token}`;
    payload = { title, body, labels: ['lead'] };
  } else {
    return { filed: false, via: 'local', reason: 'connector_not_configured' };
  }

  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { filed: false, via: 'local', reason: `github_http_${res.status}` };
    const data = await res.json().catch(() => ({}));
    return {
      filed: true,
      via: cfg.connectorUrl ? 'sprites_github_connector' : 'github_api',
      url: data.html_url || undefined,
    };
  } catch {
    return { filed: false, via: 'local', reason: 'connector_unreachable' };
  }
}
