"use strict";

const $ = (id) => document.getElementById(id);
let settings = null;

function say(text, isError = false) {
  $("msg").textContent = text || "";
  $("msg").classList.toggle("error", isError);
}

function renderSegmented(id, attr, value) {
  for (const btn of $(id).querySelectorAll("button")) {
    btn.classList.toggle("active", btn.dataset[attr] === value);
  }
}

async function persistPresets() {
  await saveSettings({ presets: settings.presets });
}

function renderPresets() {
  const list = $("preset-list");
  list.textContent = "";
  settings.presets.forEach((p, i) => {
    const row = document.createElement("div");
    row.className = "preset-row";

    row.dataset.index = i;
    const handle = document.createElement("span");
    handle.className = "drag-handle";
    handle.title = "拖动以调整顺序";
    handle.innerHTML = iconSvg("grip", 18);
    handle.addEventListener("mousedown", () => { row.draggable = true; });

    const icon = document.createElement("span");
    icon.className = "dev-icon";
    icon.innerHTML = iconSvg(p.type, 24);

    const name = document.createElement("input");
    name.className = "p-name";
    name.value = p.name;
    name.maxLength = 24;
    name.title = "预设名称";
    name.addEventListener("change", () => {
      p.name = name.value.trim() || TYPE_LABELS[p.type];
      name.value = p.name;
      persistPresets();
      say("设置已保存。");
    });

    const size = document.createElement("span");
    size.className = "p-size";
    size.textContent = `${p.w} × ${p.h}`;

    const type = document.createElement("select");
    type.title = "设备图标";
    for (const [value, label] of Object.entries(TYPE_LABELS)) {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = label;
      opt.selected = value === p.type;
      type.appendChild(opt);
    }
    type.addEventListener("change", () => {
      p.type = type.value;
      icon.innerHTML = iconSvg(p.type, 24);
      persistPresets();
      say("设置已保存。");
    });

    const del = document.createElement("button");
    del.type = "button";
    del.className = "del";
    del.textContent = "×";
    del.title = `删除 ${p.w} × ${p.h}`;
    del.addEventListener("click", () => {
      if (settings.presets.length <= 1) {
        say("至少需要保留一个预设。", true);
        return;
      }
      settings.presets.splice(i, 1);
      persistPresets();
      renderPresets();
      say(`已删除预设 ${p.w} × ${p.h}。`);
    });

    row.append(handle, icon, name, size, type, del);
    list.appendChild(row);
  });
  enableDragSort(list);
}

let dragIndex = null;
function enableDragSort(list) {
  for (const row of list.querySelectorAll(".preset-row")) {
    row.addEventListener("dragstart", (e) => {
      dragIndex = Number(row.dataset.index);
      row.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(dragIndex));
    });
    row.addEventListener("dragend", () => {
      row.classList.remove("dragging");
      row.draggable = false;
      dragIndex = null;
      for (const r of list.querySelectorAll(".preset-row")) {
        r.classList.remove("drop-before", "drop-after");
      }
    });
    row.addEventListener("dragover", (e) => {
      if (dragIndex === null) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      const rect = row.getBoundingClientRect();
      const before = e.clientY < rect.top + rect.height / 2;
      for (const r of list.querySelectorAll(".preset-row")) {
        r.classList.remove("drop-before", "drop-after");
      }
      row.classList.add(before ? "drop-before" : "drop-after");
      row.dataset.dropBefore = before ? "1" : "";
    });
    row.addEventListener("drop", (e) => {
      e.preventDefault();
      if (dragIndex === null) return;
      let target = Number(row.dataset.index);
      if (!row.dataset.dropBefore) target += 1;
      if (target > dragIndex) target -= 1;
      if (target !== dragIndex) {
        const [moved] = settings.presets.splice(dragIndex, 1);
        settings.presets.splice(target, 0, moved);
        persistPresets();
        renderPresets();
        say("预设顺序已保存。");
      }
      dragIndex = null;
    });
  }
}

$("mode").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-mode]");
  if (!btn) return;
  settings.mode = btn.dataset.mode;
  saveSettings({ mode: settings.mode });
  renderSegmented("mode", "mode", settings.mode);
});

$("theme").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-theme]");
  if (!btn) return;
  settings.theme = btn.dataset.theme;
  saveSettings({ theme: settings.theme });
  applyTheme(settings.theme);
  renderSegmented("theme", "theme", settings.theme);
});

$("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const w = parseInt($("add-w").value, 10);
  const h = parseInt($("add-h").value, 10);
  if (!validSize(w, h)) {
    say("请输入 200 至 10000 之间的宽度和高度。", true);
    return;
  }
  if (settings.presets.some((p) => p.w === w && p.h === h)) {
    say(`预设 ${w} × ${h} 已存在于列表中。`, true);
    return;
  }
  const typeSel = $("add-type").value;
  const type = typeSel === "auto" ? guessType(w, h) : typeSel;
  const name = $("add-name").value.trim() || TYPE_LABELS[type];
  settings.presets.push({ name, w, h, type });
  persistPresets();
  renderPresets();
  $("add-name").value = "";
  $("add-w").value = "";
  $("add-h").value = "";
  say(`已添加预设：${name} ${w} × ${h}。`);
});

$("reset").addEventListener("click", () => {
  if (!confirm("确定要恢复默认预设吗？自定义预设将被清除。")) return;
  settings.presets = DEFAULT_PRESETS.map((p) => ({ ...p }));
  persistPresets();
  renderPresets();
  say("已恢复默认预设。");
});

(async () => {
  $("logo").innerHTML = iconSvg("window", 34);
  settings = await loadSettings();
  applyTheme(settings.theme);
  renderSegmented("mode", "mode", settings.mode);
  renderSegmented("theme", "theme", settings.theme);
  renderPresets();
})();
