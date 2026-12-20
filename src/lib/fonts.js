// Fonts ship inside the app (no network, same result on every machine).
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-400-italic.css";
import "@fontsource/inter/latin-700-italic.css";
import "@fontsource/roboto/latin-400.css";
import "@fontsource/roboto/latin-700.css";
import "@fontsource/roboto/latin-400-italic.css";
import "@fontsource/roboto/latin-700-italic.css";
import "@fontsource/open-sans/latin-400.css";
import "@fontsource/open-sans/latin-700.css";
import "@fontsource/open-sans/latin-400-italic.css";
import "@fontsource/open-sans/latin-700-italic.css";
import "@fontsource/lato/latin-400.css";
import "@fontsource/lato/latin-700.css";
import "@fontsource/lato/latin-400-italic.css";
import "@fontsource/lato/latin-700-italic.css";
import "@fontsource/montserrat/latin-400.css";
import "@fontsource/montserrat/latin-700.css";
import "@fontsource/montserrat/latin-400-italic.css";
import "@fontsource/montserrat/latin-700-italic.css";
import "@fontsource/oswald/latin-400.css";
import "@fontsource/oswald/latin-700.css";
import "@fontsource/playfair-display/latin-400.css";
import "@fontsource/playfair-display/latin-700.css";
import "@fontsource/playfair-display/latin-400-italic.css";
import "@fontsource/playfair-display/latin-700-italic.css";
import "@fontsource/merriweather/latin-400.css";
import "@fontsource/merriweather/latin-700.css";
import "@fontsource/merriweather/latin-400-italic.css";
import "@fontsource/merriweather/latin-700-italic.css";
import "@fontsource/roboto-mono/latin-400.css";
import "@fontsource/roboto-mono/latin-700.css";
import "@fontsource/roboto-mono/latin-400-italic.css";
import "@fontsource/roboto-mono/latin-700-italic.css";
import "@fontsource/source-code-pro/latin-400.css";
import "@fontsource/source-code-pro/latin-700.css";
import "@fontsource/source-code-pro/latin-400-italic.css";
import "@fontsource/source-code-pro/latin-700-italic.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import { ref } from "vue";

// Family names match what saved designs already store, e.g. "Roboto, sans-serif".
const BUNDLED_FAMILIES = [
  "Inter", "Roboto", "Open Sans", "Lato", "Montserrat", "Oswald",
  "Playfair Display", "Merriweather", "Roboto Mono", "Source Code Pro",
];

// Fonts the user uploaded: [{ name, family }]
export const customFonts = ref([]);
// Bumped whenever new fonts become available, so the editor can redraw text.
export const fontsVersion = ref(0);

export async function loadBundledFonts() {
  const jobs = [];
  for (const family of BUNDLED_FAMILIES) {
    for (const weight of [400, 700]) {
      for (const style of ["normal", "italic"]) {
        jobs.push(document.fonts.load(`${style} ${weight} 20px "${family}"`).catch(() => []));
      }
    }
  }
  await Promise.all(jobs);
  fontsVersion.value++;
}

// ---- Uploaded fonts live in IndexedDB (too big for localStorage) ----------
const DB_NAME = "lxprint-fonts";
const STORE = "fonts";

const openDb = () =>
  new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "name" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const tx = async (mode, fn) => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const result = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(result.result);
    t.onerror = () => reject(t.error);
  });
};

const register = async (name, data) => {
  const face = new FontFace(name, data);
  await face.load();
  document.fonts.add(face);
  const entry = { name, family: `"${name}", sans-serif` };
  const rest = customFonts.value.filter((f) => f.name !== name);
  customFonts.value = [...rest, entry].sort((a, b) => a.name.localeCompare(b.name));
  return entry;
};

export async function restoreCustomFonts() {
  try {
    const rows = await tx("readonly", (s) => s.getAll());
    for (const row of rows) {
      try {
        await register(row.name, row.data);
      } catch (err) {
        console.warn("Could not restore font", row.name, err);
      }
    }
    if (rows.length) fontsVersion.value++;
  } catch (err) {
    console.warn("Custom fonts unavailable", err);
  }
}

export async function addCustomFont(file) {
  const name = file.name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ").trim();
  if (!name) throw new Error("Font file needs a name");
  const data = await file.arrayBuffer();
  const entry = await register(name, data); // throws if the file is not a font
  await tx("readwrite", (s) => s.put({ name, data }));
  fontsVersion.value++;
  return entry;
}

export async function removeCustomFont(name) {
  await tx("readwrite", (s) => s.delete(name));
  customFonts.value = customFonts.value.filter((f) => f.name !== name);
  fontsVersion.value++;
}
