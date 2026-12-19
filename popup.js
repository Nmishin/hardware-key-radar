const $ = (id) => document.getElementById(id);

// Opens a page right next to the current tab, not at the end of the tab strip.
async function openNextTo(tab, url) {
  const place = tab ? { index: tab.index + 1, windowId: tab.windowId, openerTabId: tab.id } : {};
  await chrome.tabs.create({ url, ...place });
  window.close();
}

async function main() {
  const { db: saved } = await chrome.storage.local.get("db");
  const db = saved ?? (await (await fetch("sites.json")).json());
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  for (const link of document.querySelectorAll("footer a")) {
    link.onclick = (e) => {
      e.preventDefault();
      openNextTo(tab, link.href);
    };
  }

  const site = findSite(db, tab?.url ?? "");
  if (!site) {
    $("title").textContent = "Site not in the database";
    $("text").textContent =
      "A key may still work here. Look for “Security key” or “Passkey” in the site's security settings.";
    return;
  }

  const level = LEVELS[site.level];
  $("title").textContent = level.title;
  $("title").className = site.level;
  $("domain").textContent = site.domain;
  $("text").textContent = level.text;
  $("notes").textContent = site.notes;
  $("notes").hidden = !site.notes;
  $("docs").hidden = false;
  $("docs").textContent = site.doc ? "How to set up" : "Open site";
  $("docs").onclick = () => openNextTo(tab, site.doc || `https://${site.domain}/`);
}

main();
