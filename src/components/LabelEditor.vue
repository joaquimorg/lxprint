<template>
  <div class="label-editor">
    <div class="label-stage">
      <v-stage
        ref="stageRef"
        :config="{
          width: stageWidth,
          height: stageHeight,
          scaleX: zoom,
          scaleY: zoom,
          x: 0,
          y: 0,
        }"
        @mousedown="onStageMouseDown"
        @touchstart="onStageMouseDown"
        @mousemove="onStageMouseMove"
      >
        <v-layer>
          <v-group :config="{ x: stagePadding, y: stagePadding, name: 'contentGroup' }">
            <v-rect
              :config="{
                x: 0,
                y: 0,
                width,
                height,
                fill: '#ffffff',
                cornerRadius: 2,
                listening: false,
              }"
            />
            <template v-for="item in elements" :key="item.id">
              <v-group
                v-if="item.type === 'text'"
                :config="{
                  id: item.id,
                  x: item.x,
                  y: item.y,
                  rotation: item.rotation || 0,
                  draggable: true,
                  clipX: item.clip ? 0 : undefined,
                  clipY: item.clip ? 0 : undefined,
                  clipWidth: item.clip ? item.width : undefined,
                  clipHeight: item.clip ? item.height : undefined,
                }"
                @dragmove="onDragMove(item, $event)"
                @dragend="onDragEnd(item, $event)"
                @transformend="onTransformEnd(item, $event)"
                @mousedown="selectItem(item, $event)"
                @touchstart="selectItem(item, $event)"
              >
                <v-rect
                  :config="{
                    x: 0,
                    y: 0,
                    width: item.width,
                    height: item.height,
                    fill: 'transparent',
                    listening: false,
                  }"
                />
                <v-rect
                  v-if="item.bgFill && item.bgFill !== 'transparent'"
                  :config="{
                    x: 0,
                    y: 0,
                    width: item.width,
                    height: item.height,
                    fill: item.bgFill,
                    cornerRadius: 4,
                    listening: false,
                  }"
                />
                <v-text :config="textConfig(item)" />
              </v-group>
              <v-rect
                v-else-if="item.type === 'rect'"
                :config="rectConfig(item)"
                @dragmove="onDragMove(item, $event)"
                @dragend="onDragEnd(item, $event)"
                @transformend="onTransformEnd(item, $event)"
                @mousedown="selectItem(item, $event)"
                @touchstart="selectItem(item, $event)"
              />
              <v-ellipse
                v-else-if="item.type === 'ellipse'"
                :config="ellipseConfig(item)"
                @dragmove="onDragMove(item, $event)"
                @dragend="onDragEnd(item, $event)"
                @transformend="onTransformEnd(item, $event)"
                @mousedown="selectItem(item, $event)"
                @touchstart="selectItem(item, $event)"
              />
              <v-line
                v-else-if="item.type === 'line'"
                :config="lineConfig(item)"
                @dragmove="onDragMove(item, $event)"
                @dragend="onDragEnd(item, $event)"
                @transformend="onTransformEnd(item, $event)"
                @mousedown="selectItem(item, $event)"
                @touchstart="selectItem(item, $event)"
              />
              <v-image
                v-else-if="
                  item.type === 'image' ||
                  item.type === 'barcode' ||
                  item.type === 'qrcode'
                "
                :config="imageConfig(item)"
                @dragmove="onDragMove(item, $event)"
                @dragend="onDragEnd(item, $event)"
                @transformend="onTransformEnd(item, $event)"
                @mousedown="selectItem(item, $event)"
                @touchstart="selectItem(item, $event)"
              />
            </template>
            <v-group :config="{ name: 'guideLayer', listening: false }">
              <v-line
                v-for="(g, i) in guides"
                :key="'guide-' + i"
                :config="guideConfig(g)"
              />
            </v-group>
          </v-group>
        </v-layer>
        <v-layer :config="{ listening: false }">
          <v-shape v-if="rulers" :config="{ sceneFunc: drawRulers, listening: false, stroke: '#6f6a5e', strokeWidth: 1 / zoom }" />
          <!-- Soft shadow under the sheet. The label area itself is cut out
               again so it never ends up in the exported bitmap. -->
          <v-rect
            :config="{
              x: stagePadding,
              y: stagePadding,
              width,
              height,
              fill: '#000000',
              shadowColor: '#000000',
              shadowBlur: 28,
              shadowOffsetY: 8,
              shadowOpacity: 0.55,
            }"
          />
          <v-rect
            :config="{
              x: stagePadding,
              y: stagePadding,
              width,
              height,
              fill: '#000000',
              globalCompositeOperation: 'destination-out',
            }"
          />
        </v-layer>
        <v-layer :config="{ listening: false }">
          <v-group :config="{ x: stagePadding, y: stagePadding }">
            <v-rect
              v-if="marquee"
              :config="{
                x: marquee.x,
                y: marquee.y,
                width: marquee.width,
                height: marquee.height,
                fill: 'rgba(242, 169, 59, 0.12)',
                stroke: '#f2a93b',
                strokeWidth: 1 / zoom,
                dash: [4 / zoom, 3 / zoom],
              }"
            />
          </v-group>
        </v-layer>
        <v-layer>
          <v-transformer
            ref="transformerRef"
            :config="transformerConfig"
            @transform="onTransformSnap"
          />
        </v-layer>
      </v-stage>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onBeforeUnmount, ref, watch } from "vue";
import Konva from "konva";
import JsBarcode from "jsbarcode";
import QRCode from "qrcode";
import { fontsVersion, loadBundledFonts, restoreCustomFonts } from "../lib/fonts.js";
import { extractVariables, substitute } from "../lib/batch.js";

const props = defineProps({
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  zoom: { type: Number, default: 1 },
  rulers: { type: Boolean, default: true },
});

const emit = defineEmits([
  "change-bitmap",
  "selection-change",
  "layout-change",
]);

const stageRef = ref(null);
const transformerRef = ref(null);
const elements = ref([]);
const selectedId = ref(null);
// Extra selected ids besides the primary one (shift-click / marquee / Ctrl+A).
const extraIds = ref([]);
const allIds = computed(() => [selectedId.value, ...extraIds.value].filter(Boolean));
const marquee = ref(null);
let marqueeStart = null;
let clipboard = [];
let pasteCount = 0;
const imageCache = new Map();
const stagePadding = 80;

// Active alignment guide lines (page centers/edges + other elements).
const guides = ref([]);
const SNAP_THRESHOLD = 6; // content-space px within which edges snap

const baseStageWidth = computed(() => props.width + stagePadding * 2);
const baseStageHeight = computed(() => props.height + stagePadding * 2);
const stageWidth = computed(() => Math.round(baseStageWidth.value * zoom.value));
const stageHeight = computed(() => Math.round(baseStageHeight.value * zoom.value));
const zoom = computed(() => Math.max(0.5, Math.min(2, props.zoom || 1)));


const history = ref([]);
const historyIndex = ref(-1);

const transformerConfig = {
  rotateEnabled: true,
  // keepRatio is set per-selection in syncTransformer; "inverted" lets Shift
  // temporarily free the aspect ratio while dragging a corner handle.
  shiftBehavior: "inverted",
  enabledAnchors: [
    "top-left",
    "top-right",
    "bottom-left",
    "bottom-right",
    "middle-left",
    "middle-right",
    "top-center",
    "bottom-center",
  ],
  ignoreStroke: true,
  borderStroke: "#f2a93b",
  anchorStroke: "#f2a93b",
  anchorFill: "#141311",
  anchorSize: 9,
  anchorCornerRadius: 2,
  rotateAnchorOffset: 24,
  clipDuringTransform: false,
  boundBoxFunc: (oldBox, newBox) => {
    const isLine =
      oldBox.width <= 1 ||
      oldBox.height <= 1 ||
      newBox.width <= 1 ||
      newBox.height <= 1;
    if (isLine) {
      if (newBox.width < 1 || newBox.height < 0) return oldBox;
      return newBox;
    }
    if (newBox.width < 10 || newBox.height < 0) return oldBox;
    return newBox;
  },
};

const cloneElements = (value) => JSON.parse(JSON.stringify(value));

const commitHistory = () => {
  const snapshot = cloneElements(elements.value);
  history.value = history.value.slice(0, historyIndex.value + 1);
  history.value.push(snapshot);
  historyIndex.value = history.value.length - 1;
};

const restoreHistory = (index) => {
  if (index < 0 || index >= history.value.length) return;
  historyIndex.value = index;
  elements.value = cloneElements(history.value[index]);
  selectedId.value = null;
  extraIds.value = [];
  syncTransformer();
  nextTick(emitBitmap);
};

const addElement = (item) => {
  elements.value = [...elements.value, item];
  selectedId.value = item.id;
  extraIds.value = [];
  commitHistory();
  nextTick(() => {
    syncTransformer();
    emitBitmap();
    emitSelection();
  });
};

const addText = () => {
  addElement({
    id: crypto.randomUUID(),
    type: "text",
    x: Math.max(20, props.width / 2 - 80),
    y: Math.max(20, props.height / 2 - 16),
    width: 160,
    height: 32,
    text: "New Text",
    fontSize: 24,
    fontFamily: "Roboto, sans-serif",
    fill: "#000000",
    bgFill: "transparent",
    bold: false,
    italic: false,
    underline: false,
    align: "center",
    verticalAlign: "middle",
    noWrap: false,
    clip: false,
    autoFit: false,
    rotation: 0,
  });
};

const addRect = () => {
  addElement({
    id: crypto.randomUUID(),
    type: "rect",
    x: Math.max(20, props.width / 2 - 80),
    y: Math.max(20, props.height / 2 - 50),
    width: 160,
    height: 100,
    fill: "#000000",
    stroke: "#000000",
    strokeWidth: 0,
    cornerRadius: 6,
    rotation: 0,
  });
};

const buildBarcodeDataUrl = (value, format) => {
  const canvas = document.createElement("canvas");
  try {
    JsBarcode(canvas, value || "000000000000", {
      format,
      displayValue: false,
      lineColor: "#000000",
      background: "#ffffff",
      margin: 0,
    });
    return canvas.toDataURL("image/png");
  } catch {
    return "";
  }
};

const addBarcode = () => {
  const src = buildBarcodeDataUrl("123456789012", "CODE128");
  addElement({
    id: crypto.randomUUID(),
    type: "barcode",
    x: Math.max(20, props.width / 2 - 120),
    y: Math.max(20, props.height / 2 - 40),
    width: 240,
    height: 80,
    barcodeType: "CODE128",
    barcodeValue: "123456789012",
    src,
    rotation: 0,
  });
};

// Render a QR code to a crisp black/white PNG data URL. Uses the low-level
// matrix API so it stays synchronous, like the barcode path.
const buildQrDataUrl = (value, ecLevel) => {
  try {
    const qr = QRCode.create(value || " ", {
      errorCorrectionLevel: ecLevel || "M",
    });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const quiet = 4; // quiet-zone width in modules (spec minimum)
    const total = size + quiet * 2;
    const cell = Math.max(4, Math.floor(512 / total));
    const px = total * cell;
    const canvas = document.createElement("canvas");
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = "#000000";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (data[r * size + c]) {
          ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
        }
      }
    }
    return canvas.toDataURL("image/png");
  } catch {
    return "";
  }
};

const addQrcode = () => {
  const value = "https://example.com";
  const src = buildQrDataUrl(value, "M");
  addElement({
    id: crypto.randomUUID(),
    type: "qrcode",
    x: Math.max(20, props.width / 2 - 60),
    y: Math.max(20, props.height / 2 - 60),
    width: 120,
    height: 120,
    qrValue: value,
    qrEcLevel: "M",
    src,
    rotation: 0,
  });
};

const addImage = (payload, size) => {
  const isObject = payload && typeof payload === "object";
  const src = isObject ? payload.src : payload;
  if (!src) return;
  const width = size?.width || payload?.width || 200;
  const height = size?.height || payload?.height || 120;
  addElement({
    id: crypto.randomUUID(),
    type: "image",
    x: Math.max(20, props.width / 2 - width / 2),
    y: Math.max(20, props.height / 2 - height / 2),
    width,
    height,
    src,
    originalSrc: isObject ? payload.originalSrc || src : src,
    imageFilter: isObject ? payload.imageFilter || "threshold" : "threshold",
    imageBrightness: isObject && Number.isFinite(payload.imageBrightness) ? payload.imageBrightness : 0,
    imageInvert: isObject ? !!payload.imageInvert : false,
    lockAspect: true,
    aspect: width / height,
    rotation: 0,
  });
};

const addEllipse = () => {
  addElement({
    id: crypto.randomUUID(),
    type: "ellipse",
    x: Math.max(20, props.width / 2 - 80),
    y: Math.max(20, props.height / 2 - 50),
    width: 160,
    height: 100,
    fill: "#000000",
    stroke: "#000000",
    strokeWidth: 0,
    rotation: 0,
  });
};

const addLine = () => {
  addElement({
    id: crypto.randomUUID(),
    type: "line",
    x: Math.max(20, props.width / 2 - 80),
    y: Math.max(20, props.height / 2 - 40),
    width: 160,
    height: 0,
    stroke: "#000000",
    strokeWidth: 3,
    rotation: 0,
  });
};

const normalizeElement = (item) => {
  if (!item || typeof item !== "object") return null;
  if (!item.type) return null;
  const id = item.id || crypto.randomUUID();
  const base = {
    id,
    x: Number.isFinite(item.x) ? item.x : 20,
    y: Number.isFinite(item.y) ? item.y : 20,
    width: Number.isFinite(item.width) ? item.width : 160,
    height: Number.isFinite(item.height) ? item.height : 80,
    rotation: Number.isFinite(item.rotation) ? item.rotation : 0,
  };
  if (item.type === "text") {
    return {
      ...base,
      type: "text",
      text: item.text || "Text",
      fontSize: Number.isFinite(item.fontSize) ? item.fontSize : 24,
      fontFamily: item.fontFamily || "Roboto, sans-serif",
      fill: item.fill || "#000000",
      bgFill: item.bgFill || "transparent",
      bold: !!item.bold,
      italic: !!item.italic,
      underline: !!item.underline,
      align: item.align || "left",
      verticalAlign: item.verticalAlign || "top",
      noWrap: !!item.noWrap,
      clip: !!item.clip,
      autoFit: !!item.autoFit,
    };
  }
  if (item.type === "rect") {
    return {
      ...base,
      type: "rect",
      fill: item.fill || "#000000",
      stroke: item.stroke || "#000000",
      strokeWidth: Number.isFinite(item.strokeWidth) ? item.strokeWidth : 0,
      cornerRadius: Number.isFinite(item.cornerRadius) ? item.cornerRadius : 0,
    };
  }
  if (item.type === "ellipse") {
    return {
      ...base,
      type: "ellipse",
      fill: item.fill || "#000000",
      stroke: item.stroke || "#000000",
      strokeWidth: Number.isFinite(item.strokeWidth) ? item.strokeWidth : 0,
    };
  }
  if (item.type === "line") {
    return {
      ...base,
      type: "line",
      stroke: item.stroke || "#000000",
      strokeWidth: Number.isFinite(item.strokeWidth) ? item.strokeWidth : 2,
    };
  }
  if (item.type === "barcode") {
    const barcodeType = item.barcodeType || "CODE128";
    const barcodeValue = item.barcodeValue || "123456789012";
    return {
      ...base,
      type: "barcode",
      barcodeType,
      barcodeValue,
      src: item.src || buildBarcodeDataUrl(barcodeValue, barcodeType),
    };
  }
  if (item.type === "qrcode") {
    const qrValue = item.qrValue || "https://example.com";
    const qrEcLevel = item.qrEcLevel || "M";
    return {
      ...base,
      type: "qrcode",
      qrValue,
      qrEcLevel,
      src: item.src || buildQrDataUrl(qrValue, qrEcLevel),
    };
  }
  if (item.type === "image") {
    return {
      ...base,
      type: "image",
      src: item.src || "",
      originalSrc: item.originalSrc || item.src || "",
      imageFilter: item.imageFilter || "threshold",
      imageBrightness: Number.isFinite(item.imageBrightness) ? item.imageBrightness : 0,
      imageInvert: !!item.imageInvert,
      lockAspect: item.lockAspect !== false,
      aspect: Number.isFinite(item.aspect)
        ? item.aspect
        : base.height
          ? base.width / base.height
          : 1,
      naturalWidth: item.naturalWidth,
      naturalHeight: item.naturalHeight,
    };
  }
  return null;
};


const deleteSelected = () => {
  if (!selectedId.value) return;
  const gone = new Set(allIds.value);
  elements.value = elements.value.filter((item) => !gone.has(item.id));
  selectedId.value = null;
  extraIds.value = [];
  commitHistory();
  syncTransformer();
  emitSelection();
  nextTick(emitBitmap);
};

// Adds copies of items (new ids, offset) and selects them all.
const addCopies = (items, offset) => {
  const copies = items.map((item) => ({
    ...cloneElements(item),
    id: crypto.randomUUID(),
    x: item.x + offset,
    y: item.y + offset,
  }));
  if (!copies.length) return;
  elements.value = [...elements.value, ...copies];
  selectedId.value = copies[copies.length - 1].id;
  extraIds.value = copies.slice(0, -1).map((c) => c.id);
  commitHistory();
  nextTick(() => {
    copies.forEach((c) => {
      if (["image", "barcode", "qrcode"].includes(c.type)) {
        imageCache.delete(c.id);
        ensureImage(c);
      }
    });
    syncTransformer();
    emitBitmap();
    emitSelection();
  });
};

const selectedItems = () =>
  allIds.value.map((id) => elements.value.find((x) => x.id === id)).filter(Boolean);

const duplicateSelected = () => addCopies(selectedItems(), 12);

const copySelected = () => {
  clipboard = cloneElements(selectedItems());
  pasteCount = 0;
};

const pasteClipboard = () => {
  if (!clipboard.length) return;
  pasteCount += 1;
  addCopies(clipboard, 14 * pasteCount);
};

const selectAll = () => {
  const ids = elements.value.map((x) => x.id);
  selectedId.value = ids[ids.length - 1] || null;
  extraIds.value = ids.slice(0, -1);
  nextTick(() => {
    syncTransformer();
    emitSelection();
  });
};

const clearSelection = () => {
  selectedId.value = null;
  extraIds.value = [];
  clearGuides();
  syncTransformer();
  emitSelection();
};

// ---- Align / distribute (relative to the label, or to the selection) ----------
const nodeRect = (id, content) => {
  const stage = stageRef.value?.getStage();
  const node = stage?.findOne(`#${id}`);
  return node ? node.getClientRect({ relativeTo: content }) : null;
};

const moveItemsBy = (moves) => {
  moves.forEach(({ item, dx, dy }) => {
    if (dx || dy) updateItem(item, { x: item.x + dx, y: item.y + dy }, false);
  });
  commitHistory();
  nextTick(() => {
    syncTransformer();
    emitBitmap();
    emitSelection();
  });
};

const alignSelected = (mode) => {
  const content = getContentGroup();
  const entries = selectedItems()
    .map((item) => ({ item, r: nodeRect(item.id, content) }))
    .filter((e) => e.r);
  if (!entries.length || !content) return;
  let box;
  if (entries.length === 1) {
    box = { x: 0, y: 0, w: props.width, h: props.height };
  } else {
    const x1 = Math.min(...entries.map((e) => e.r.x));
    const y1 = Math.min(...entries.map((e) => e.r.y));
    const x2 = Math.max(...entries.map((e) => e.r.x + e.r.width));
    const y2 = Math.max(...entries.map((e) => e.r.y + e.r.height));
    box = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  moveItemsBy(
    entries.map(({ item, r }) => {
      let dx = 0;
      let dy = 0;
      if (mode === "left") dx = box.x - r.x;
      if (mode === "hcenter") dx = box.x + box.w / 2 - (r.x + r.width / 2);
      if (mode === "right") dx = box.x + box.w - (r.x + r.width);
      if (mode === "top") dy = box.y - r.y;
      if (mode === "vmiddle") dy = box.y + box.h / 2 - (r.y + r.height / 2);
      if (mode === "bottom") dy = box.y + box.h - (r.y + r.height);
      return { item, dx, dy };
    }),
  );
};

const distributeSelected = (axis) => {
  const content = getContentGroup();
  const entries = selectedItems()
    .map((item) => ({ item, r: nodeRect(item.id, content) }))
    .filter((e) => e.r);
  if (entries.length < 3 || !content) return;
  const pos = axis === "h" ? "x" : "y";
  const size = axis === "h" ? "width" : "height";
  entries.sort((a, b) => a.r[pos] - b.r[pos]);
  const first = entries[0].r[pos];
  const last = entries[entries.length - 1].r;
  const span = last[pos] + last[size] - first;
  const used = entries.reduce((sum, e) => sum + e.r[size], 0);
  const gap = (span - used) / (entries.length - 1);
  let cursor = first;
  moveItemsBy(
    entries.map(({ item, r }) => {
      const delta = cursor - r[pos];
      cursor += r[size] + gap;
      return axis === "h" ? { item, dx: delta, dy: 0 } : { item, dx: 0, dy: delta };
    }),
  );
};

const raiseSelected = () => {
  const idx = elements.value.findIndex((x) => x.id === selectedId.value);
  if (idx < 0 || idx === elements.value.length - 1) return;
  const updated = [...elements.value];
  const [item] = updated.splice(idx, 1);
  updated.splice(idx + 1, 0, item);
  elements.value = updated;
  commitHistory();
  emitSelection();
  nextTick(emitBitmap);
};

const lowerSelected = () => {
  const idx = elements.value.findIndex((x) => x.id === selectedId.value);
  if (idx <= 0) return;
  const updated = [...elements.value];
  const [item] = updated.splice(idx, 1);
  updated.splice(idx - 1, 0, item);
  elements.value = updated;
  commitHistory();
  emitSelection();
  nextTick(emitBitmap);
};

const undo = () => restoreHistory(historyIndex.value - 1);
const redo = () => restoreHistory(historyIndex.value + 1);

const emitSelection = () => {
  const item = elements.value.find((x) => x.id === selectedId.value);
  if (!item) {
    emit("selection-change", null);
    return;
  }
  const index = elements.value.findIndex((x) => x.id === item.id);
  emit("selection-change", {
    item: { ...item },
    index: index + 1,
    total: elements.value.length,
    count: allIds.value.length,
  });
};

const selectItem = (item, evt) => {
  evt.cancelBubble = true;
  const multiKey = evt.evt?.shiftKey || evt.evt?.ctrlKey || evt.evt?.metaKey;
  if (multiKey) {
    // Toggle this item in the selection.
    if (allIds.value.includes(item.id)) {
      const rest = allIds.value.filter((id) => id !== item.id);
      selectedId.value = rest[rest.length - 1] || null;
      extraIds.value = rest.slice(0, -1);
    } else {
      if (selectedId.value) extraIds.value = [...extraIds.value, selectedId.value];
      selectedId.value = item.id;
    }
  } else if (!allIds.value.includes(item.id)) {
    selectedId.value = item.id;
    extraIds.value = [];
  } else {
    // Clicking a member of a multi-selection keeps it, so it can be dragged.
    extraIds.value = allIds.value.filter((id) => id !== item.id);
    selectedId.value = item.id;
  }
  nextTick(() => {
    syncTransformer();
    emitSelection();
  });
};

const contentPoint = () => {
  const stage = stageRef.value?.getStage();
  const p = stage?.getPointerPosition();
  if (!p) return null;
  return { x: p.x / zoom.value - stagePadding, y: p.y / zoom.value - stagePadding };
};

const onStageMouseDown = (evt) => {
  const stage = evt.target.getStage();
  if (evt.target === stage) {
    const additive = evt.evt?.shiftKey;
    if (!additive) {
      selectedId.value = null;
      extraIds.value = [];
    }
    clearGuides();
    syncTransformer();
    emitSelection();
    // Start a rubber-band selection.
    marqueeStart = contentPoint();
    window.addEventListener("mouseup", onStageMouseUp, { once: true });
  }
};

const onStageMouseMove = () => {
  if (!marqueeStart) return;
  const p = contentPoint();
  if (!p) return;
  marquee.value = {
    x: Math.min(marqueeStart.x, p.x),
    y: Math.min(marqueeStart.y, p.y),
    width: Math.abs(p.x - marqueeStart.x),
    height: Math.abs(p.y - marqueeStart.y),
  };
};

const onStageMouseUp = () => {
  const box = marquee.value;
  marqueeStart = null;
  marquee.value = null;
  if (!box || box.width < 4 || box.height < 4) return;
  const content = getContentGroup();
  const hit = elements.value
    .filter((el) => {
      const r = nodeRect(el.id, content);
      return (
        r &&
        r.x < box.x + box.width &&
        r.x + r.width > box.x &&
        r.y < box.y + box.height &&
        r.y + r.height > box.y
      );
    })
    .map((el) => el.id);
  if (!hit.length) return;
  const keep = allIds.value.filter((id) => !hit.includes(id));
  const ids = [...keep, ...hit];
  selectedId.value = ids[ids.length - 1];
  extraIds.value = ids.slice(0, -1);
  nextTick(() => {
    syncTransformer();
    emitSelection();
  });
};

const syncTransformer = () => {
  const transformer = transformerRef.value?.getNode();
  const stage = stageRef.value?.getStage();
  if (!transformer || !stage) return;
  const selectedNode = selectedId.value ? stage.findOne(`#${selectedId.value}`) : null;
  const nodes = allIds.value.map((id) => stage.findOne(`#${id}`)).filter(Boolean);
  transformer.nodes(nodes);
  const item = elements.value.find((x) => x.id === selectedId.value);
  if (item && item.type === "image") {
    transformer.keepRatio(item.lockAspect !== false);
  } else if (item && item.type === "line") {
    transformer.keepRatio(false); // a line has no meaningful aspect
  } else {
    // Corner handles keep the aspect ratio (QR stays square, text/shapes keep
    // proportion); the side handles still stretch a single axis. Hold Shift to
    // temporarily free the ratio.
    transformer.keepRatio(true);
  }
  transformer.forceUpdate();
  if (selectedNode && selectedNode.getLayer()) {
    selectedNode.getLayer().batchDraw();
  } else {
    transformer.getLayer()?.batchDraw();
  }
};

const updateItem = (item, updates, commit = true) => {
  elements.value = elements.value.map((x) => {
    if (x.id !== item.id) return x;
    const next = { ...x, ...updates };
    if (updates.src && updates.src !== x.src) {
      imageCache.delete(x.id);
    }
    if (next.type === "image" && x.naturalWidth && x.naturalHeight) {
      next.aspect = next.naturalWidth / next.naturalHeight;
    }
    return next;
  });
  if (selectedId.value === item.id) emitSelection();
  if (commit) {
    commitHistory();
    emitBitmap();
  }
};

let dragOrigin = null;

const onDragEnd = (item, evt) => {
  if (dragOrigin && extraIds.value.length) {
    const stage = stageRef.value?.getStage();
    extraIds.value.forEach((id) => {
      const other = elements.value.find((x) => x.id === id);
      const node = stage?.findOne(`#${id}`);
      if (other && node) updateItem(other, { x: node.x(), y: node.y() }, false);
    });
  }
  dragOrigin = null;
  updateItem(item, { x: evt.target.x(), y: evt.target.y() });
  clearGuides();
};

const onDragMove = (item, evt) => {
  const node = evt.target;
  if (extraIds.value.length && allIds.value.includes(item.id)) {
    // Moving a group: the others follow by the same distance (no snapping).
    const stage = stageRef.value?.getStage();
    if (!dragOrigin) {
      dragOrigin = { start: { x: node.x(), y: node.y() }, others: {} };
      extraIds.value.forEach((id) => {
        const n = stage?.findOne(`#${id}`);
        if (n) dragOrigin.others[id] = { x: n.x(), y: n.y() };
      });
    }
    const dx = node.x() - dragOrigin.start.x;
    const dy = node.y() - dragOrigin.start.y;
    Object.entries(dragOrigin.others).forEach(([id, o]) => {
      const n = stage?.findOne(`#${id}`);
      if (n) {
        n.x(o.x + dx);
        n.y(o.y + dy);
      }
    });
    updateItem(item, { x: node.x(), y: node.y() }, false);
    return;
  }
  applySnap(node, item.id);
  updateItem(item, { x: node.x(), y: node.y() }, false);
};

// --- Alignment guides / snapping ------------------------------------------
const getContentGroup = () => {
  const stage = stageRef.value?.getStage();
  return stage?.findOne(".contentGroup") || null;
};

// Collect candidate snap positions along one axis: page edges/center plus the
// edges/center of every other element's bounding box (in content coordinates).
const collectSnapLines = (axis, excludeId, content) => {
  const stage = stageRef.value?.getStage();
  const pageSize = axis === "x" ? props.width : props.height;
  const lines = [0, pageSize / 2, pageSize];
  if (!stage || !content) return lines;
  for (const el of elements.value) {
    if (el.id === excludeId) continue;
    const node = stage.findOne(`#${el.id}`);
    if (!node) continue;
    const r = node.getClientRect({ relativeTo: content });
    if (axis === "x") lines.push(r.x, r.x + r.width / 2, r.x + r.width);
    else lines.push(r.y, r.y + r.height / 2, r.y + r.height);
  }
  return lines;
};

// Snap the node so its nearest edge/center aligns with a target, and record
// the guide lines to draw. Returns nothing; mutates node position + guides.
const applySnap = (node, excludeId) => {
  const content = getContentGroup();
  if (!content) return;
  const box = node.getClientRect({ relativeTo: content });
  const active = [];

  const findBest = (edges, targets) => {
    let best = null;
    for (const edge of edges) {
      for (const target of targets) {
        const delta = target - edge;
        if (
          Math.abs(delta) <= SNAP_THRESHOLD &&
          (!best || Math.abs(delta) < Math.abs(best.delta))
        ) {
          best = { delta, target };
        }
      }
    }
    return best;
  };

  const vBest = findBest(
    [box.x, box.x + box.width / 2, box.x + box.width],
    collectSnapLines("x", excludeId, content),
  );
  if (vBest) {
    node.x(node.x() + vBest.delta);
    active.push({ axis: "x", pos: vBest.target });
  }

  const hBest = findBest(
    [box.y, box.y + box.height / 2, box.y + box.height],
    collectSnapLines("y", excludeId, content),
  );
  if (hBest) {
    node.y(node.y() + hBest.delta);
    active.push({ axis: "y", pos: hBest.target });
  }

  guides.value = active;
};

const clearGuides = () => {
  if (guides.value.length) guides.value = [];
};

const guideConfig = (g) => {
  const strokeWidth = 1 / zoom.value;
  const base = {
    stroke: "#5ec6d6",
    strokeWidth,
    dash: [4 / zoom.value, 4 / zoom.value],
    listening: false,
  };
  if (g.axis === "x") {
    return {
      ...base,
      points: [g.pos, -stagePadding, g.pos, props.height + stagePadding],
    };
  }
  return {
    ...base,
    points: [-stagePadding, g.pos, props.width + stagePadding, g.pos],
  };
};

// While resizing, show guides when an edge/center lines up (visual aid only;
// the actual size is baked on transform end).
const onTransformSnap = () => {
  const transformer = transformerRef.value?.getNode();
  const node = transformer?.nodes()[0];
  const content = getContentGroup();
  if (!node || !content) return;
  const box = node.getClientRect({ relativeTo: content });
  const active = [];
  const near = (value, targets) =>
    targets.find((t) => Math.abs(t - value) <= SNAP_THRESHOLD);
  const vTargets = collectSnapLines("x", selectedId.value, content);
  const hTargets = collectSnapLines("y", selectedId.value, content);
  for (const edge of [box.x, box.x + box.width / 2, box.x + box.width]) {
    const hit = near(edge, vTargets);
    if (hit !== undefined) active.push({ axis: "x", pos: hit });
  }
  for (const edge of [box.y, box.y + box.height / 2, box.y + box.height]) {
    const hit = near(edge, hTargets);
    if (hit !== undefined) active.push({ axis: "y", pos: hit });
  }
  guides.value = active;
};

const onTransformEnd = (item, evt) => {
  const node = evt.target;
  const scaleX = node.scaleX();
  const scaleY = node.scaleY();
  node.scaleX(1);
  node.scaleY(1);
  const baseWidth = item.width || node.width();
  const baseHeight = item.height || node.height();
  const width = item.type === "line" ? Math.max(1, baseWidth * scaleX) : Math.max(10, baseWidth * scaleX);
  const height = item.type === "line" ? Math.max(0, baseHeight * scaleY) : Math.max(10, baseHeight * scaleY);
  updateItem(item, {
    x: node.x(),
    y: node.y(),
    width,
    height,
    rotation: node.rotation(),
  });
  clearGuides();
  nextTick(syncTransformer);
};

const getTextFontSize = (item) => {
  const baseSize = item.fontSize || 24;
  if (!item.autoFit) return baseSize;
  const minSize = 6;
  const maxSize = baseSize;
  const wrap = item.noWrap ? "none" : "word";
  const fontStyle = `${item.bold ? "bold" : ""} ${item.italic ? "italic" : ""}`
    .trim()
    .replace(/\s+/g, " ");

  const fits = (size) => {
    const node = new Konva.Text({
      text: item.text || "",
      width: item.width,
      height: item.height,
      fontSize: size,
      fontFamily: item.fontFamily || "sans-serif",
      fontStyle: fontStyle || "normal",
      textDecoration: item.underline ? "underline" : "",
      wrap,
    });
    const rect = node.getClientRect();
    return rect.width <= item.width + 0.1 && rect.height <= item.height + 0.1;
  };

  let low = minSize;
  let high = maxSize;
  let best = minSize;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (fits(mid)) {
      best = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return best;
};

const textConfig = (item) => ({
  x: 0,
  y: 0,
  width: item.width,
  height: item.height,
  text: item.text,
  fontSize: getTextFontSize(item),
  fontFamily: item.fontFamily,
  fill: item.fill,
  align: item.align || "left",
  verticalAlign: item.verticalAlign || "top",
  fontStyle: `${item.bold ? "bold" : ""} ${item.italic ? "italic" : ""}`.trim() || "normal",
  textDecoration: item.underline ? "underline" : "",
  wrap: item.noWrap ? "none" : "word",
  rotation: 0,
});



const imageConfig = (item) => {
  const img = imageCache.get(item.id);
  return {
    id: item.id,
    x: item.x,
    y: item.y,
    width: item.width,
    height: item.height,
    image: img || undefined,
    draggable: true,
    rotation: item.rotation || 0,
  };
};

const ensureImage = (item) => {
  if (!item.src) return;
  if (imageCache.has(item.id)) return;
  const img = new Image();
  img.onload = () => {
    imageCache.set(item.id, img);
    const updates = {
      naturalWidth: img.naturalWidth,
      naturalHeight: img.naturalHeight,
      imageRev: (item.imageRev || 0) + 1,
    };
    updateItem(item, updates, false);
    emitBitmap();
  };
  img.src = item.src;
};

const rectConfig = (item) => ({
  id: item.id,
  x: item.x,
  y: item.y,
  width: item.width,
  height: item.height,
  fill: item.fill,
  stroke: item.stroke,
  strokeWidth: item.strokeWidth || 0,
  cornerRadius: item.cornerRadius || 0,
  draggable: true,
  rotation: item.rotation || 0,
});

const ellipseConfig = (item) => ({
  id: item.id,
  x: item.x,
  y: item.y,
  radiusX: item.width / 2,
  radiusY: item.height / 2,
  fill: item.fill,
  stroke: item.stroke,
  strokeWidth: item.strokeWidth || 0,
  draggable: true,
  rotation: item.rotation || 0,
});

const lineConfig = (item) => ({
  id: item.id,
  x: item.x,
  y: item.y,
  points: [0, 0, item.width, item.height],
  stroke: item.stroke,
  strokeWidth: item.strokeWidth || 2,
  lineCap: "round",
  draggable: true,
  rotation: item.rotation || 0,
});

const updateBarcodeSrc = (item) => {
  if (item.type !== "barcode") return;
  const src = buildBarcodeDataUrl(item.barcodeValue, item.barcodeType);
  updateItem(item, { src }, false);
  imageCache.delete(item.id);
  ensureImage({ ...item, src });
};

const updateQrSrc = (item) => {
  if (item.type !== "qrcode") return;
  const src = buildQrDataUrl(item.qrValue, item.qrEcLevel);
  updateItem(item, { src }, false);
  imageCache.delete(item.id);
  ensureImage({ ...item, src });
};

const emitBitmap = () => {
  const stage = stageRef.value?.getStage();
  if (!stage) return;
  const transformer = transformerRef.value?.getNode();
  const wasVisible = transformer?.visible();
  if (transformer) transformer.visible(false);
  // Never bake alignment guides into the printable bitmap.
  const guideLayer = stage.findOne(".guideLayer");
  const guidesWereVisible = guideLayer?.visible();
  if (guideLayer) guideLayer.visible(false);
  const prevScale = stage.scale();
  const prevPos = stage.position();
  stage.scale({ x: 1, y: 1 });
  stage.position({ x: 0, y: 0 });
  const canvas = stage.toCanvas({
    x: stagePadding,
    y: stagePadding,
    width: props.width,
    height: props.height,
    pixelRatio: 1,
  });
  stage.scale(prevScale);
  stage.position(prevPos);
  if (transformer) transformer.visible(wasVisible);
  if (guideLayer) guideLayer.visible(guidesWereVisible);
  const output = document.createElement("canvas");
  output.width = canvas.width;
  output.height = canvas.height;
  const outCtx = output.getContext("2d");
  if (!outCtx) return;
  outCtx.fillStyle = "#ffffff";
  outCtx.fillRect(0, 0, output.width, output.height);
  outCtx.drawImage(canvas, 0, 0);
  const context = output.getContext("2d");
  if (!context) return;
  emit("change-bitmap", context.getImageData(0, 0, output.width, output.height));
};

const onKeyDown = (event) => {
  const target = event.target;
  if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

  const cmd = event.metaKey || event.ctrlKey;
  const key = event.key.toLowerCase();

  if (cmd && key === "c") {
    if (!selectedId.value) return;
    event.preventDefault();
    copySelected();
    return;
  }

  if (cmd && key === "v") {
    event.preventDefault();
    pasteClipboard();
    return;
  }

  if (cmd && key === "a") {
    event.preventDefault();
    selectAll();
    return;
  }

  if (key === "escape") {
    clearSelection();
    return;
  }

  if (cmd && key === "z") {
    event.preventDefault();
    if (event.shiftKey) redo();
    else undo();
    return;
  }

  if (cmd && key === "d") {
    event.preventDefault();
    duplicateSelected();
    return;
  }

  if (key === "delete" || key === "backspace") {
    event.preventDefault();
    deleteSelected();
    return;
  }

  if (["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    event.preventDefault();
    const items = selectedItems();
    if (!items.length) return;
    const step = event.shiftKey ? 10 : 1;
    const delta = {
      arrowup: { x: 0, y: -step },
      arrowdown: { x: 0, y: step },
      arrowleft: { x: -step, y: 0 },
      arrowright: { x: step, y: 0 },
    }[key];
    moveItemsBy(items.map((item) => ({ item, dx: delta.x, dy: delta.y })));
  }
};

// Konva measures text with whatever font is loaded at that moment, so redraw
// the text once the real fonts are in.
const refreshText = async () => {
  await nextTick();
  const stage = stageRef.value?.getStage();
  if (!stage) return;
  stage.find("Text").forEach((node) => {
    const family = node.fontFamily();
    node.fontFamily("__refresh__");
    node.fontFamily(family);
  });
  stage.batchDraw();
  await nextTick();
  emitBitmap();
};

watch(fontsVersion, refreshText);

onMounted(() => {
  Promise.all([loadBundledFonts(), restoreCustomFonts()]).then(refreshText);
  if (!elements.value.length) addText();
  nextTick(() => {
    commitHistory();
    emitBitmap();
    emitSelection();
  });
  window.addEventListener("keydown", onKeyDown);
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", onKeyDown);
});

watch(
  () => [props.width, props.height, zoom.value],
  () => {
    nextTick(() => {
      emitBitmap();
      syncTransformer();
    });
  },
);

watch(elements, () => {
  nextTick(emitBitmap);
  emit("layout-change");
});

watch(
  elements,
  (items) => {
    items.forEach((item) => {
      if (
        item.type === "image" ||
        item.type === "barcode" ||
        item.type === "qrcode"
      )
        ensureImage(item);
    });
  },
  { deep: true },
);

// ---- Rulers in millimetres (8 dots per mm), drawn in the padding around the label
const DOTS_PER_MM = 8;
const drawRulers = (ctx, shape) => {
  const z = zoom.value;
  const maxMmX = Math.floor(props.width / DOTS_PER_MM);
  const maxMmY = Math.floor(props.height / DOTS_PER_MM);
  ctx.beginPath();
  for (let mm = 0; mm <= maxMmX; mm++) {
    const x = stagePadding + mm * DOTS_PER_MM;
    const len = (mm % 10 === 0 ? 9 : mm % 5 === 0 ? 6 : 3) / z;
    ctx.moveTo(x, stagePadding - 8 / z);
    ctx.lineTo(x, stagePadding - 8 / z - len);
  }
  for (let mm = 0; mm <= maxMmY; mm++) {
    const y = stagePadding + mm * DOTS_PER_MM;
    const len = (mm % 10 === 0 ? 9 : mm % 5 === 0 ? 6 : 3) / z;
    ctx.moveTo(stagePadding - 8 / z, y);
    ctx.lineTo(stagePadding - 8 / z - len, y);
  }
  ctx.strokeShape(shape);
  ctx.setAttr("fillStyle", "#8e887b");
  ctx.setAttr("font", `${10 / z}px "IBM Plex Mono", monospace`);
  ctx.setAttr("textAlign", "center");
  for (let mm = 0; mm <= maxMmX; mm += 10) {
    ctx.fillText(String(mm), stagePadding + mm * DOTS_PER_MM, stagePadding - 22 / z);
  }
  ctx.setAttr("textAlign", "right");
  for (let mm = 10; mm <= maxMmY; mm += 10) {
    ctx.fillText(String(mm), stagePadding - 22 / z, stagePadding + mm * DOTS_PER_MM + 3 / z);
  }
  ctx.setAttr("textAlign", "left");
  ctx.fillText("mm", stagePadding + 4 / z, stagePadding - 22 / z - 12 / z);
};

// ---- Offscreen rendering (batch printing) ----------------------------------
// Draws a COPY of the layout on a detached stage using the same config
// builders as the editor, so history, selection and autosave are untouched.
const loadImg = (src) =>
  new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const renderItems = async (items) => {
  const host = document.createElement("div");
  const stage = new Konva.Stage({ container: host, width: props.width, height: props.height });
  const layer = new Konva.Layer();
  stage.add(layer);
  layer.add(new Konva.Rect({ x: 0, y: 0, width: props.width, height: props.height, fill: "#ffffff" }));
  for (const item of items) {
    if (item.type === "text") {
      const group = new Konva.Group({
        x: item.x,
        y: item.y,
        rotation: item.rotation || 0,
        clipX: item.clip ? 0 : undefined,
        clipY: item.clip ? 0 : undefined,
        clipWidth: item.clip ? item.width : undefined,
        clipHeight: item.clip ? item.height : undefined,
      });
      if (item.bgFill && item.bgFill !== "transparent") {
        group.add(new Konva.Rect({ x: 0, y: 0, width: item.width, height: item.height, fill: item.bgFill, cornerRadius: 4 }));
      }
      group.add(new Konva.Text(textConfig(item)));
      layer.add(group);
    } else if (item.type === "rect") {
      layer.add(new Konva.Rect({ ...rectConfig(item), draggable: false }));
    } else if (item.type === "ellipse") {
      layer.add(new Konva.Ellipse({ ...ellipseConfig(item), draggable: false }));
    } else if (item.type === "line") {
      layer.add(new Konva.Line({ ...lineConfig(item), draggable: false }));
    } else if (["image", "barcode", "qrcode"].includes(item.type)) {
      const img = await loadImg(item.src);
      if (img) layer.add(new Konva.Image({ ...imageConfig(item), image: img, draggable: false }));
    }
  }
  layer.draw();
  const canvas = stage.toCanvas({ pixelRatio: 1 });
  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(canvas, 0, 0);
  const data = ctx.getImageData(0, 0, out.width, out.height);
  stage.destroy();
  return data;
};

// Copy of the elements with {{variables}} replaced. Barcode/QR images are
// rebuilt from the substituted value; invalid values are reported, not hidden.
const materialize = (row, info) => {
  const problems = [];
  const items = elements.value.map((raw) => {
    const item = { ...raw };
    if (item.type === "text") item.text = substitute(item.text, row, info);
    if (item.type === "barcode") {
      item.barcodeValue = substitute(item.barcodeValue, row, info);
      item.src = buildBarcodeDataUrl(item.barcodeValue, item.barcodeType);
      if (!item.src) problems.push(`Barcode value "${item.barcodeValue}" is not valid for ${item.barcodeType}`);
    }
    if (item.type === "qrcode") {
      item.qrValue = substitute(item.qrValue, row, info);
      item.src = buildQrDataUrl(item.qrValue, item.qrEcLevel);
      if (!item.src) problems.push(`QR value is too long: "${String(item.qrValue).slice(0, 30)}"`);
    }
    return item;
  });
  return { items, problems };
};

const variablesInUse = () =>
  extractVariables(
    elements.value.flatMap((it) => [it.text, it.barcodeValue, it.qrValue]),
  );

defineExpose({
  alignSelected,
  distributeSelected,
  copySelected,
  pasteClipboard,
  selectAll,
  variablesInUse,
  checkRow: (row, info) => materialize(row, info).problems,
  renderRow: async (row, info) => renderItems(materialize(row, info).items),
  addText,
  addRect,
  addEllipse,
  addLine,
  addBarcode,
  addQrcode,
  addImage,
  deleteSelected,
  duplicateSelected,
  raiseSelected,
  lowerSelected,
  undo,
  redo,
  resetLayout: () => {
    elements.value = [];
    selectedId.value = null;
    commitHistory();
    addText();
    nextTick(() => {
      syncTransformer();
      emitSelection();
      emitBitmap();
    });
  },
  exportLayout: () => cloneElements(elements.value),
  importLayout: (items) => {
    if (!Array.isArray(items)) return;
    const normalized = items.map(normalizeElement).filter(Boolean);
    elements.value = normalized;
    selectedId.value = null;
    commitHistory();
    syncTransformer();
    emitSelection();
    nextTick(() => {
      normalized.forEach((item) => {
        if (
        item.type === "image" ||
        item.type === "barcode" ||
        item.type === "qrcode"
      )
        ensureImage(item);
      });
      emitBitmap();
    });
  },
  updateSelected: async (updates, commit = true) => {
    const item = elements.value.find((x) => x.id === selectedId.value);
    if (!item) return;
    updateItem(item, updates, commit);
    if (
      item.type === "barcode" &&
      (Object.prototype.hasOwnProperty.call(updates, "barcodeValue") ||
        Object.prototype.hasOwnProperty.call(updates, "barcodeType"))
    ) {
      updateBarcodeSrc({ ...item, ...updates });
    }
    if (
      item.type === "qrcode" &&
      (Object.prototype.hasOwnProperty.call(updates, "qrValue") ||
        Object.prototype.hasOwnProperty.call(updates, "qrEcLevel"))
    ) {
      updateQrSrc({ ...item, ...updates });
    }
    await nextTick();
    syncTransformer();
  },
  getSelected: () => elements.value.find((x) => x.id === selectedId.value) || null,
  getElements: () => [...elements.value],
});
</script>
