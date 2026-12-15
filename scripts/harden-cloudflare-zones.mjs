// scripts/harden-cloudflare-zones.mjs
// Enterprise Cloudflare Domain Provisioning, Workers Custom Domain Attachment & Edge Hardening

const AUTH_EMAIL = process.env.CLOUDFLARE_EMAIL || '';
const AUTH_KEY = process.env.CLOUDFLARE_API_KEY || '';
const AUTH_TOKEN = process.env.CLOUDFLARE_API_TOKEN || '';
const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID || '32570aba867d94f822caf72ecaeac780';
const WORKER_SERVICE = process.env.CLOUDFLARE_WORKER_SERVICE || 'mahalaxmiarena';

const DOMAINS = [
  {
    name: 'kohinoorthearena.in',
    fallbackZoneId: '1c030a98b7e7a28c8373922a82f3babf',
    gscVerification: 'google-site-verification=2ra2pGDEk6-2G2LYEGVQG6f5zRnF_3UG_gMJWAwAbE8',
  },
  {
    name: 'mahalaxmithearena.in',
    fallbackZoneId: '57da30128253b2b3cd89c44e39c2f5b3',
    gscVerification: 'google-site-verification=_px3Bz_W6ls9fFGFy-vocVmcJ-t5mcdVUjo5T2B9TY0',
  },
];

const SETTINGS_TO_APPLY = [
  { id: 'ssl', value: 'strict' },
  { id: 'always_use_https', value: 'on' },
  { id: 'automatic_https_rewrites', value: 'on' },
  { id: '0rtt', value: 'on' },
  { id: 'always_online', value: 'on' },
  { id: 'early_hints', value: 'on' },
  { id: 'hotlink_protection', value: 'on' },
  { id: 'min_tls_version', value: '1.2' },
  { id: 'tls_1_3', value: 'on' },
  { id: 'brotli', value: 'on' },
  { id: 'http3', value: 'on' },
  { id: 'ip_geolocation', value: 'on' },
  { id: 'sort_query_string_for_cache', value: 'on' },
  { id: 'browser_check', value: 'on' },
  {
    id: 'security_header',
    value: {
      strict_transport_security: {
        enabled: true,
        max_age: 63072000,
        include_subdomains: true,
        preload: true,
        nosniff: true,
      },
    },
  },
];

function authHeaders() {
  if (AUTH_TOKEN) {
    return {
      Authorization: `Bearer ${AUTH_TOKEN}`,
      'Content-Type': 'application/json',
    };
  }
  return {
    'X-Auth-Email': AUTH_EMAIL,
    'X-Auth-Key': AUTH_KEY,
    'Content-Type': 'application/json',
  };
}

async function cfRequest(path, method = 'GET', body = undefined) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    method,
    headers: authHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return res.json();
}

async function ensureZone(domainName, fallbackZoneId) {
  const list = await cfRequest(`/zones?name=${encodeURIComponent(domainName)}&account.id=${ACCOUNT_ID}`);
  if (list.success && list.result?.length > 0) {
    return list.result[0];
  }
  // Programmatically add domain zone if not present
  const created = await cfRequest('/zones', 'POST', {
    name: domainName,
    account: { id: ACCOUNT_ID },
    type: 'full',
    jump_start: true,
  });
  if (created.success && created.result) {
    console.log(`   🆕 Zone created programmatically: ${domainName} (${created.result.id})`);
    return created.result;
  }
  return { id: fallbackZoneId, name: domainName, status: 'fallback' };
}

async function attachWorkerDomain(zoneId, hostname) {
  const res = await cfRequest(`/accounts/${ACCOUNT_ID}/workers/domains`, 'PUT', {
    environment: 'production',
    hostname,
    service: WORKER_SERVICE,
    zone_id: zoneId,
  });
  return res;
}

async function ensureGscTxtRecord(zoneId, domainName, txtContent) {
  const existing = await cfRequest(`/zones/${zoneId}/dns_records?type=TXT&name=${encodeURIComponent(domainName)}`);
  if (existing.success && existing.result?.some((r) => r.content.includes(txtContent))) {
    return { status: 'exists' };
  }
  const created = await cfRequest(`/zones/${zoneId}/dns_records`, 'POST', {
    type: 'TXT',
    name: domainName,
    content: txtContent,
    ttl: 3600,
  });
  return { status: created.success ? 'created' : 'failed', errors: created.errors };
}

async function ensureWwwRedirectRule(zoneId, domainName) {
  const ruleDescription = `301 redirect www.${domainName} to apex ${domainName}`;
  const targetRule = {
    action: 'redirect',
    action_parameters: {
      from_value: {
        status_code: 301,
        target_url: {
          expression: `concat("https://${domainName}", http.request.uri.path)`,
        },
        preserve_query_string: true,
      },
    },
    expression: `(http.host eq "www.${domainName}")`,
    description: ruleDescription,
    enabled: true,
  };

  const existing = await cfRequest(`/zones/${zoneId}/rulesets/phases/http_request_dynamic_redirect/entrypoint`);
  if (existing.success && existing.result) {
    const otherRules = (existing.result.rules || []).filter((r) => r.description !== ruleDescription);
    const updated = await cfRequest(
      `/zones/${zoneId}/rulesets/phases/http_request_dynamic_redirect/entrypoint`,
      'PUT',
      {
        name: existing.result.name || 'default',
        rules: [...otherRules, targetRule],
      }
    );
    return { success: updated.success, errors: updated.errors };
  }

  const created = await cfRequest(`/zones/${zoneId}/rulesets`, 'POST', {
    name: 'default',
    kind: 'zone',
    phase: 'http_request_dynamic_redirect',
    rules: [targetRule],
  });
  return { success: created.success, errors: created.errors };
}

async function ensureBotWhitelistWafRule(zoneId, domainName) {
  const ruleDescription = `Whitelist Googlebots, AI Fetchers, Sitemaps & Feeds (${domainName})`;
  const targetRule = {
    action: 'skip',
    action_parameters: {
      ruleset: 'current',
      products: ['bic', 'hot', 'rateLimit', 'securityLevel', 'uaBlock', 'waf'],
    },
    expression:
      '(cf.client.bot) or (lower(http.user_agent) contains "googlebot") or (lower(http.user_agent) contains "google-inspectiontool") or (lower(http.user_agent) contains "googleother") or (lower(http.user_agent) contains "google-extended") or (lower(http.user_agent) contains "adsbot-google") or (lower(http.user_agent) contains "gptbot") or (lower(http.user_agent) contains "oai-searchbot") or (lower(http.user_agent) contains "chatgpt-user") or (lower(http.user_agent) contains "claudebot") or (lower(http.user_agent) contains "perplexitybot") or (http.request.uri.path in {"/sitemap.xml" "/robots.txt" "/rss.xml" "/feed.xml" "/feed.json" "/llms.txt" "/llms-full.txt" "/api/ai-context"})',
    description: ruleDescription,
    enabled: true,
  };

  const existing = await cfRequest(`/zones/${zoneId}/rulesets/phases/http_request_firewall_custom/entrypoint`);
  if (existing.success && existing.result) {
    const otherRules = (existing.result.rules || []).filter((r) => r.description !== ruleDescription);
    const updated = await cfRequest(
      `/zones/${zoneId}/rulesets/phases/http_request_firewall_custom/entrypoint`,
      'PUT',
      {
        name: existing.result.name || 'default',
        rules: [targetRule, ...otherRules],
      }
    );
    return { success: updated.success, errors: updated.errors };
  }

  const created = await cfRequest(`/zones/${zoneId}/rulesets`, 'POST', {
    name: 'default',
    kind: 'zone',
    phase: 'http_request_firewall_custom',
    rules: [targetRule],
  });
  return { success: created.success, errors: created.errors };
}

async function runHardening() {
  if (!AUTH_TOKEN && (!AUTH_EMAIL || !AUTH_KEY)) {
    console.error('❌ Missing Cloudflare credentials. Set CLOUDFLARE_API_TOKEN or CLOUDFLARE_EMAIL + CLOUDFLARE_API_KEY.');
    process.exit(1);
  }

  console.log('\n======================================================');
  console.log('🛡️ CLOUDFLARE DOMAIN PROVISIONING & EDGE HARDENING');
  console.log('======================================================\n');

  for (const domain of DOMAINS) {
    const zone = await ensureZone(domain.name, domain.fallbackZoneId);
    console.log(`📡 Zone: ${domain.name} (${zone.id}) [status: ${zone.status}]`);

    // 1. Programmatically attach apex & www custom domains to Workers
    for (const host of [domain.name, `www.${domain.name}`]) {
      const attach = await attachWorkerDomain(zone.id, host);
      if (attach.success) {
        console.log(`   ✅ Worker custom domain attached: ${host} -> ${WORKER_SERVICE}`);
      } else {
        console.log(`   ⚠️ Worker custom domain (${host}): ${JSON.stringify(attach.errors)}`);
      }
    }

    // 2. Ensure Google Search Console DNS TXT verification record
    const txt = await ensureGscTxtRecord(zone.id, domain.name, domain.gscVerification);
    if (txt.status === 'exists' || txt.status === 'created') {
      console.log(`   ✅ GSC TXT record: ${txt.status}`);
    } else {
      console.log(`   ⚠️ GSC TXT record: ${JSON.stringify(txt.errors)}`);
    }

    // 3. Ensure Cloudflare Edge 301 Redirect www -> apex
    const redir = await ensureWwwRedirectRule(zone.id, domain.name);
    if (redir.success) {
      console.log(`   ✅ Edge 301 Redirect Rule: www.${domain.name} -> ${domain.name}`);
    } else {
      console.log(`   ⚠️ Edge 301 Redirect Rule: ${JSON.stringify(redir.errors)}`);
    }

    // 3b. Ensure Cloudflare WAF Skip/Whitelist Rule for Googlebots, AI Fetchers & Sitemaps
    const waf = await ensureBotWhitelistWafRule(zone.id, domain.name);
    if (waf.success) {
      console.log(`   ✅ WAF Bot & Sitemap Whitelist Rule: active on ${domain.name}`);
    } else {
      console.log(`   ⚠️ WAF Bot & Sitemap Whitelist Rule: ${JSON.stringify(waf.errors)}`);
    }

    // 4. Apply Zone Security, SSL/TLS & Performance Settings
    for (const s of SETTINGS_TO_APPLY) {
      const res = await cfRequest(`/zones/${zone.id}/settings/${s.id}`, 'PATCH', { value: s.value });
      if (res.success) {
        console.log(`   ✅ ${s.id}: configured`);
      } else {
        console.log(`   ⚠️ ${s.id}: ${JSON.stringify(res.errors)}`);
      }
    }

    // 5. Bot Fight Mode
    const bfm = await cfRequest(`/zones/${zone.id}/bot_management`, 'PUT', { fight_mode: true });
    if (bfm.success) {
      console.log('   ✅ bot_fight_mode: enabled');
    } else {
      console.log(`   ℹ️ bot_fight_mode: skipped (${bfm.errors?.[0]?.message || 'plan check'})`);
    }

    // 6. Purge Edge Cache
    const purge = await cfRequest(`/zones/${zone.id}/purge_cache`, 'POST', { purge_everything: true });
    if (purge.success) {
      console.log('   ✅ Edge cache purged');
    } else {
      console.log(`   ⚠️ Cache purge: ${JSON.stringify(purge.errors)}`);
    }

    console.log('');
  }

  console.log('🌟 CLOUDFLARE PROVISIONING & HARDENING COMPLETED.\n');
}

runHardening().catch((err) => {
  console.error(err);
  process.exit(1);
});
