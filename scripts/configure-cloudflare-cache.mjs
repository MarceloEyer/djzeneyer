import { pathToFileURL } from 'node:url';
import { MANAGED_CACHE_RULES } from './cloudflare-cache-rule.mjs';

const API_BASE = 'https://api.cloudflare.com/client/v4';
const PHASE = 'http_request_cache_settings';

const parseMode = (args) => {
  if (args.includes('--apply')) return 'apply';
  if (args.includes('--check')) return 'check';
  return 'dry-run';
};

const cloudflareRequest = async (path, token, init = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const details = payload.errors?.map((error) => error.message).join('; ') || response.statusText;
    const error = new Error(`Cloudflare API ${response.status}: ${details}`);
    error.status = response.status;
    throw error;
  }
  return payload.result;
};

// Gerencia todas as regras listadas em MANAGED_CACHE_RULES dentro do mesmo ruleset.
// Cada regra é localizada pela descrição: existe -> PATCH, não existe -> POST.
export const configureCloudflareCache = async ({
  mode,
  zoneId,
  token,
  log = console.log,
}) => {
  const rules = MANAGED_CACHE_RULES.map(({ description, build, assert }) => {
    const rule = build();
    assert(rule);
    return { description, rule, assert };
  });

  if (mode === 'dry-run') {
    for (const { rule } of rules) log(JSON.stringify(rule, null, 2));
    return { status: 'dry-run', rules: rules.map((r) => r.rule) };
  }

  if (!zoneId || !token) {
    throw new Error('CLOUDFLARE_ZONE_ID and CLOUDFLARE_API_TOKEN are required');
  }

  let entrypoint;
  try {
    entrypoint = await cloudflareRequest(
      `/zones/${zoneId}/rulesets/phases/${PHASE}/entrypoint`,
      token,
    );
  } catch (error) {
    if (error.status !== 404 || mode === 'check') throw error;
  }

  const findRule = (description) =>
    entrypoint?.rules?.find((candidate) => candidate.description === description);

  if (mode === 'check') {
    const verified = [];
    for (const { description, assert } of rules) {
      const existing = findRule(description);
      if (!existing) throw new Error(`Managed cache rule is not installed: ${description}`);
      assert(existing);
      log(`Cloudflare cache rule verified: ${existing.id} (${description})`);
      verified.push(existing);
    }
    return { status: 'verified', rules: verified };
  }

  if (!entrypoint) {
    const created = await cloudflareRequest(`/zones/${zoneId}/rulesets`, token, {
      method: 'POST',
      body: JSON.stringify({
        name: 'Zen Eyer cache rules',
        description: 'Project-managed Cloudflare cache rules',
        kind: 'zone',
        phase: PHASE,
        rules: rules.map((r) => r.rule),
      }),
    });
    log(`Cloudflare cache ruleset created: ${created.id}`);
    return { status: 'created', rules: created.rules ?? [] };
  }

  const results = [];
  for (const { description, rule } of rules) {
    const existing = findRule(description);
    if (existing) {
      const updated = await cloudflareRequest(
        `/zones/${zoneId}/rulesets/${entrypoint.id}/rules/${existing.id}`,
        token,
        { method: 'PATCH', body: JSON.stringify(rule) },
      );
      log(`Cloudflare cache rule updated: ${updated.id} (${description})`);
      results.push(updated);
    } else {
      const created = await cloudflareRequest(
        `/zones/${zoneId}/rulesets/${entrypoint.id}/rules`,
        token,
        { method: 'POST', body: JSON.stringify(rule) },
      );
      log(`Cloudflare cache rule created: ${created.id} (${description})`);
      results.push(created);
    }
  }
  return { status: 'applied', rules: results };
};

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const mode = parseMode(process.argv.slice(2));
  configureCloudflareCache({
    mode,
    zoneId: process.env.CLOUDFLARE_ZONE_ID,
    token: process.env.CLOUDFLARE_API_TOKEN,
  }).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
