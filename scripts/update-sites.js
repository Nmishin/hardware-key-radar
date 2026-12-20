#!/usr/bin/env node
// Rebuilds sites.json, the database bundled with the extension, from the live directories.
// Usage: node scripts/update-sites.js   (Node.js 18 or newer, no packages to install)

const fs = require("node:fs");
const path = require("node:path");

// The same code the extension runs for its weekly updates.
require("../lib.js");
const { SOURCES, isObject, buildDb } = globalThis;

const FILE = path.join(__dirname, "..", "sites.json");

async function load(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const data = await r.json();
  if (!isObject(data)) throw new Error(`${url}: unexpected format`);
  return data;
}

async function main() {
  const [u2f, otp, passkeys] = await Promise.all(
    [SOURCES.u2f, SOURCES.otp, SOURCES.passkeys].map(load),
  );
  const db = buildDb({ u2f, otp, passkeys });
  const old = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};

  const domains = Object.keys(db).sort();
  if (domains.length === 0 || domains.length < Object.keys(old).length / 2) {
    throw new Error(`only ${domains.length} sites received, sites.json left unchanged`);
  }

  const sorted = Object.fromEntries(domains.map((d) => [d, db[d]]));
  fs.writeFileSync(FILE, JSON.stringify(sorted, null, 1) + "\n");

  const added = domains.filter((d) => !Object.hasOwn(old, d));
  const removed = Object.keys(old).filter((d) => !Object.hasOwn(db, d));
  const changed = domains.filter(
    (d) => Object.hasOwn(old, d) && JSON.stringify(old[d]) !== JSON.stringify(db[d]),
  );
  console.log(`${domains.length} sites in sites.json`);
  console.log(`Added ${added.length}: ${added.join(", ") || "-"}`);
  console.log(`Removed ${removed.length}: ${removed.join(", ") || "-"}`);
  console.log(`Changed ${changed.length}: ${changed.join(", ") || "-"}`);
}

main().catch((e) => {
  console.error(`Error: ${e.message}`);
  process.exit(1);
});
