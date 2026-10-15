#!/usr/bin/env node
// inspect.mjs: render a page in a real browser, screenshot it at several
// widths and write a report.json of what the page actually does (fonts,
// colors, heading sizes, measure, overflow, missing alt text, low contrast,
// rendered fonts vs declared fonts, missing viewport meta).
//
// Usage:
//   node scripts/inspect.mjs <url-or-html-path> [--out dir] [--widths 1440,390] [--wait ms]
//
// Needs Node 22+, Playwright (playwright or playwright-core) and a Chrome or
// Chromium. Without adding a dependency (npx downloads playwright-core into its
// cache on the first run):
//   npx -y -p playwright-core@1.63.0 node scripts/inspect.mjs ./index.html
// Browser: INSPECT_CHROME=/path/to/chrome, else installed Chrome, else
// Playwright's own Chromium, else any cached Chromium or system Chrome/Edge.

import { mkdir, writeFile, stat } from "node:fs/promises";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Pinned so the npx hint is reproducible. Any Playwright 1.4x+ works.
const PW_VERSION = "1.63.0";
const NAV_BUDGET_MS = 45000; // total navigation wait per width
const SETTLE_MS = 1500; // settle time when networkidle never arrives
const MOBILE_BELOW = 768; // widths under this are emulated as a touch phone

const HELP = `inspect.mjs: screenshot a page and report what it really renders.

Usage:
  node scripts/inspect.mjs <url-or-html-path> [--out dir] [--widths 1440,390] [--wait ms]

Options:
  --out dir        output folder (default .inspiration-out/inspect)
  --widths list    comma-separated viewport widths (default 1440,390)
  --wait ms        extra wait after load, for intro animations (default 400)

Widths under ${MOBILE_BELOW} are emulated as a phone (isMobile, hasTouch), so a
missing <meta name="viewport"> shows up as a zoomed-out 980px layout.

Without adding a dependency (npx downloads playwright-core on the first run):
  npx -y -p playwright-core@${PW_VERSION} node scripts/inspect.mjs <target>
Needs a Chrome or Chromium; with none installed, run once:
  npx -y playwright@${PW_VERSION} install chromium

Environment:
  INSPECT_CHROME   path to a Chrome or Chromium executable to use

Outputs page-<width>.png per width plus report.json, and prints their paths.`;

const PLAYWRIGHT_HELP = `Playwright was not found. Pick one:
  1. Via npx:      npx -y -p playwright-core@${PW_VERSION} node scripts/inspect.mjs <target>
                   (downloads playwright-core into the npx cache on the first run)
  2. In a project: npm i -D playwright-core@${PW_VERSION}   (or pnpm add -D playwright-core@${PW_VERSION})
Playwright-core drives your installed Chrome. If you have no Chrome, run
  npx -y playwright@${PW_VERSION} install chromium
or set INSPECT_CHROME=/path/to/chrome.`;

function parseArgs(argv) {
  const opts = { target: null, out: ".inspiration-out/inspect", widths: [1440, 390], wait: 400 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) fail(`Missing value for ${a}`);
      return v;
    };
    if (a === "-h" || a === "--help") {
      console.log(HELP);
      process.exit(0);
    } else if (a === "--out") opts.out = next();
    else if (a.startsWith("--out=")) opts.out = a.slice(6);
    else if (a === "--widths") opts.widths = parseWidths(next());
    else if (a.startsWith("--widths=")) opts.widths = parseWidths(a.slice(9));
    else if (a === "--wait") opts.wait = Number(next()) || 0;
    else if (a.startsWith("--wait=")) opts.wait = Number(a.slice(7)) || 0;
    else if (a.startsWith("-")) fail(`Unknown option ${a}\n\n${HELP}`);
    else if (!opts.target) opts.target = a;
    else fail(`Unexpected argument ${a}`);
  }
  if (!opts.target) fail(HELP);
  return opts;
}

function parseWidths(s) {
  const w = s.split(",").map((x) => parseInt(x.trim(), 10)).filter((n) => n >= 200 && n <= 4000);
  if (!w.length) fail(`--widths needs numbers between 200 and 4000, got "${s}"`);
  return w;
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

// Resolve playwright from wherever it might live: next to this script, the
// current project, NODE_PATH, an npx cache on PATH, or the global prefix.
async function loadPlaywright() {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const bases = [here, process.cwd()];
  for (const p of (process.env.NODE_PATH || "").split(path.delimiter)) if (p) bases.push(p);
  for (const p of (process.env.PATH || "").split(path.delimiter)) {
    if (p && path.basename(p) === ".bin" && path.basename(path.dirname(p)) === "node_modules") bases.push(p);
  }
  const prefix = path.dirname(path.dirname(process.execPath));
  bases.push(path.join(prefix, "lib", "node_modules"), path.join(path.dirname(process.execPath), "node_modules"));
  // Windows: npm's global prefix is %APPDATA%\npm by default.
  if (process.env.APPDATA) bases.push(path.join(process.env.APPDATA, "npm", "node_modules"));

  const names = ["playwright", "playwright-core"];
  for (const name of names) {
    try {
      const mod = await import(name);
      const chromium = mod.chromium || mod.default?.chromium;
      if (chromium) return { chromium, from: name };
    } catch {}
  }
  for (const base of bases) {
    for (const name of names) {
      try {
        const resolved = createRequire(path.join(base, "noop.js")).resolve(name);
        const mod = await import(pathToFileURL(resolved).href);
        const chromium = mod.chromium || mod.default?.chromium;
        if (chromium) return { chromium, from: resolved };
      } catch {}
    }
  }
  return null;
}

const COMMON_CHROME_PATHS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/snap/bin/chromium",
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "Google", "Chrome", "Application", "chrome.exe"),
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
].filter(Boolean);

// Any Chromium a previous Playwright install left behind, whatever its version.
function cachedChromiums() {
  const home = process.env.HOME || process.env.USERPROFILE || "";
  const roots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    path.join(home, ".cache", "ms-playwright"),
    path.join(home, "Library", "Caches", "ms-playwright"),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "ms-playwright"),
  ].filter((r) => r && r !== "0" && existsSync(r));
  const cft = ["Google Chrome for Testing.app", "Contents", "MacOS", "Google Chrome for Testing"];
  // Full Chromium builds (older Chromium layout and newer Chrome for Testing).
  const fullTails = [
    ["chrome-linux", "chrome"],
    ["chrome-linux64", "chrome"],
    ["chrome-mac", "Chromium.app", "Contents", "MacOS", "Chromium"],
    ["chrome-mac-arm64", "Chromium.app", "Contents", "MacOS", "Chromium"],
    ["chrome-mac", ...cft],
    ["chrome-mac-arm64", ...cft],
    ["chrome-mac-x64", ...cft],
    ["chrome-win", "chrome.exe"],
    ["chrome-win64", "chrome.exe"],
  ];
  // Headless shell builds (chromium_headless_shell-<rev>), tried after full ones.
  const shellTails = [
    ["chrome-linux", "headless_shell"],
    ["chrome-headless-shell-linux64", "chrome-headless-shell"],
    ["chrome-mac", "headless_shell"],
    ["chrome-headless-shell-mac-arm64", "chrome-headless-shell"],
    ["chrome-headless-shell-mac-x64", "chrome-headless-shell"],
    ["chrome-win", "headless_shell.exe"],
    ["chrome-headless-shell-win64", "chrome-headless-shell.exe"],
  ];
  const rev = (d) => parseInt(d.replace(/^\D+/, ""), 10) || 0;
  const full = [];
  const shells = [];
  for (const root of roots) {
    let dirs = [];
    try {
      dirs = readdirSync(root).filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d)).sort((a, b) => rev(b) - rev(a));
    } catch {}
    for (const d of dirs) {
      const isShell = d.startsWith("chromium_headless_shell-");
      for (const t of isShell ? shellTails : fullTails) {
        const p = path.join(root, d, ...t);
        if (existsSync(p)) (isShell ? shells : full).push(p);
      }
    }
  }
  return [...full, ...shells];
}

async function launch(chromium) {
  const attempts = [];
  if (process.env.INSPECT_CHROME) attempts.push({ label: `INSPECT_CHROME (${process.env.INSPECT_CHROME})`, opts: { executablePath: process.env.INSPECT_CHROME } });
  attempts.push({ label: "installed Chrome", opts: { channel: "chrome" } });
  attempts.push({ label: "Playwright Chromium", opts: {} });
  for (const p of [...cachedChromiums(), ...COMMON_CHROME_PATHS]) if (existsSync(p)) attempts.push({ label: p, opts: { executablePath: p } });
  const errors = [];
  for (const a of attempts) {
    try {
      const browser = await chromium.launch({ headless: true, ...a.opts });
      return { browser, label: a.label };
    } catch (e) {
      errors.push(`  ${a.label}: ${String(e.message || e).split("\n")[0]}`);
    }
  }
  fail(`Could not launch a browser.\n${errors.join("\n")}\n\nSet INSPECT_CHROME=/path/to/chrome, or run: npx -y playwright@${PW_VERSION} install chromium`);
}

async function resolveTarget(t) {
  if (/^(https?|file):\/\//i.test(t)) return t;
  if (/^localhost(:\d+)?(\/|$)/i.test(t)) return `http://${t}`;
  let p = path.resolve(t);
  if (!existsSync(p)) fail(`Not a URL and no such file: ${t}`);
  if ((await stat(p)).isDirectory()) {
    p = path.join(p, "index.html");
    if (!existsSync(p)) fail(`Directory has no index.html: ${t}`);
  }
  return pathToFileURL(p).href;
}

// Runs inside the page. Keep it self-contained: no closures over Node scope.
function collect(args) {
  const MAX_EL = 4000;
  const vw = window.innerWidth;
  // The emulated device width. Without a viewport meta a mobile layout
  // viewport is 980px wide, so overflow is measured against the device.
  const deviceW = (args && args.deviceWidth) || vw;
  const limitW = Math.min(vw, deviceW);
  // Normalize any CSS color (rgb, hex, oklch, lab, color(), color-mix) to
  // sRGB 0..255 plus alpha 0..1 by painting it on a 1x1 canvas.
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = 1;
  const cctx = cvs.getContext("2d", { willReadFrequently: true });
  const colorCache = new Map();
  const parse = (c) => {
    if (!c || c === "none") return null;
    if (colorCache.has(c)) return colorCache.get(c);
    let out = null;
    try {
      // Two sentinels: an invalid color leaves each sentinel in place.
      cctx.fillStyle = "#000000";
      cctx.fillStyle = c;
      const a = cctx.fillStyle;
      cctx.fillStyle = "#ffffff";
      cctx.fillStyle = c;
      if (a === cctx.fillStyle) {
        cctx.clearRect(0, 0, 1, 1);
        cctx.fillRect(0, 0, 1, 1);
        const d = cctx.getImageData(0, 0, 1, 1).data;
        out = { r: d[0], g: d[1], b: d[2], a: Math.round((d[3] / 255) * 1000) / 1000 };
      }
    } catch {}
    colorCache.set(c, out);
    return out;
  };
  const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const lum = (c) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const ratio = (a, b) => {
    const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const blend = (top, bottom) => ({
    r: top.r * top.a + bottom.r * (1 - top.a),
    g: top.g * top.a + bottom.g * (1 - top.a),
    b: top.b * top.a + bottom.b * (1 - top.a),
    a: 1,
  });
  const sel = (el) => {
    let s = el.tagName.toLowerCase();
    if (el.id) s += "#" + el.id;
    const cls = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
    if (cls.length) s += "." + cls.join(".");
    return s;
  };
  const visible = (el, cs, r) =>
    r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && parseFloat(cs.opacity) > 0.05;
  const ownText = (el) => {
    let t = "";
    for (const n of el.childNodes) if (n.nodeType === 3) t += n.textContent;
    return t.replace(/\s+/g, " ").trim();
  };
  // Effective background behind an element: blend translucent layers up to
  // the first opaque one. Background images make the answer unknowable.
  const backgroundOf = (el) => {
    const layers = [];
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return { image: true };
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) {
        layers.push(c);
        if (c.a >= 1) break;
      }
    }
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
    return { color: base };
  };
  // sr-only patterns: 1px boxes, clip rect(0 0 0 0), clip-path inset(50%).
  const visuallyHidden = (cs, r) =>
    (r.width <= 1 && r.height <= 1) ||
    (cs.position === "absolute" && /rect\(\s*0(px)?[\s,]+0(px)?[\s,]+0(px)?[\s,]+0(px)?\s*\)/.test(cs.clip)) ||
    /inset\(\s*50%/.test(cs.clipPath);
  const clipsX = (el) => {
    for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) {
      const o = getComputedStyle(n).overflowX;
      if (o === "hidden" || o === "clip" || o === "auto" || o === "scroll") return true;
    }
    return false;
  };

  const fonts = new Map();
  const textColors = new Map();
  const bgs = new Map();
  const lowContrast = [];
  const overflow = [];
  const paragraphs = [];
  let maxText = { width: 0, selector: null };
  let n = 0;

  // The page canvas itself (body, else html) counts as one full-page field.
  const pageBg = [document.body, document.documentElement].map((e) => parse(getComputedStyle(e).backgroundColor)).find((c) => c && c.a > 0.5);
  bgs.set(pageBg ? hex(pageBg) : "#ffffff", limitW * document.documentElement.scrollHeight);

  for (const el of document.body.querySelectorAll("*")) {
    if (++n > MAX_EL) break;
    if (["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD"].includes(el.tagName)) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (!visible(el, cs, r)) continue;

    const bgc = parse(cs.backgroundColor);
    if (bgc && bgc.a > 0.5) {
      const area = Math.min(r.width, limitW) * r.height;
      const k = hex(bgc);
      bgs.set(k, (bgs.get(k) || 0) + area);
    }

    // Off-canvas skip links (left:-9999px) end before x=0 and cause no
    // scroll, so only count boxes that stick out past the right edge or
    // straddle the left edge.
    if (cs.position !== "fixed" && (r.right > limitW + 1 || (r.left < -1 && r.right > 0)) && !visuallyHidden(cs, r) && !clipsX(el)) {
      overflow.push({ selector: sel(el), left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width) });
    }

    const text = ownText(el);
    if (!text) continue;
    const chars = text.length;
    const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const f = fonts.get(family) || { family, stack: cs.fontFamily, elements: 0, chars: 0, weights: new Set(), sizes: new Set() };
    f.elements++;
    f.chars += chars;
    f.weights.add(cs.fontWeight);
    f.sizes.add(Math.round(parseFloat(cs.fontSize)));
    fonts.set(family, f);

    const fg = parse(cs.color);
    if (fg) {
      const k = hex(fg);
      textColors.set(k, (textColors.get(k) || 0) + chars);
    }
    if (r.width > maxText.width) maxText = { width: Math.round(r.width), selector: sel(el) };

    if (el.tagName === "P" || el.tagName === "LI") {
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2;
      const lines = Math.max(1, Math.round(r.height / lh));
      if (lines >= 2) paragraphs.push({ selector: sel(el), charsPerLine: Math.round(el.textContent.trim().length / lines), width: Math.round(r.width) });
    }

    if (fg && lowContrast.length < 25) {
      const bg = backgroundOf(el);
      if (bg.image) continue;
      const shown = fg.a < 1 ? blend(fg, bg.color) : fg;
      const cr = ratio(shown, bg.color);
      const size = parseFloat(cs.fontSize);
      const bold = parseInt(cs.fontWeight, 10) >= 700;
      const large = size >= 24 || (bold && size >= 18.66);
      const need = large ? 3 : 4.5;
      if (cr < need) {
        lowContrast.push({
          selector: sel(el),
          text: text.slice(0, 60),
          color: hex(shown),
          background: hex(bg.color),
          ratio: Math.round(cr * 100) / 100,
          required: need,
          fontSize: Math.round(size),
        });
      }
    }
  }

  const top = (m, k) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, k);
  const totalChars = [...textColors.values()].reduce((a, b) => a + b, 0) || 1;
  const totalBg = [...bgs.values()].reduce((a, b) => a + b, 0) || 1;

  const headings = [...document.querySelectorAll("h1, h2, h3")].slice(0, 30).map((h) => {
    const cs = getComputedStyle(h);
    return {
      tag: h.tagName.toLowerCase(),
      text: h.textContent.replace(/\s+/g, " ").trim().slice(0, 80),
      fontSize: Math.round(parseFloat(cs.fontSize)),
      fontWeight: cs.fontWeight,
      lineHeight: cs.lineHeight,
      letterSpacing: cs.letterSpacing,
      fontFamily: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
    };
  });

  const imgs = [...document.images];
  const missingAlt = imgs.filter((i) => !i.hasAttribute("alt")).map((i) => (i.currentSrc || i.src || "").slice(0, 120));
  const broken = imgs.filter((i) => i.complete && i.naturalWidth === 0 && (i.currentSrc || i.src)).map((i) => (i.currentSrc || i.src).slice(0, 120));

  const loadedFaces = [];
  const faceStatus = new Map(); // lowercased family -> Set of FontFace statuses
  try {
    for (const ff of document.fonts) {
      const fam = ff.family.replace(/["']/g, "").trim();
      if (ff.status === "loaded") loadedFaces.push(`${fam} ${ff.weight} ${ff.style}`);
      const k = fam.toLowerCase();
      if (!faceStatus.has(k)) faceStatus.set(k, new Set());
      faceStatus.get(k).add(ff.status);
    }
  } catch {}

  // Declared first families that have no loaded FontFace and are not
  // installed locally render in a fallback. Installed check: does the
  // family change text width versus a bare generic?
  const GENERIC = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "emoji", "math", "fangsong", "-apple-system", "blinkmacsystemfont", "inherit", "initial"]);
  const installed = (fam) => {
    try {
      const probe = "mmmmmmmmmmlli1WQ@#&gyj";
      const q = `"${fam.replace(/["\\]/g, "")}"`;
      for (const g of ["monospace", "serif", "sans-serif"]) {
        cctx.font = `72px ${g}`;
        const base = cctx.measureText(probe).width;
        cctx.font = `72px ${q}, ${g}`;
        if (Math.abs(cctx.measureText(probe).width - base) > 0.5) return true;
      }
    } catch {}
    return false;
  };
  const fontAvailability = [...fonts.values()].map((f) => {
    const k = f.family.toLowerCase();
    const generic = GENERIC.has(k);
    const statuses = faceStatus.has(k) ? [...faceStatus.get(k)] : [];
    const faceLoaded = statuses.includes("loaded");
    const local = generic || faceLoaded ? null : installed(f.family);
    return { family: f.family, generic, fontFaceStatuses: statuses, fontFaceLoaded: faceLoaded, installedLocally: local, missing: !generic && !faceLoaded && local === false };
  });

  const vpMeta = document.querySelector('meta[name="viewport" i]');
  const docW = document.documentElement.scrollWidth;
  paragraphs.sort((a, b) => b.charsPerLine - a.charsPerLine);

  return {
    title: document.title,
    viewport: { width: vw, height: window.innerHeight, deviceWidth: deviceW, layoutWidth: document.documentElement.clientWidth },
    viewportMeta: vpMeta ? vpMeta.getAttribute("content") || "" : null,
    missingViewportMeta: !vpMeta,
    documentHeight: document.documentElement.scrollHeight,
    elementsScanned: Math.min(n, MAX_EL),
    fonts: [...fonts.values()]
      .sort((a, b) => b.chars - a.chars)
      .map((f) => ({ family: f.family, stack: f.stack, elements: f.elements, chars: f.chars, weights: [...f.weights].sort(), sizes: [...f.sizes].sort((a, b) => a - b) })),
    loadedFontFaces: [...new Set(loadedFaces)],
    fontAvailability,
    textColors: top(textColors, 8).map(([color, c]) => ({ color, share: Math.round((c / totalChars) * 100) / 100 })),
    backgrounds: top(bgs, 8).map(([color, a]) => ({ color, share: Math.round((a / totalBg) * 100) / 100 })),
    headings,
    maxTextBlockWidth: maxText,
    widestMeasure: paragraphs.slice(0, 3),
    horizontalOverflow: { scrollWidth: docW, comparedTo: limitW, overflows: docW > limitW + 1, offenders: overflow.slice(0, 12) },
    images: { total: imgs.length, missingAlt: missingAlt.slice(0, 20), missingAltCount: missingAlt.length, broken: broken.slice(0, 10) },
    lowContrast,
  };
}

// Runs inside the page. Tags the first visible h1, h2, h3, p, button and a
// (or the first descendant that owns text) so CDP can find them, and
// returns what each one declares.
function tagFontSamples() {
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
  };
  const faces = new Map();
  try {
    for (const ff of document.fonts) {
      const k = ff.family.replace(/["']/g, "").trim().toLowerCase();
      if (!faces.has(k)) faces.set(k, new Set());
      faces.get(k).add(ff.status);
    }
  } catch {}
  // Same width probe as collect(): does the family exist on this machine
  // (possibly as a metric-compatible alias, e.g. Arial as Liberation Sans)?
  const ctx = document.createElement("canvas").getContext("2d");
  const installed = (fam) => {
    try {
      const probe = "mmmmmmmmmmlli1WQ@#&gyj";
      const q = `"${fam.replace(/["\\]/g, "")}"`;
      for (const g of ["monospace", "serif", "sans-serif"]) {
        ctx.font = `72px ${g}`;
        const base = ctx.measureText(probe).width;
        ctx.font = `72px ${q}, ${g}`;
        if (Math.abs(ctx.measureText(probe).width - base) > 0.5) return true;
      }
    } catch {}
    return false;
  };
  const out = [];
  for (const tag of ["h1", "h2", "h3", "p", "button", "a"]) {
    let target = null;
    for (const el of document.querySelectorAll(tag)) {
      if (!shown(el) || !el.textContent.trim()) continue;
      target = ownText(el) ? el : [...el.querySelectorAll("*")].find((d) => ownText(d) && shown(d));
      if (target) break;
    }
    if (!target) continue;
    target.setAttribute("data-inspect-font-sample", tag);
    const cs = getComputedStyle(target);
    const declared = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
    const st = faces.get(declared.toLowerCase());
    out.push({
      tag,
      text: target.textContent.replace(/\s+/g, " ").trim().slice(0, 60),
      declared,
      stack: cs.fontFamily,
      fontWeight: cs.fontWeight,
      fontFaceStatuses: st ? [...st] : [],
      installedLocally: st ? null : installed(declared),
    });
  }
  return out;
}

const GENERIC_FAMILIES = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "emoji", "math", "fangsong", "-apple-system", "blinkmacsystemfont"]);

// Ask Chromium which platform fonts actually drew each sample's glyphs.
// Returns { renderedFonts, fallbackWarnings, error }. Fails soft.
async function renderedFonts(page) {
  let samples;
  try {
    samples = await page.evaluate(tagFontSamples);
  } catch (e) {
    return { renderedFonts: null, fallbackWarnings: [], error: `sample tagging failed: ${String(e.message || e).split("\n")[0]}` };
  }
  let cdp;
  try {
    cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable");
    await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument", { depth: 0 });
    const rendered = [];
    const warnings = [];
    for (const smp of samples) {
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: `[data-inspect-font-sample="${smp.tag}"]` });
      if (!nodeId) continue;
      const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
      const used = (fonts || []).map((f) => ({ familyName: f.familyName, postScriptName: f.postScriptName, isCustomFont: !!f.isCustomFont, glyphCount: f.glyphCount })).sort((a, b) => b.glyphCount - a.glyphCount);
      const primary = used[0] || null;
      rendered.push({ selector: smp.tag, text: smp.text, declared: smp.declared, declaredStack: smp.stack, fontWeight: smp.fontWeight, rendered: used, primary: primary && primary.familyName });
      if (!primary) continue;
      const declared = smp.declared.toLowerCase();
      if (GENERIC_FAMILIES.has(declared)) continue;
      // A webfont renders under its file's internal name, not the @font-face
      // alias, so for a FontFace family a custom font counts as a match.
      const hasFace = smp.fontFaceStatuses.length > 0;
      const ok = hasFace ? primary.isCustomFont : primary.familyName.toLowerCase() === declared || primary.postScriptName.toLowerCase().replace(/-.*$/, "") === declared.replace(/\s+/g, "");
      if (!ok && !hasFace && smp.installedLocally) {
        // The OS answered with a stand-in it considers equivalent. Worth
        // knowing (metrics match, glyph shapes differ) but not a broken font.
        warnings.push({
          type: "system-substitute",
          selector: smp.tag,
          declared: smp.declared,
          rendered: primary.familyName,
          fontFaceStatuses: [],
          message: `${smp.tag} declares "${smp.declared}", which this machine maps to ${primary.familyName}; other machines may show the real face`,
        });
      } else if (!ok) {
        warnings.push({
          type: "rendered-fallback",
          selector: smp.tag,
          declared: smp.declared,
          rendered: primary.familyName,
          fontFaceStatuses: smp.fontFaceStatuses,
          message: hasFace
            ? `${smp.tag} declares "${smp.declared}" (FontFace ${smp.fontFaceStatuses.join("/")}) but renders in ${primary.familyName}: the webfont did not load or lacks these glyphs`
            : `${smp.tag} declares "${smp.declared}" but renders in ${primary.familyName}: not a loaded webfont and not installed here`,
        });
      }
    }
    return { renderedFonts: rendered, fallbackWarnings: warnings, error: null };
  } catch (e) {
    return { renderedFonts: null, fallbackWarnings: [], error: `CDP unavailable: ${String(e.message || e).split("\n")[0]}` };
  } finally {
    try {
      await cdp?.detach();
    } catch {}
  }
}

// networkidle first; if it never arrives, keep the page we have (no second
// navigation), wait for load within the remaining budget, then settle.
async function navigate(page, url) {
  const t0 = Date.now();
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: NAV_BUDGET_MS - SETTLE_MS });
    return { waitedFor: "networkidle", ms: Date.now() - t0 };
  } catch (e) {
    if (!(e && e.name === "TimeoutError")) throw e;
  }
  let waitedFor = "load+settle";
  const left = Math.max(500, NAV_BUDGET_MS - SETTLE_MS - (Date.now() - t0));
  try {
    await page.waitForLoadState("load", { timeout: left });
  } catch {
    waitedFor = "partial (load timed out)";
  }
  await page.waitForTimeout(SETTLE_MS);
  return { waitedFor, ms: Date.now() - t0 };
}

// When output lands inside the current project and its .gitignore does not
// cover it, print a one-line tip. Never edits files.
function gitignoreTip(out) {
  try {
    const cwd = process.cwd();
    const rel = path.relative(cwd, out);
    if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return;
    const gi = path.join(cwd, ".gitignore");
    if (!existsSync(gi)) return;
    const top = rel.split(/[\\/]/)[0];
    const lines = readFileSync(gi, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    const covered = lines.some((l) => l.replace(/^\//, "").replace(/\/$/, "").replace(/\/\*\*?$/, "") === top);
    if (!covered) console.log(`tip: add "${top}/" to .gitignore so inspector output stays out of git`);
  } catch {}
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const url = await resolveTarget(opts.target);
  const pw = await loadPlaywright();
  if (!pw) fail(PLAYWRIGHT_HELP);
  const { browser, label } = await launch(pw.chromium);
  const out = path.resolve(opts.out);
  await mkdir(out, { recursive: true });

  const report = { target: url, generatedAt: new Date().toISOString(), browser: label, playwright: pw.from, widths: {}, consoleErrors: [] };
  const shots = [];
  try {
    for (const width of opts.widths) {
      const mobile = width < MOBILE_BELOW;
      const context = await browser.newContext({ viewport: { width, height: mobile ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
      const page = await context.newPage();
      page.on("pageerror", (e) => report.consoleErrors.length < 20 && report.consoleErrors.push(`[${width}] ${String(e.message || e).slice(0, 200)}`));
      page.on("console", (m) => m.type() === "error" && report.consoleErrors.length < 20 && report.consoleErrors.push(`[${width}] ${m.text().slice(0, 200)}`));
      const navigation = await navigate(page, url);
      // Scroll through once so lazy images and scroll-triggered reveals fire.
      await page.evaluate(async () => {
        const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
        try {
          await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 5000))]);
        } catch {}
      });
      if (opts.wait) await page.waitForTimeout(opts.wait);
      const file = path.join(out, `page-${width}.png`);
      // Playwright's screenshot waits for document.fonts.ready, which never
      // settles while load is pending (a hung image, say). Fall back to a raw
      // CDP capture of the full page rather than abort the whole run.
      let screenshotNote = null;
      try {
        await page.screenshot({ path: file, fullPage: true, animations: "disabled", timeout: 15000 });
        shots.push(file);
      } catch (e) {
        let cdp;
        try {
          cdp = await context.newCDPSession(page);
          const { cssContentSize: c } = await cdp.send("Page.getLayoutMetrics");
          const { data: png } = await cdp.send("Page.captureScreenshot", {
            format: "png",
            captureBeyondViewport: true,
            clip: { x: 0, y: 0, width: Math.ceil(c.width), height: Math.min(Math.ceil(c.height), 16000), scale: 1 },
          });
          await writeFile(file, Buffer.from(png, "base64"));
          shots.push(file);
          screenshotNote = "captured via CDP: the page had not finished loading";
        } catch (e2) {
          screenshotNote = `no screenshot: ${String(e2.message || e2).split("\n")[0]}`;
        } finally {
          try {
            await cdp?.detach();
          } catch {}
        }
      }
      const data = await page.evaluate(collect, { deviceWidth: width });
      const rf = await renderedFonts(page);
      const fallbackWarnings = [...rf.fallbackWarnings];
      const covered = new Set(rf.fallbackWarnings.filter((w) => w.type === "rendered-fallback").map((w) => w.declared.toLowerCase()));
      for (const f of data.fontAvailability) {
        if (!f.missing || covered.has(f.family.toLowerCase())) continue;
        fallbackWarnings.push({
          type: "unloaded-family",
          declared: f.family,
          fontFaceStatuses: f.fontFaceStatuses,
          message: `"${f.family}" is declared but has no loaded FontFace${f.fontFaceStatuses.length ? ` (FontFace ${f.fontFaceStatuses.join("/")})` : ""} and is not installed here, so it renders in a fallback`,
        });
      }
      report.widths[width] = {
        screenshot: shots.includes(file) ? file : null,
        ...(screenshotNote ? { screenshotNote } : {}),
        emulation: { isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 },
        navigation,
        ...data,
        renderedFonts: rf.renderedFonts,
        ...(rf.error ? { renderedFontsError: rf.error } : {}),
        fallbackWarnings,
      };
      if (report.missingViewportMeta === undefined) report.missingViewportMeta = data.missingViewportMeta;
      await context.close();
    }
  } finally {
    await browser.close();
  }

  const reportPath = path.join(out, "report.json");
  await writeFile(reportPath, JSON.stringify(report, null, 2));

  console.log(`Rendered ${url} with ${label}`);
  gitignoreTip(out);
  for (const s of shots) console.log(`screenshot: ${s}`);
  console.log(`report:     ${reportPath}`);
  for (const [w, r] of Object.entries(report.widths)) {
    const flags = [];
    if (r.horizontalOverflow.overflows) flags.push(`horizontal overflow (${r.horizontalOverflow.scrollWidth}px > ${r.horizontalOverflow.comparedTo}px)`);
    if (r.missingViewportMeta && r.emulation.isMobile) flags.push("no viewport meta (phone renders a zoomed-out 980px layout)");
    const realFallbacks = r.fallbackWarnings.filter((x) => x.type !== "system-substitute");
    if (realFallbacks.length) flags.push(`${realFallbacks.length} font fallback warnings`);
    if (r.renderedFontsError) flags.push(`rendered fonts unavailable (${r.renderedFontsError})`);
    if (r.lowContrast.length) flags.push(`${r.lowContrast.length} low-contrast text samples`);
    if (r.images.missingAltCount) flags.push(`${r.images.missingAltCount} images missing alt`);
    if (r.images.broken.length) flags.push(`${r.images.broken.length} broken images`);
    const shownFonts = r.renderedFonts ? [...new Set(r.renderedFonts.map((x) => x.primary).filter(Boolean))].slice(0, 3).join(", ") : null;
    console.log(`[${w}] fonts: ${r.fonts.slice(0, 3).map((f) => f.family).join(", ") || "none"}${shownFonts ? ` (rendered: ${shownFonts})` : ""}; ${flags.join("; ") || "no flags"}`);
    for (const fw of realFallbacks.slice(0, 4)) console.log(`  font: ${fw.message}`);
  }
  if (report.consoleErrors.length) console.log(`console errors: ${report.consoleErrors.length} (see report.json)`);
}

main().catch((e) => fail(`inspect.mjs failed: ${e && e.stack ? e.stack : e}`));
