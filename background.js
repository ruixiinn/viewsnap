"use strict";

/*
 * Service worker:
 *  - keeps the toolbar icon in Edge's own style: dark-gray lines on a light
 *    toolbar, white lines on a dark toolbar (detected via an offscreen page)
 *  - performs resizes, so they finish even if the popup closes mid-way
 */

const ICONS = {
  light: {
    16: "icons/black-16.png",
    32: "icons/black-32.png",
    48: "icons/black-48.png",
    128: "icons/black-128.png",
  },
  dark: {
    16: "icons/white-16.png",
    32: "icons/white-32.png",
    48: "icons/white-48.png",
    128: "icons/white-128.png",
  },
};

async function setThemeIcon(dark) {
  try {
    await chrome.action.setIcon({ path: dark ? ICONS.dark : ICONS.light });
  } catch (_) {
    /* gray fallback icon stays */
  }
}

async function ensureOffscreen() {
  try {
    if (!chrome.offscreen) return;
    if (chrome.offscreen.hasDocument && (await chrome.offscreen.hasDocument())) return;
    await chrome.offscreen.createDocument({
      url: "offscreen.html",
      reasons: ["MATCH_MEDIA"],
      justification: "Detect light/dark theme so the toolbar icon matches Edge's own icons.",
    });
  } catch (_) {
    /* already exists, or unsupported: popup corrects the icon on open */
  }
}

chrome.runtime.onInstalled.addListener(ensureOffscreen);
chrome.runtime.onStartup.addListener(ensureOffscreen);
ensureOffscreen();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* Measure the tab's content (viewport) size; null on restricted pages. */
async function measure(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    const win = await chrome.windows.get(tab.windowId);
    const [result] = await chrome.scripting.executeScript({
      target: { tabId },
      func: () => [window.innerWidth, window.innerHeight],
    });
    const inner = result && result.result;
    if (!Array.isArray(inner) || !inner[0] || !inner[1]) return null;
    const delta = { dw: win.width - inner[0], dh: win.height - inner[1] };
    if (delta.dw >= 0 && delta.dh >= 0) {
      await chrome.storage.local.set({ lastDelta: delta });
    }
    return { inner, outer: [win.width, win.height], delta };
  } catch (_) {
    return null;
  }
}

/* Position that centers a w x h window in the display work area. */
function centeredPos(w, h, workArea, win) {
  if (workArea && workArea.width > 0 && workArea.height > 0) {
    const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
    return {
      left: Math.round(clamp(workArea.left + (workArea.width - w) / 2, workArea.left, workArea.left + workArea.width - w)),
      top: Math.round(clamp(workArea.top + (workArea.height - h) / 2, workArea.top, workArea.top + workArea.height - h)),
    };
  }
  // No work area info: keep the window centered where it already is.
  return {
    left: Math.round(win.left + (win.width - w) / 2),
    top: Math.round(win.top + (win.height - h) / 2),
  };
}

async function applySize({ mode, w, h, tabId, workArea }) {
  const tab = await chrome.tabs.get(tabId);
  let win = await chrome.windows.get(tab.windowId);
  if (win.state !== "normal") {
    await chrome.windows.update(win.id, { state: "normal" });
    await sleep(60);
    win = await chrome.windows.get(win.id);
  }

  if (mode !== "viewport") {
    await chrome.windows.update(win.id, {
      width: w,
      height: h,
      ...centeredPos(w, h, workArea, win),
      focused: true,
    });
    win = await chrome.windows.get(win.id);
    return { ok: true, outer: [win.width, win.height] };
  }

  // Viewport mode: outer = target content + browser chrome (toolbars etc.)
  const before = await measure(tabId);
  let delta = before && before.delta;
  if (!delta) {
    const stored = await chrome.storage.local.get("lastDelta");
    delta = stored.lastDelta;
  }
  if (!delta) return { ok: false, error: "cannot-measure" };

  await chrome.windows.update(win.id, {
    width: w + delta.dw,
    height: h + delta.dh,
    focused: true,
  });

  // Correct for scrollbars appearing/disappearing etc.
  let inner = null;
  if (before) {
    for (let i = 0; i < 3; i++) {
      await sleep(80);
      const now = await measure(tabId);
      if (!now) break;
      inner = now.inner;
      const diffW = w - inner[0];
      const diffH = h - inner[1];
      if (Math.abs(diffW) <= 1 && Math.abs(diffH) <= 1) break;
      const cur = await chrome.windows.get(win.id);
      await chrome.windows.update(cur.id, {
        width: cur.width + diffW,
        height: cur.height + diffH,
      });
    }
    const final = await measure(tabId);
    if (final) inner = final.inner;
  }

  win = await chrome.windows.get(win.id);
  await chrome.windows.update(win.id, centeredPos(win.width, win.height, workArea, win));
  win = await chrome.windows.get(win.id);
  return { ok: true, outer: [win.width, win.height], inner, approx: !before };
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg.type !== "string") return;
  if (msg.type === "theme") {
    setThemeIcon(!!msg.dark);
    return;
  }
  if (msg.type === "measure") {
    measure(msg.tabId).then(sendResponse);
    return true;
  }
  if (msg.type === "apply") {
    applySize(msg)
      .then(sendResponse)
      .catch((e) => sendResponse({ ok: false, error: String(e && e.message || e) }));
    return true;
  }
});
