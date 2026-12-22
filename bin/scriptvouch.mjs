#!/usr/bin/env node
import process from "node:process";

const VERSION = "0.1.0";
const API_BASE = (process.env.SCRIPTVOUCH_API_BASE || "https://scriptvouch.com").replace(/\/$/, "");

const HELP = `scriptvouch v${VERSION} — PCI DSS 4.0.1 (Req 6.4.3 & 11.6.1) Payment-Page Integrity CLI

Usage:
  scriptvouch <url> [options]
  scriptvouch --url <url> [options]

Options:
  --url <url>             Payment or checkout URL to scan (https://...)
  --min-score <0-100>     Exit 1 if readiness score is below threshold (default: 0)
  --fail-on-unverified    Exit 1 if any third-party script lacks SRI or triggers dynamic-loader warning
  --json                  Output raw JSON response from ScriptVouch API
  -v, --version           Print CLI version and exit 0
  -h, --help              Show this help text and exit 0

Exit Codes:
  0  Scan succeeded and passed all policy thresholds
  1  Scan succeeded but failed --min-score or --fail-on-unverified gate
  2  Invalid arguments, network failure, or API error

Note: ScriptVouch provides automated technical evidence only — not a QSA audit or legal PCI DSS certification.
`;

function parseArgs(argv) {
  const opts = { url: "", minScore: 0, failOnUnverified: false, json: false, help: false, version: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") opts.help = true;
    else if (arg === "-v" || arg === "--version") opts.version = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--fail-on-unverified") opts.failOnUnverified = true;
    else if (arg === "--url" && argv[i + 1]) opts.url = argv[++i];
    else if (arg.startsWith("--url=")) opts.url = arg.slice(6);
    else if (arg === "--min-score" && argv[i + 1]) opts.minScore = Number(argv[++i]);
    else if (arg.startsWith("--min-score=")) opts.minScore = Number(arg.slice(12));
    else if (!arg.startsWith("-") && !opts.url) opts.url = arg;
    else {
      console.error(`Unknown option: ${arg}`);
      process.exit(2);
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.version) {
    console.log(`scriptvouch ${VERSION}`);
    process.exit(0);
  }
  if (opts.help || !opts.url) {
    console.log(HELP);
    process.exit(opts.help ? 0 : 2);
  }

  let normalizedUrl;
  try {
    const parsed = new URL(opts.url.startsWith("http") ? opts.url : `https://${opts.url}`);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("Only http/https supported");
    normalizedUrl = parsed.toString();
  } catch (err) {
    console.error(`Invalid URL "${opts.url}": ${err.message}`);
    process.exit(2);
  }

  if (Number.isNaN(opts.minScore) || opts.minScore < 0 || opts.minScore > 100) {
    console.error("--min-score must be a number between 0 and 100");
    process.exit(2);
  }

  const endpoint = `${API_BASE}/api/check?url=${encodeURIComponent(normalizedUrl)}&ref=cli`;
  let data;
  try {
    const res = await fetch(endpoint, {
      headers: { "user-agent": `scriptvouch-cli/${VERSION}`, "accept": "application/json" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`API error HTTP ${res.status}: ${body.slice(0, 300)}`);
      process.exit(2);
    }
    data = await res.json();
  } catch (err) {
    console.error(`Request failed: ${err.message}`);
    process.exit(2);
  }

  const score = Number(data.score ?? 0);
  const grade = String(data.grade ?? "F");
  const scripts = Array.isArray(data.scripts) ? data.scripts : [];
  const unverified = scripts.filter((s) => s.originType === "third-party" && (!s.sriPresent || s.dynamicLoader));

  let failed = false;
  const reasons = [];
  if (score < opts.minScore) {
    failed = true;
    reasons.push(`score ${score} < --min-score ${opts.minScore}`);
  }
  if (opts.failOnUnverified && unverified.length > 0) {
    failed = true;
    reasons.push(`${unverified.length} unverified third-party/dynamic script(s) detected`);
  }

  if (opts.json) {
    console.log(JSON.stringify({ ...data, cliPass: !failed, cliFailureReasons: reasons }, null, 2));
  } else {
    console.log(`ScriptVouch PCI DSS 4.0.1 (6.4.3 & 11.6.1) Technical Pre-Audit`);
    console.log(`URL:      ${data.finalUrl || normalizedUrl}`);
    console.log(`Score:    ${score}/100 (Grade ${grade})`);
    console.log(`Scripts:  ${scripts.length} total (${unverified.length} third-party without SRI / dynamic)`);
    if (data.reportUrl) console.log(`Report:   ${data.reportUrl}`);
    console.log(`Status:   ${failed ? "FAIL (" + reasons.join("; ") + ")" : "PASS"}`);
    console.log(`Note:     Technical pre-audit evidence only — not a QSA audit or legal PCI DSS certification.`);
  }

  process.exit(failed ? 1 : 0);
}

main();
