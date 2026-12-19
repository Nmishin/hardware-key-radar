// Chrome runs this file as a service worker; Firefox loads lib.js itself.
if (typeof importScripts === "function") importScripts("lib.js");

const DAY = 24 * 60 * 60 * 1000;
const UPDATE_EVERY = 7 * DAY;

let dbPromise = null;

function getDb() {
  dbPromise ??= (async () => {
    const { db } = await chrome.storage.local.get("db");
    if (db) return db;
    return (await fetch(chrome.runtime.getURL("sites.json"))).json();
  })().catch((e) => {
    dbPromise = null;
    throw e;
  });
  return dbPromise;
}

async function updateDb() {
  try {
    const { updatedAt = 0 } = await chrome.storage.local.get("updatedAt");
    if (Date.now() - updatedAt < UPDATE_EVERY) return;
    const load = async (url) => {
      const r = await fetch(url, { credentials: "omit" });
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      const data = await r.json();
      if (!isObject(data)) throw new Error(`${url}: unexpected format`);
      return data;
    };
    const [u2f, otp, passkeys] = await Promise.all(
      [SOURCES.u2f, SOURCES.otp, SOURCES.passkeys].map(load),
    );
    const db = buildDb({ u2f, otp, passkeys });
    // If a directory returns truncated data, keep the old database.
    const before = Object.keys(await getDb()).length;
    if (Object.keys(db).length < before / 2) throw new Error("new database is suspiciously small");
    await chrome.storage.local.set({ db, updatedAt: Date.now() });
    dbPromise = Promise.resolve(db);
    await refreshIcons();
  } catch (e) {
    console.warn("Hardware Key Radar: database update failed, using the previous one.", e);
  }
}

// Icon colors. Green: key supported. Yellow: has passkeys, a key will probably work.
// Gray (the default icon): not in the database.

// --- Chrome: the browser matches addresses against our rules and switches the icon itself.
// The extension never sees which sites are open, so it needs no "tabs" permission.

async function loadIcon(color) {
  const imageData = {};
  for (const size of [16, 32]) {
    const blob = await (await fetch(chrome.runtime.getURL(`icons/${color}-${size}.png`))).blob();
    const ctx = new OffscreenCanvas(size, size).getContext("2d");
    ctx.drawImage(await createImageBitmap(blob), 0, 0);
    imageData[size] = ctx.getImageData(0, 0, size, size);
  }
  return imageData;
}

async function installRules() {
  const { PageStateMatcher, SetIcon, onPageChanged } = chrome.declarativeContent;
  // One rule per color, both with the default priority. Chrome stops showing icons from
  // lower-priority rules in a tab once a higher-priority one has been used there.
  const rules = [];
  for (const [color, filters] of Object.entries(hostFilters(await getDb()))) {
    if (!filters.length) continue;
    rules.push({
      conditions: filters.map(
        (f) => new PageStateMatcher({ pageUrl: { ...f, schemes: ["http", "https"] } }),
      ),
      actions: [new SetIcon({ imageData: await loadIcon(color) })],
    });
  }
  await new Promise((resolve) => onPageChanged.removeRules(undefined, resolve));
  await new Promise((resolve, reject) =>
    onPageChanged.addRules(rules, () =>
      chrome.runtime.lastError ? reject(new Error(chrome.runtime.lastError.message)) : resolve(),
    ),
  );
}

// --- Firefox has no declarativeContent, so there we look at tab addresses ourselves.

async function checkTab(tabId) {
  const db = await getDb();
  let tab;
  try {
    // Read the address only now: one taken from the event could already be stale.
    tab = await chrome.tabs.get(tabId);
    if (!tab.url) return;
    const site = findSite(db, tab.url);
    const color = site ? LEVELS[site.level].icon : "gray";
    await chrome.action.setIcon({
      tabId,
      path: { 16: `/icons/${color}-16.png`, 32: `/icons/${color}-32.png` },
    });
  } catch {
    // the tab was already closed
  }
}

async function paintOpenTabs() {
  for (const tab of await chrome.tabs.query({})) await checkTab(tab.id);
}

if (!chrome.declarativeContent) {
  chrome.tabs.onUpdated.addListener((tabId, info) => {
    if (info.url || info.status === "complete") checkTab(tabId);
  });
  chrome.tabs.onActivated.addListener(({ tabId }) => checkTab(tabId));
}

const refreshIcons = () => (chrome.declarativeContent ? installRules() : paintOpenTabs());

chrome.alarms.onAlarm.addListener(updateDb);
async function start() {
  await chrome.alarms.create("update", { delayInMinutes: 1, periodInMinutes: 24 * 60 });
  await refreshIcons();
  await updateDb();
}
chrome.runtime.onInstalled.addListener(async () => {
  // After an extension update, use the fresh bundled database, not the stored one.
  await chrome.storage.local.clear();
  dbPromise = null;
  await start();
});
chrome.runtime.onStartup.addListener(start);
