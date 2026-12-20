// Variables in label text: {{name}}. Built-ins: {{n}} counter ({{n:4}} pads to
// 0001), {{date}} (dd/mm/yyyy) and {{time}}.
const VAR_RE = /\{\{\s*([^{}]+?)\s*\}\}/g;
const BUILTIN = new Set(["n", "date", "time"]);

export function extractVariables(strings) {
  const names = new Map(); // lower-case -> first spelling
  let usesBuiltin = false;
  for (const s of strings) {
    if (typeof s !== "string") continue;
    for (const m of s.matchAll(VAR_RE)) {
      const name = m[1].split(":")[0].trim();
      if (BUILTIN.has(name.toLowerCase())) usesBuiltin = true;
      else if (!names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
    }
  }
  return { names: [...names.values()], usesBuiltin };
}

// row: object with lower-case keys. info: { n, date, time }.
export function substitute(str, row, info) {
  if (typeof str !== "string") return str;
  return str.replace(VAR_RE, (_, expr) => {
    const [rawName, arg] = expr.split(":").map((s) => s.trim());
    const name = rawName.toLowerCase();
    if (name === "n") {
      const width = parseInt(arg, 10) || 0;
      return String(info.n).padStart(width, "0");
    }
    if (name === "date") return info.date;
    if (name === "time") return info.time;
    return row && Object.prototype.hasOwnProperty.call(row, name) ? row[name] : "";
  });
}

export function nowInfo(n) {
  const d = new Date();
  return {
    n,
    date: d.toLocaleDateString("pt-PT"),
    time: d.toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" }),
  };
}

// CSV / pasted Excel cells. Separator is detected (Portuguese Excel uses ";").
// Quoted fields may contain separators, quotes ("") and line breaks.
export function parseTable(text) {
  let src = String(text || "");
  if (src.charCodeAt(0) === 0xfeff) src = src.slice(1);
  if (!src.trim()) return { headers: [], rows: [] };
  const firstLine = src.split(/\r?\n/, 1)[0];
  const counts = { ";": 0, "\t": 0, ",": 0 };
  let quoted = false;
  for (const ch of firstLine) {
    if (ch === '"') quoted = !quoted;
    else if (!quoted && ch in counts) counts[ch]++;
  }
  const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const sep = best[1] > 0 ? best[0] : ",";

  const records = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else inQuotes = false;
      } else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === sep) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      records.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== "" || row.length) {
    row.push(field);
    records.push(row);
  }
  const nonEmpty = records.filter((r) => r.some((c) => c.trim() !== ""));
  if (!nonEmpty.length) return { headers: [], rows: [] };
  const headers = nonEmpty[0].map((h) => h.trim());
  const rows = nonEmpty.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, i) => {
      if (h) obj[h.toLowerCase()] = (r[i] ?? "").trim();
    });
    return obj;
  });
  return { headers, rows, separator: sep };
}
