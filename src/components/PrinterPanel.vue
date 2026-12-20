<template>
  <div class="printer-panel">
    <div class="printer-top">
      <div class="printer-status">
        <span class="printer-state" :class="'is-' + printerStatus.state" aria-hidden="true">
          <component
            :is="stateIcon"
            :key="printerStatus.state"
            class="lm"
            :size="20"
            :animate="stateLoops"
            animateOnView
          />
        </span>
        <span class="printer-name">{{ currentPrinterName }}</span>
        <div class="printer-readout" v-if="driverName === 'lx'">
        <BatteryIndicator :level="printerStatus.battery" :charging="printerStatus.charging" />
        <span
          v-if="printerStatus.density !== undefined"
          class="printer-density"
          title="Print density reported by the printer. It cannot be changed from here."
        >Density {{ printerStatus.density }}</span>
        <span v-if="printerStatus.noPaper" class="printer-flag">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M6 3h2v18H6V3zm3 1h9l-2 4 2 4H9V4z"
              fill="currentColor"
            />
          </svg>
          No Paper
        </span>
        <span v-if="printerStatus.lowBatt" class="printer-flag">
          <IconBatteryWarning class="lm" :size="16" animateOnView />
          Low Battery
        </span>
        <span v-if="printerStatus.overheat" class="printer-flag">
          <IconFlame class="lm" :size="16" animateOnView />
          Overheat
        </span>
      </div>
      <div class="printer-readout" v-else-if="driverName === 'yhk'">
        <BatteryIndicator :level="printerStatus.battery" />
        <span>{{ printerStatus.voltage }}mV</span>
      </div>
      </div>
      <div class="printer-actions">
        <div v-if="isConnected">
          <button @click="disconnect" class="btn-icon">
            <span class="icon" aria-hidden="true"><IconUnplug class="lm" :size="18" animateOnHover triggerTarget="closest:button" /></span>
            Disconnect
          </button>
        </div>
        <div v-else class="printer-connect">
          <select v-model="driver">
            <option v-for="x in driverOptions" :key="x" :value="x">{{ x }}</option>
          </select>
          <button @click="connectPrinter" class="btn-icon btn-primary">
            <span class="icon" aria-hidden="true"><IconBluetooth class="lm" :size="18" animateOnHover triggerTarget="closest:button" /></span>
            Connect
          </button>
        </div>
      </div>
      <div class="printer-threshold">
        <label class="prop-label">Threshold</label>
        <input type="range" min="80" max="240" v-model.number="thresholdValue" />
        <span class="threshold-value">{{ thresholdValue }}</span>
      </div>
      <div class="printer-controls">
        <label class="prop-label" for="copies">Copies</label>
        <input id="copies" type="number" min="1" max="99" v-model.number="copies" class="copies-input" />
        <button
          @click="feed"
          :disabled="!printer || !['connected', 'standby'].includes(printerStatus.state)"
          class="btn-icon"
          title="Advance the paper 10 mm"
        >
          Feed
        </button>
        <button @click="batchOpen = true" class="btn-icon" title="Print many labels from a list, using variables">
          Batch…
        </button>
        <button @click="openPreview" :disabled="!bitmap" class="btn-icon" title="Show exactly what will print, in black and white">
          Preview
        </button>
        <button
          @click="print"
          :disabled="!canPrint"
          :title="printHint"
          class="btn-icon btn-primary btn-print"
        >
          <span class="icon" aria-hidden="true">
            <svg class="lm icon-printer" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M7 9V3.5h10V9" />
              <path d="M7 17.5H5.5A1.5 1.5 0 0 1 4 16v-5.5A1.5 1.5 0 0 1 5.5 9h13a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 1-1.5 1.5H17" />
              <g class="paper">
                <path d="M7 14h10v6.5H7z" fill="var(--paper-fill, transparent)" />
              </g>
              <path d="M16.5 12h.01" />
            </svg>
          </span>
          Print
        </button>
      </div>
    </div>
    <div class="printer-bottom">
      
      <div class="printer-errors">
        <div v-for="(x, i) in errors" :key="i" class="printer-flag">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2l10 18H2L12 2zm0 5l-1 7h2l-1-7zm-1 10v2h2v-2h-2z"
              fill="currentColor"
            />
          </svg>
          {{ x }}
        </div>
      </div>
    </div>
    <div v-if="showPreview" class="modal-backdrop" role="dialog" aria-modal="true" @click.self="showPreview = false">
      <div class="modal-card preview-card">
        <div class="modal-title">Print preview</div>
        <div class="modal-body preview-sub">
          Exactly what the printer receives, in black and white. {{ previewInfo }}
        </div>
        <div ref="previewHost" class="preview-host"></div>
        <div class="modal-actions">
          <button class="btn-icon" @click="showPreview = false">Close</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, inject, nextTick, ref } from "vue";
import { normalizeForPrinter, renderPreviewCanvas } from "../lib/render.js";
import { nowInfo } from "../lib/batch.js";
import { drivers } from "../lib/drivers.js";
import { PrinterContextKey } from "../printerContext.js";
import BatteryIndicator from "./BatteryIndicator.vue";
import {
  Bluetooth as IconBluetooth,
  Unplug as IconUnplug,
  BluetoothOff as IconBluetoothOff,
  CircleCheck as IconCircleCheck,
  LoaderCircle as IconLoader,
  Pause as IconPause,
  BatteryWarning as IconBatteryWarning,
  Flame as IconFlame,
} from "@respeak/lucide-motion-vue";

const context = inject(PrinterContextKey);
if (!context) throw new Error("Printer context is missing");

const {
  printer,
  printerStatus,
  errors,
  connect,
  printThreshold,
  setPrintThreshold,
  bitmap,
  copies,
  runJob,
  batchOpen,
  renderer,
} = context;

const driverOptions = drivers();
const driver = ref(driverOptions[0]);

const isConnected = computed(() =>
  ["connected", "connecting", "printing", "standby"].includes(
    printerStatus.state,
  ),
);

const stateIcons = {
  connected: IconCircleCheck,
  connecting: IconLoader,
  printing: IconLoader,
  standby: IconPause,
  disconnected: IconBluetoothOff,
};
const stateIcon = computed(() => stateIcons[printerStatus.state] || IconBluetoothOff);
// The loader spins for as long as we are connecting or printing.
const stateLoops = computed(() =>
  ["connecting", "printing"].includes(printerStatus.state),
);

const currentPrinterName = computed(() => {
  printerStatus.state;
  return printer.value?.name || "No Printer";
});
const driverName = computed(() => printer.value?.driverName);

const connectPrinter = () => connect(driver.value);
const disconnect = async () => await printer.value?.disconnect();

const thresholdValue = computed({
  get: () => printThreshold.value,
  set: (value) => setPrintThreshold(value),
});

const canPrint = computed(
  () =>
    !!printer.value &&
    ["connected", "standby"].includes(printerStatus.state) &&
    !!bitmap.value,
);

const printHint = computed(() => {
  if (!printer.value) return "Connect a printer first";
  if (!["connected", "standby"].includes(printerStatus.state)) return "Printer is busy";
  if (!bitmap.value) return "Nothing to print yet";
  return "Print this label";
});

const print = () => {
  if (!canPrint.value) return;
  errors.splice(0, errors.length);
  const n = Math.max(1, Math.min(99, Math.round(copies.value) || 1));
  const driver = printer.value?.driverName;
  const uses = renderer.value?.variablesInUse();
  if (uses?.names.length) {
    // Printing literal "{{name}}" by accident would waste paper.
    errors.push("This label uses variables. Use Batch… to fill them in.");
    return;
  }
  if (uses?.usesBuiltin) {
    // {{n}}, {{date}} and {{time}} need no table: render each copy fresh.
    runJob(n, async (i) =>
      normalizeForPrinter(await renderer.value.renderRow({}, nowInfo(i + 1)), driver),
    );
    return;
  }
  runJob(n, () => normalizeForPrinter(bitmap.value, driver));
};

// Advance the paper by printing a blank strip (uses only the normal print path).
const FEED_MM = 10;
const feed = () => {
  if (!["connected", "standby"].includes(printerStatus.state) || !printer.value) return;
  const width = printer.value.driverName === "lx" ? 384 : bitmap.value?.width || 384;
  const blank = new ImageData(width, FEED_MM * 8);
  blank.data.fill(255);
  runJob(1, () => blank);
};

const showPreview = ref(false);
const previewHost = ref(null);
const previewInfo = ref("");
const openPreview = async () => {
  if (!bitmap.value) return;
  showPreview.value = true;
  await nextTick();
  const canvas = renderPreviewCanvas(bitmap.value, printer.value?.driverName || "lx");
  canvas.className = "preview-canvas";
  previewHost.value?.replaceChildren(canvas);
  previewInfo.value = `${canvas.width} × ${canvas.height} dots · ${(canvas.width / 8).toFixed(0)} × ${(canvas.height / 8).toFixed(0)} mm`;
};

</script>
