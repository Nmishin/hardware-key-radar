// Shared logic: builds the site database and looks sites up in it.
const SOURCES = {
  u2f: "https://api.2fa.directory/v4/u2f.json",
  otp: "https://api.2fa.directory/v4/custom-hardware.json",
  passkeys: "https://passkeys-api.2fa.directory/v1/supported.json",
};

// Sign-in and settings pages on domains that the directories don't list.
const ALIASES = {
  "accounts.google.com": "mail.google.com",
  "myaccount.google.com": "mail.google.com",
  "account.apple.com": "appleid.apple.com",
  "login.live.com": "outlook.com",
  "account.microsoft.com": "outlook.com",
  "account.live.com": "outlook.com",
};

// Directory notes that are only about SMS, email or app codes and say nothing useful about keys.
// Matched by exact text: a keyword filter would also drop useful ones, such as
// "Setup requires SMS verification." If a note is reworded, it simply shows up again.
const IRRELEVANT_NOTES = new Set([
  "SMS only available on select providers and for X Premium members only.",
  "SMS required to setup TOTP 2FA.",
  "Email 2FA is always enabled.",
  "If totp is set-up, email cannot be enabled.",
  "Email 2FA is mandatory for all users but only requested for unknown devices",
  "2FA via SMS or phone call can only be enabled by the support team.",
]);

const LEVELS = {
  key: {
    title: "This site supports YubiKey",
    text: "You can add a hardware key for signing in.",
    icon: "green",
  },
  otp: {
    title: "This site supports YubiKey (Yubico OTP)",
    text: "You need a YubiKey with OTP, such as the 5 Series. Security Key models won't work.",
    icon: "green",
  },
  passkey: {
    title: "This site has passkeys, so a YubiKey will probably work",
    text: "You can usually save a passkey to a hardware key, but some sites restrict this.",
    icon: "yellow",
  },
};

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function safeUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
  } catch {
    return "";
  }
}

function cleanNotes(value) {
  const text = typeof value === "string" ? value.trim() : "";
  return IRRELEVANT_NOTES.has(text) ? "" : text;
}

// Three directory files -> { "github.com": { level, doc, notes } }
function buildDb({ u2f, otp, passkeys }) {
  const db = Object.create(null);
  const add = (domain, level, entry) => {
    if (!isObject(entry)) return;
    const key = domain.toLowerCase().replace(/^www\./, "");
    if (db[key]) return; // sources run from most to least certain
    db[key] = {
      level,
      doc: safeUrl(entry.documentation),
      notes: cleanNotes(entry.notes),
    };
  };
  for (const [d, e] of Object.entries(u2f)) add(d, "key", e);
  for (const [d, e] of Object.entries(otp)) {
    const hw = isObject(e) && Array.isArray(e["custom-hardware"]) ? e["custom-hardware"] : [];
    if (hw.some((h) => /yubi/i.test(h))) add(d, "otp", e);
  }
  for (const [d, e] of Object.entries(passkeys)) add(d, "passkey", e);
  // amazon.com is yellow but aws.amazon.com is green. Browser rules can't say "every subdomain
  // except this one", so such a parent matches only itself, without its other subdomains.
  for (const child of Object.keys(db)) {
    const labels = child.split(".");
    for (let i = 1; i <= labels.length - 2; i++) {
      const parent = db[labels.slice(i).join(".")];
      if (parent && LEVELS[parent.level].icon !== LEVELS[db[child].level].icon) parent.exact = true;
    }
  }
  return db;
}

// mail.example.com -> mail.example.com, then example.com
function findSite(db, url) {
  let host;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    host = u.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
  } catch {
    return null;
  }
  const labels = host.split(".");
  for (let i = 0; i <= labels.length - 2; i++) {
    const name = labels.slice(i).join(".");
    const domain = Object.hasOwn(db, name) ? name : ALIASES[name];
    if (!domain || !Object.hasOwn(db, domain)) continue;
    if (db[domain].exact && i > 0) continue;
    return { domain, ...db[domain] };
  }
  return null;
}

// { green: [filter, ...], yellow: [filter, ...] } for the browser's address matching.
function hostFilters(db) {
  const filters = { green: [], yellow: [] };
  const add = (host, site) => {
    const list = filters[LEVELS[site.level].icon];
    list.push({ hostEquals: host });
    list.push(site.exact ? { hostEquals: `www.${host}` } : { hostSuffix: `.${host}` });
  };
  for (const [host, site] of Object.entries(db)) add(host, site);
  for (const [alias, target] of Object.entries(ALIASES)) {
    if (db[target] && !db[alias]) add(alias, db[target]);
  }
  return filters;
}

Object.assign(globalThis, { SOURCES, ALIASES, LEVELS, isObject, buildDb, findSite, hostFilters });
