// Saved label designs live in IndexedDB (images are base64, far beyond the
// ~5 MB localStorage limit). Starter templates are built in and read-only.
const DB_NAME = "lxprint-templates";
const STORE = "templates";

const openDb = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const run = async (mode, fn) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const request = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(request?.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
};

export const listTemplates = async () => {
  const rows = (await run("readonly", (s) => s.getAll())) || [];
  return rows.sort((a, b) => b.updated - a.updated);
};

export const saveTemplate = async ({ id, name, labelSize, elements, thumb }) => {
  const row = {
    id: id || crypto.randomUUID(),
    name: name.trim() || "Untitled",
    labelSize,
    elements,
    thumb,
    updated: Date.now(),
  };
  await run("readwrite", (s) => s.put(row));
  return row;
};

export const deleteTemplate = (id) => run("readwrite", (s) => s.delete(id));

// ---- Starter templates -----------------------------------------------------
const text = (id, x, y, width, height, t, extra = {}) => ({
  id,
  type: "text",
  x,
  y,
  width,
  height,
  text: t,
  fontSize: 24,
  fontFamily: "Inter, sans-serif",
  fill: "#000000",
  bgFill: "transparent",
  bold: false,
  italic: false,
  underline: false,
  align: "left",
  verticalAlign: "middle",
  noWrap: false,
  clip: false,
  autoFit: false,
  rotation: 0,
  ...extra,
});

export const STARTERS = [
  {
    id: "starter-price",
    name: "Price tag",
    hint: "Use with Batch: name, price, sku",
    labelSize: "48x30",
    elements: [
      text("p1", 16, 8, 352, 40, "{{name}}", { fontSize: 28, bold: true, autoFit: true }),
      text("p2", 16, 50, 200, 64, "{{price}} €", { fontSize: 52, bold: true, fontFamily: "Oswald, sans-serif" }),
      { id: "p3", type: "barcode", x: 16, y: 126, width: 352, height: 96, barcodeType: "CODE128", barcodeValue: "{{sku}}", rotation: 0 },
    ],
  },
  {
    id: "starter-address",
    name: "Address",
    hint: "Use with Batch: name, street, zip, city",
    labelSize: "48x30",
    elements: [
      text("a1", 16, 12, 352, 48, "{{name}}", { fontSize: 32, bold: true }),
      text("a2", 16, 66, 352, 36, "{{street}}", { fontSize: 26 }),
      text("a3", 16, 106, 352, 36, "{{zip}} {{city}}", { fontSize: 26 }),
    ],
  },
  {
    id: "starter-wifi",
    name: "Wi-Fi QR",
    hint: "Use with Batch: ssid, password",
    labelSize: "48x50",
    elements: [
      text("w1", 16, 12, 352, 44, "Wi-Fi: {{ssid}}", { fontSize: 30, bold: true, align: "center" }),
      { id: "w2", type: "qrcode", x: 92, y: 64, width: 200, height: 200, qrValue: "WIFI:T:WPA;S:{{ssid}};P:{{password}};;", qrEcLevel: "M", rotation: 0 },
      text("w3", 16, 276, 352, 36, "Scan to connect", { fontSize: 22, align: "center" }),
    ],
  },
  {
    id: "starter-asset",
    name: "Numbered asset tag",
    hint: "Counter {{n}}, no table needed",
    labelSize: "48x30",
    elements: [
      text("s1", 16, 16, 200, 56, "ASSET", { fontSize: 22, fontFamily: "Roboto Mono, monospace" }),
      text("s2", 16, 60, 200, 100, "{{n:4}}", { fontSize: 72, bold: true, fontFamily: "Oswald, sans-serif" }),
      { id: "s3", type: "qrcode", x: 236, y: 40, width: 130, height: 130, qrValue: "ASSET-{{n:4}}", qrEcLevel: "M", rotation: 0 },
    ],
  },
];
