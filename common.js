"use strict";

/* Shared by popup and options page. */

const DEFAULT_PRESETS = [
  { name: "电脑", w: 1920, h: 1080, type: "desktop" },
  { name: "平板", w: 820, h: 1180, type: "tablet" },
  { name: "手机", w: 430, h: 932, type: "phone" },
];

const TYPE_LABELS = {
  desktop: "桌面",
  laptop: "笔记本",
  tablet: "平板",
  phone: "手机",
  window: "窗口",
};

/* Fluent-style outline icons, stroke follows currentColor. */
const ICON_PATHS = {
  desktop:
    '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M12 16.5V20M8.5 20h7"/>',
  laptop:
    '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18l-1.6-3H4.6L3 19z"/>',
  tablet:
    '<rect x="5.5" y="3" width="13" height="18" rx="2"/><path d="M11 18h2"/>',
  phone:
    '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  window:
    '<path d="M8 2.5H2.5V8M16 2.5h5.5V8M21.5 16v5.5H16M8 21.5H2.5V16"/>' +
    '<path d="M8.3 8.3l7.4 7.4M8.3 11.9V8.3h3.6M15.7 12.1v3.6h-3.6"/>',
  sliders:
    '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  grip:
    '<circle cx="9" cy="6" r="1.1" fill="currentColor" stroke="none"/>' +
    '<circle cx="15" cy="6" r="1.1" fill="currentColor" stroke="none"/>' +
    '<circle cx="9" cy="12" r="1.1" fill="currentColor" stroke="none"/>' +
    '<circle cx="15" cy="12" r="1.1" fill="currentColor" stroke="none"/>' +
    '<circle cx="9" cy="18" r="1.1" fill="currentColor" stroke="none"/>' +
    '<circle cx="15" cy="18" r="1.1" fill="currentColor" stroke="none"/>',
};

function iconSvg(name, size = 22) {
  const paths = ICON_PATHS[name] || ICON_PATHS.window;
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" ` +
    `stroke="currentColor" stroke-width="1.5" stroke-linecap="round" ` +
    `stroke-linejoin="round" aria-hidden="true">${paths}</svg>`
  );
}

function validSize(w, h) {
  return (
    Number.isInteger(w) &&
    Number.isInteger(h) &&
    w >= 200 && w <= 10000 &&
    h >= 200 && h <= 10000
  );
}

function guessType(w, h) {
  if (w <= 480) return "phone";
  if (w <= 1100 && h >= w * 0.7) return "tablet";
  if (w >= 1900) return "desktop";
  return "laptop";
}

function sanitizePresets(list) {
  if (!Array.isArray(list)) return null;
  const out = list
    .filter((p) => p && validSize(p.w, p.h))
    .map((p) => ({
      name: typeof p.name === "string" && p.name.trim() ? p.name.trim().slice(0, 24) : TYPE_LABELS[p.type] || "自定义",
      w: p.w,
      h: p.h,
      type: TYPE_LABELS[p.type] ? p.type : guessType(p.w, p.h),
    }));
  return out.length ? out : null;
}

const hasStorage =
  typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;

async function loadSettings() {
  const fallback = {
    presets: DEFAULT_PRESETS.map((p) => ({ ...p })),
    mode: "outer",
    theme: "auto",
    lastCustom: null,
  };
  if (!hasStorage) return fallback;
  const stored = await chrome.storage.local.get([
    "presets",
    "mode",
    "theme",
    "lastCustom",
  ]);
  const presets = sanitizePresets(stored.presets);
  if (presets) fallback.presets = presets;
  if (stored.mode === "viewport" || stored.mode === "outer") fallback.mode = stored.mode;
  if (["auto", "light", "dark"].includes(stored.theme)) fallback.theme = stored.theme;
  if (Array.isArray(stored.lastCustom) && validSize(stored.lastCustom[0], stored.lastCustom[1])) {
    fallback.lastCustom = stored.lastCustom;
  }
  return fallback;
}

async function saveSettings(partial) {
  if (!hasStorage) return;
  await chrome.storage.local.set(partial);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme || "auto";
}
