"use strict";

/* Shared by popup and options page. */

/* UI language follows the browser (system) language via chrome.i18n;
   _locales/en and _locales/zh_CN hold the strings. The fallback below is
   only for opening the pages outside the extension. */
const FALLBACK_ZH = {
  "appName": "ViewSnap",
  "appDescription": "将浏览器窗口或标签页内容调整为预设尺寸的工具。",
  "settings": "设置",
  "currentSize": "当前尺寸 —",
  "modeOuter": "窗口外框",
  "modeViewport": "标签页内容",
  "width": "宽",
  "height": "高",
  "widthLabel": "宽度",
  "heightLabel": "高度",
  "apply": "调整",
  "currentSizes": "外框尺寸 $1 · 内容尺寸 $2",
  "cannotMeasure": "无法测量",
  "presetTitle": "$1 $2（$3）",
  "modeOuterShort": "外框",
  "modeViewportShort": "内容",
  "noTab": "未能获取当前标签页。",
  "resizing": "正在调整…",
  "cannotMeasurePage": "当前页面不支持测量内容尺寸，请先在普通网页中使用内容模式。",
  "resizeFailed": "调整失败：$1。",
  "unknownError": "未知错误",
  "resizedApprox": "已根据上次测量的边框尺寸进行调整，内容尺寸约为 $1。",
  "resizedViewport": "内容尺寸已调整为 $1。",
  "resizedOuter": "外框尺寸已调整为 $1。",
  "invalidSize": "请输入 200 至 10000 之间的宽度和高度。",
  "optionsTitle": "ViewSnap 设置",
  "optionsSubtitle": "预设、模式与外观设置，修改后立即生效。",
  "defaultModeHeading": "默认尺寸模式",
  "defaultModeLabel": "弹窗默认使用的尺寸模式",
  "defaultModeHint": "窗口外框指整个浏览器窗口的尺寸；标签页内容指网页区域（视口）的尺寸，不包含工具栏与窗口边框。",
  "appearance": "外观",
  "appearanceHint": "选择「跟随系统」时，界面将随 Edge 的深浅色主题自动切换，工具栏图标颜色同步更新。",
  "themeAuto": "跟随系统",
  "themeLight": "浅色",
  "themeDark": "深色",
  "presetsHeading": "预设尺寸",
  "nameOptional": "名称（选填）",
  "nameLabel": "名称",
  "deviceType": "设备类型",
  "iconAuto": "图标：自动",
  "addPreset": "添加预设",
  "notesHeading": "说明",
  "noteMeasure": "在 Edge 设置页、新标签页等系统页面中无法测量内容尺寸，扩展将依据上次测量的边框尺寸进行估算；在普通网页中使用一次内容模式后即可获得准确结果。",
  "noteLimit": "超出屏幕范围或小于系统最小宽度的尺寸将被 Windows 限制。",
  "resetHint": "可将预设恢复为默认配置。",
  "resetPresets": "恢复默认预设",
  "typeDesktop": "桌面",
  "typeLaptop": "笔记本",
  "typeTablet": "平板",
  "typePhone": "手机",
  "typeWindow": "窗口",
  "presetComputer": "电脑",
  "presetTablet": "平板",
  "presetPhone": "手机",
  "custom": "自定义",
  "dragToReorder": "拖动以调整顺序",
  "presetName": "预设名称",
  "saved": "设置已保存。",
  "deviceIcon": "设备图标",
  "deletePreset": "删除 $1",
  "keepOnePreset": "至少需要保留一个预设。",
  "deletedPreset": "已删除预设 $1。",
  "orderSaved": "预设顺序已保存。",
  "presetExists": "预设 $1 已存在于列表中。",
  "presetAdded": "已添加预设：$1。",
  "resetConfirm": "确定要恢复默认预设吗？自定义预设将被清除。",
  "resetDone": "已恢复默认预设。"
};

function t(key, subs) {
  let msg = "";
  if (typeof chrome !== "undefined" && chrome.i18n) {
    msg = chrome.i18n.getMessage(key, subs) || "";
  }
  if (!msg) {
    msg = FALLBACK_ZH[key] || key;
    (subs || []).forEach((s, i) => { msg = msg.split("$" + (i + 1)).join(s); });
  }
  return msg;
}

function applyI18n() {
  if (typeof chrome !== "undefined" && chrome.i18n) {
    document.documentElement.lang = chrome.i18n.getUILanguage();
  }
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
}

function defaultPresets() {
  return [
    { name: t("presetComputer"), w: 1920, h: 1080, type: "desktop" },
    { name: t("presetTablet"), w: 820, h: 1180, type: "tablet" },
    { name: t("presetPhone"), w: 430, h: 932, type: "phone" },
  ];
}

function typeLabels() {
  return {
    desktop: t("typeDesktop"),
    laptop: t("typeLaptop"),
    tablet: t("typeTablet"),
    phone: t("typePhone"),
    window: t("typeWindow"),
  };
}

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
      name: typeof p.name === "string" && p.name.trim() ? p.name.trim().slice(0, 24) : typeLabels()[p.type] || t("custom"),
      w: p.w,
      h: p.h,
      type: ["desktop","laptop","tablet","phone","window"].includes(p.type) ? p.type : guessType(p.w, p.h),
    }));
  return out.length ? out : null;
}

const hasStorage =
  typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;

async function loadSettings() {
  const fallback = {
    presets: defaultPresets(),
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
