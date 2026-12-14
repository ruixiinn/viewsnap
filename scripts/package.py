#!/usr/bin/env python3
"""Build dist/viewsnap-<version>.zip for the extension store.

The store package has manifest.json at the zip root and contains only
runtime files (no README, assets, or scripts).
"""
import json
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUNTIME = [
    "manifest.json",
    "background.js",
    "common.js",
    "popup.html", "popup.css", "popup.js",
    "options.html", "options.css", "options.js",
    "theme.css",
    "offscreen.html", "offscreen.js",
]

def main():
    with open(os.path.join(ROOT, "manifest.json"), encoding="utf-8") as f:
        version = json.load(f)["version"]
    dist = os.path.join(ROOT, "dist")
    os.makedirs(dist, exist_ok=True)
    out = os.path.join(dist, f"viewsnap-{version}.zip")
    files = list(RUNTIME)
    for sub in ("icons", "_locales"):
        for dirpath, _dirs, names in os.walk(os.path.join(ROOT, sub)):
            for name in sorted(names):
                files.append(os.path.relpath(os.path.join(dirpath, name), ROOT))
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for rel in files:
            z.write(os.path.join(ROOT, rel), rel)
    print(out, os.path.getsize(out), "bytes,", len(files), "files")

if __name__ == "__main__":
    main()
