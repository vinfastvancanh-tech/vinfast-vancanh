/**
 * Scan URLs from docs/ui-audit/pages-registry.md via Impeccable CLI.
 * Writes per-page JSON + merged IMP tickets under docs/ui-audit/tickets/raw/.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REGISTRY = path.join(ROOT, "docs/ui-audit/pages-registry.md");
const OUT_DIR = path.join(ROOT, "docs/ui-audit/impeccable");
const RAW_DIR = path.join(ROOT, "docs/ui-audit/tickets/raw");
const BASE = process.env.APP_URL ?? "http://localhost:3000";

const VIEWPORTS = [
  { name: "desktop", flag: "1440x900" },
  { name: "mobile", flag: "390x844" },
];

function parsePaths(md) {
  const rows = [...md.matchAll(/\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|/g)];
  const paths = new Map();
  for (const [, pageId, route] of rows) {
    if (route.includes("{")) continue;
    if (route.startsWith("/#")) continue;
    if (!route.startsWith("/")) continue;
    paths.set(pageId, route);
  }
  return paths;
}

function severityFor(rule) {
  if (/contrast|wcag|broken|error|occluded/i.test(rule)) return "major";
  if (/kicker|gradient|purple|slop|bounce|marquee/i.test(rule)) return "minor";
  return "minor";
}

function runDetect(url, viewport) {
  const args = [
    "exec",
    "impeccable",
    "detect",
    "--json",
    "--no-advisory",
    ...(viewport ? ["--viewport", viewport] : []),
    url,
  ];
  try {
    const out = execFileSync("pnpm", args, {
      cwd: ROOT,
      encoding: "utf8",
      maxBuffer: 20 * 1024 * 1024,
    });
    return JSON.parse(out || "[]");
  } catch (e) {
    const stdout = e.stdout?.toString?.() ?? "";
    if (stdout.trim().startsWith("[")) {
      try {
        return JSON.parse(stdout);
      } catch {
        /* fall through */
      }
    }
    console.error(`Scan failed ${url}:`, e.stderr?.toString?.() || e.message);
    return null;
  }
}

function main() {
  const md = fs.readFileSync(REGISTRY, "utf8");
  const pages = parsePaths(md);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(RAW_DIR, { recursive: true });

  const impTickets = [];
  let ticketSeq = 1;

  for (const [pageId, route] of pages) {
    const url = `${BASE.replace(/\/$/, "")}${route}`;
    const combined = [];

    for (const vp of VIEWPORTS) {
      const findings = runDetect(url, vp.flag);
      const file = path.join(OUT_DIR, `${pageId}-${vp.name}.json`);
      fs.writeFileSync(
        file,
        JSON.stringify({ pageId, url, viewport: vp.name, findings }, null, 2),
      );
      if (Array.isArray(findings)) {
        for (const f of findings) {
          combined.push({ ...f, viewport: vp.name });
        }
      }
    }

    const byRule = new Map();
    for (const f of combined) {
      const rule = f.rule ?? f.id ?? "unknown";
      if (!byRule.has(rule)) byRule.set(rule, f);
    }

    for (const [rule, f] of byRule) {
      const id = `TICKET-IMP-${String(ticketSeq++).padStart(3, "0")}`;
      const ticket = {
        id,
        pageId,
        path: route,
        severity: severityFor(rule),
        category: "unslop",
        source: "impeccable",
        rule,
        title: f.message ?? f.title ?? rule,
        detail: f,
        status: "open",
        foundAt: new Date().toISOString(),
      };
      impTickets.push(ticket);
      fs.writeFileSync(
        path.join(RAW_DIR, `${id}.json`),
        JSON.stringify(ticket, null, 2),
      );
    }
    console.log(`${pageId}: ${byRule.size} unique rule(s)`);
  }

  const indexPath = path.join(RAW_DIR, "_index-impeccable.json");
  fs.writeFileSync(
    indexPath,
    JSON.stringify(
      { generatedAt: new Date().toISOString(), tickets: impTickets.map((t) => t.id) },
      null,
      2,
    ),
  );
  console.log(`Wrote ${impTickets.length} IMP tickets.`);
}

main();