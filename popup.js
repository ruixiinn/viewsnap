"use strict";

const $ = (id) => document.getElementById(id);
let settings = null;
let mode = "outer";
let tabId = null;
let currentOuter = null;
let currentInner = null;
let busy = false;

function say(text, isError = false) {
  $("msg").textContent = text || "";
  $("msg").classList.toggle("error", isError);
}

function renderCurrent() {
  const outer = currentOuter ? `${currentOuter[0]} × ${currentOuter[1]}` : "—";
  const inner = currentInner ? `${currentInner[0]} × ${currentInner[1]}` : t("cannotMeasure");
  $("current").textContent = t("currentSizes", [outer, inner]);
}

function renderMode() {
  for (const btn of $("mode").querySelectorAll("button")) {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  }
}

function renderPresets() {
  const cur = mode === "viewport" ? currentInner : currentOuter;
  const grid = $("presets");
  grid.textContent = "";
  for (const p of settings.presets) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "preset";
    if (cur && cur[0] === p.w && cur[1] === p.h) btn.classList.add("active");
    btn.title = t("presetTitle", [p.name, `${p.w} × ${p.h}`, t(mode === "viewport" ? "modeViewportShort" : "modeOuterShort")]);
    btn.innerHTML =
      iconSvg(p.type, 24) +
      `<span class="size">${p.w} × ${p.h}</span>` +
      `<span class="name">${p.name}</span>`;
    btn.addEventListener("click", () => apply(p.w, p.h));
    grid.appendChild(btn);
  }
}

async function refreshCurrent() {
  if (typeof chrome === "undefined" || !chrome.windows) {
    currentOuter = [1920, 1080];
    currentInner = [1904, 978];
    renderCurrent();
    renderPresets();
    return;
  }
  const win = await chrome.windows.getCurrent();
  currentOuter = [win.width, win.height];
  renderCurrent();
  renderPresets();
  if (tabId != null) {
    try {
      const m = await chrome.runtime.sendMessage({ type: "measure", tabId });
      currentInner = m ? m.inner : null;
    } catch (_) {
      currentInner = null;
    }
    renderCurrent();
    renderPresets();
  }
}

async function apply(w, h) {
  if (busy) return;
  if (tabId == null) {
    say(t("noTab"), true);
    return;
  }
  busy = true;
  $("apply").disabled = true;
  say(t("resizing"));
  try {
    const workArea = {
      left: screen.availLeft || 0,
      top: screen.availTop || 0,
      width: screen.availWidth,
      height: screen.availHeight,
    };
    const res = await chrome.runtime.sendMessage({ type: "apply", mode, w, h, tabId, workArea });
    if (!res || !res.ok) {
      if (res && res.error === "cannot-measure") {
        say(t("cannotMeasurePage"), true);
      } else {
        say(t("resizeFailed", [(res && res.error) || t("unknownError")]), true);
      }
    } else if (mode === "viewport") {
      say(
        res.approx
          ? t("resizedApprox", [`${w} × ${h}`])
          : t("resizedViewport", [res.inner ? res.inner.join(" × ") : w + " × " + h])
      );
    } else {
      say(t("resizedOuter", [res.outer.join(" × ")]));
    }
  } catch (e) {
    say(t("resizeFailed", [e.message]), true);
  } finally {
    busy = false;
    $("apply").disabled = false;
    refreshCurrent();
  }
}

$("mode").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-mode]");
  if (!btn || btn.dataset.mode === mode) return;
  mode = btn.dataset.mode;
  saveSettings({ mode });
  renderMode();
  renderPresets();
});

$("apply").addEventListener("click", () => {
  const w = parseInt($("width").value, 10);
  const h = parseInt($("height").value, 10);
  if (!validSize(w, h)) {
    say(t("invalidSize"), true);
    return;
  }
  saveSettings({ lastCustom: [w, h] });
  apply(w, h);
});

for (const id of ["width", "height"]) {
  $(id).addEventListener("keydown", (e) => {
    if (e.key === "Enter") $("apply").click();
  });
}

$("settings").addEventListener("click", () => {
  if (chrome.runtime && chrome.runtime.openOptionsPage) chrome.runtime.openOptionsPage();
});

(async () => {
  applyI18n();
  $("logo").innerHTML = iconSvg("window", 26);
  $("settings").innerHTML = iconSvg("sliders", 20);

  settings = await loadSettings();
  applyTheme(settings.theme);
  mode = settings.mode;
  if (settings.lastCustom) {
    $("width").value = settings.lastCustom[0];
    $("height").value = settings.lastCustom[1];
  }
  renderMode();
  renderPresets();

  if (typeof chrome !== "undefined" && chrome.tabs) {
    // Keep the toolbar icon matched to Edge's current scheme.
    chrome.runtime
      .sendMessage({
        type: "theme",
        dark: window.matchMedia("(prefers-color-scheme: dark)").matches,
      })
      .catch(() => {});
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    tabId = tab ? tab.id : null;
  }
  refreshCurrent();
})();
