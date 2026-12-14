"use strict";
/* Reports Edge's light/dark scheme so the toolbar icon can match it. */
const mq = window.matchMedia("(prefers-color-scheme: dark)");
function report() {
  chrome.runtime.sendMessage({ type: "theme", dark: mq.matches }).catch(() => {});
}
report();
mq.addEventListener("change", report);
