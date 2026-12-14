// Turns the question bank sheet (exported as CSV) into the game's question files.
//
//   Reads:  data/sheet/technicals.csv     -> writes data/technicals.json
//           data/sheet/quick-numbers.csv  -> writes data/quick-numbers.json
//           data/aliases.json             (other ways people type each answer)
//
// Run it by hand with:  npm run import-questions
// It also runs automatically before every build (so Vercel always uses the
// latest CSVs in data/sheet). Bad rows are skipped and listed, never fatal.
//
// The CSV file names don't have to match exactly: any .csv in data/sheet with
// "technical" or "quick" in its name is picked up, so a fresh Google Sheets
// export ("Corner Office question bank - Technicals.csv") works as is.

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SHEET_DIR = path.join(ROOT, "data", "sheet");
const OUT_TECH = path.join(ROOT, "data", "technicals.json");
const OUT_QUICK = path.join(ROOT, "data", "quick-numbers.json");
const ALIASES = path.join(ROOT, "data", "aliases.json");

const TIERS = [
  { key: "mailroom", header: "mailroom" },
  { key: "intern", header: "intern" },
  { key: "analyst", header: "analyst" },
  { key: "vp", header: "vp" },
  { key: "cornerOffice", header: "corner office" },
];

// ---------- CSV ----------

function parseCsv(text) {
  text = text.replace(/^﻿/, "");
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

// Turns rows into objects keyed by lowercase header ("corner office (100)" etc.)
function toRecords(rows) {
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((cells, i) => {
    const rec = { _line: i + 2 };
    headers.forEach((h, j) => (rec[h] = (cells[j] ?? "").trim()));
    return rec;
  });
}

const col = (rec, start) => {
  const key = Object.keys(rec).find((k) => k === start || k.startsWith(start + " ") || k.startsWith(start + "("));
  return key ? rec[key] : "";
};

function findCsv(word) {
  if (!fs.existsSync(SHEET_DIR)) return null;
  const files = fs
    .readdirSync(SHEET_DIR)
    .filter((f) => f.toLowerCase().endsWith(".csv") && f.toLowerCase().includes(word))
    .map((f) => path.join(SHEET_DIR, f))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs); // newest first
  if (files.length > 1)
    console.warn(`[import-questions] More than one "${word}" CSV in data/sheet. Using ${path.basename(files[0])}. Delete the old one so there's no mix-up.`);
  return files[0] ?? null;
}

// ---------- shared helpers ----------

const STATUSES = { draft: "draft", "needs fix": "needs-fix", "needs-fix": "needs-fix", checked: "checked" };

function parseStatus(raw) {
  const s = raw.toLowerCase().trim();
  if (!s) return { status: "draft", warning: 'no status, treated as "draft"' };
  return STATUSES[s] ? { status: STATUSES[s] } : { error: `unknown status "${raw}"` };
}

function parseId(raw, prefix) {
  const n = Number(raw);
  if (!raw || !Number.isInteger(n) || n <= 0) return null;
  return prefix + String(n).padStart(3, "0");
}

// Same idea as normalize() in lib/climb/match.ts, used to spot duplicates.
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9%+ ]+/g, " ")
    .split(/\s+/)
    .filter((w) => w && w !== "a" && w !== "an" && w !== "the")
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w))
    .join(" ");

const report = { problems: [], warnings: [] };
const problem = (file, line, msg) => report.problems.push(`${file} row ${line}: ${msg}`);
const warn = (file, line, msg) => report.warnings.push(`${file} row ${line}: ${msg}`);

// ---------- technicals ----------

function importTechnicals(file) {
  const aliasMap = new Map(
    Object.entries(JSON.parse(fs.readFileSync(ALIASES, "utf8")))
      .filter(([k]) => !k.startsWith("_"))
      .map(([k, v]) => [norm(k), v]),
  );
  const name = path.basename(file);
  const out = [];
  const seen = new Set();

  for (const rec of toRecords(parseCsv(fs.readFileSync(file, "utf8")))) {
    const line = rec._line;
    if (Object.entries(rec).every(([k, v]) => k === "_line" || !v)) continue; // blank row

    const id = parseId(rec["#"], "T");
    const prompt = rec["prompt"];
    const st = parseStatus(rec["status"] ?? "");
    if (!id) {
      problem(name, line, `missing or bad # ("${rec["#"]}")`);
      continue;
    }
    if (seen.has(id)) {
      problem(name, line, `duplicate # ${rec["#"]}`);
      continue;
    }
    if (!prompt) {
      problem(name, line, `${id} has no prompt`);
      continue;
    }
    if (st.error) {
      problem(name, line, `${id} ${st.error}`);
      continue;
    }
    if (st.warning) warn(name, line, `${id} ${st.warning}`);

    const tiers = {};
    const used = new Map(); // normalized text -> answer it belongs to
    for (const t of TIERS) {
      tiers[t.key] = [];
      for (const ans of col(rec, t.header).split(";").map((a) => a.trim()).filter(Boolean)) {
        const n = norm(ans);
        if (used.has(n)) {
          warn(name, line, `${id} lists "${ans}" twice, kept the first one`);
          continue;
        }
        used.set(n, ans);
        tiers[t.key].push(ans);
      }
    }
    if (used.size === 0) {
      problem(name, line, `${id} has no answers`);
      continue;
    }

    // Aliases: only add ones that don't collide with another answer on this question.
    const aliases = {};
    for (const t of TIERS)
      for (const ans of tiers[t.key]) {
        const list = [];
        for (const al of aliasMap.get(norm(ans)) ?? []) {
          const n = norm(al);
          if (!n || n === norm(ans)) continue;
          if (used.has(n) && used.get(n) !== ans) continue; // would steal another answer
          used.set(n, ans);
          list.push(al);
        }
        if (list.length) aliases[ans] = list;
      }

    seen.add(id);
    out.push({
      id,
      prompt,
      topic: rec["topic"] || "General",
      tiers,
      aliases,
      status: st.status,
      ...(rec["notes"] ? { notes: rec["notes"] } : {}),
    });
  }
  return out;
}

// ---------- quick numbers ----------

// "Up $4" -> 4, "Down $40" -> -40, "-$150.00" -> -150, "30%" -> 30, "2.75x" -> 2.75,
// "About 14.5%" -> 14.5, "'+88" -> 88, "Accretive" -> "accretive". Returns null if unclear.
function parseAnswer(raw) {
  const s = raw.trim().replace(/^'+/, "").trim().toLowerCase();
  if (!s) return null;
  const nums = s.match(/\d[\d,]*(?:\.\d+)?/g);
  if (!nums) return /^[a-z][a-z \-]*$/.test(s) ? s : null;
  if (nums.length > 1) return null;
  let v = Number(nums[0].replace(/,/g, ""));
  if (!Number.isFinite(v)) return null;
  const before = s.slice(0, s.indexOf(nums[0]));
  if (/-\s*\$?\s*$/.test(before) || /\bdown\b|\bdecrease|\bfall/.test(s)) v = -v;
  return v;
}

function importQuick(file) {
  const name = path.basename(file);
  const out = [];
  const seen = new Set();

  for (const rec of toRecords(parseCsv(fs.readFileSync(file, "utf8")))) {
    const line = rec._line;
    if (Object.entries(rec).every(([k, v]) => k === "_line" || !v)) continue;

    const id = parseId(rec["#"], "Q");
    const question = rec["question"];
    const st = parseStatus(rec["status"] ?? "");
    if (!id) {
      problem(name, line, `missing or bad # ("${rec["#"]}")`);
      continue;
    }
    if (seen.has(id)) {
      problem(name, line, `duplicate # ${rec["#"]}`);
      continue;
    }
    if (!question) {
      problem(name, line, `${id} has no question`);
      continue;
    }
    if (st.error) {
      problem(name, line, `${id} ${st.error}`);
      continue;
    }
    if (st.warning) warn(name, line, `${id} ${st.warning}`);

    const answer = parseAnswer(rec["answer"] ?? "");
    if (answer === null) {
      problem(name, line, `${id} answer "${rec["answer"]}" isn't a single number or word`);
      continue;
    }

    const accept = [answer];
    for (const raw of (col(rec, "also accept") || "").split(";").map((a) => a.trim()).filter(Boolean)) {
      const v = parseAnswer(raw);
      if (v === null || typeof v !== typeof answer) warn(name, line, `${id} couldn't read "${raw}" in Also accept, skipped it`);
      else if (!accept.includes(v)) accept.push(v);
    }

    seen.add(id);
    out.push({
      id,
      question,
      answer,
      accept,
      tolerance: /^\W*about\b/i.test(rec["answer"]) ? 1 : 0,
      topic: rec["topic"] || "General",
      source: rec["source"] || "",
      status: st.status,
    });
  }
  return out;
}

// ---------- run ----------

function summary(label, items) {
  const count = (s) => items.filter((q) => q.status === s).length;
  return `${label}: ${items.length} imported (${count("checked")} checked, ${count("draft")} draft, ${count("needs-fix")} needs fix)`;
}

const lines = [];
const techFile = findCsv("technical");
const quickFile = findCsv("quick");

if (techFile) {
  const tech = importTechnicals(techFile);
  fs.writeFileSync(OUT_TECH, JSON.stringify(tech, null, 2) + "\n");
  lines.push(summary("Technicals", tech));
  if (tech.filter((q) => q.status === "checked").length < 7)
    lines.push("  Heads up: fewer than 7 checked technicals, so the game fills in with drafts for now.");
} else lines.push("Technicals: no CSV found in data/sheet, kept the existing data/technicals.json");

if (quickFile) {
  const quick = importQuick(quickFile);
  fs.writeFileSync(OUT_QUICK, JSON.stringify(quick, null, 2) + "\n");
  lines.push(summary("Quick numbers", quick));
} else lines.push("Quick numbers: no CSV found in data/sheet, kept the existing data/quick-numbers.json");

console.log("\n[import-questions]");
for (const l of lines) console.log(l);
console.log(`\nRows skipped (${report.problems.length}):`);
for (const p of report.problems) console.log("  - " + p);
if (report.warnings.length) {
  console.log(`\nWarnings (${report.warnings.length}):`);
  for (const w of report.warnings) console.log("  - " + w);
}
console.log("");
