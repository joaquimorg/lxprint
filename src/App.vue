<template>
  <header class="app-header">
    <div class="brand">
      <svg class="brand-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 3h14v15.5l-2.33 2.5L14.33 18.5 12 21l-2.33-2.5L7.33 21 5 18.5V3z"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linejoin="round"
        />
        <path d="M8.5 8h7M8.5 12h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      </svg>
      <span class="brand-name">lxprint</span>
    </div>
    <span class="brand-sub">Thermal label editor</span>
  </header>
  <PrinterPanel />
  <LabelMaker />
  <Teleport to="body">
    <div
      v-if="showPrinting"
      class="modal-backdrop"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="printing-title"
      @keydown="onOverlayKey"
      @contextmenu.prevent
    >
      <div ref="printingCard" class="modal-card printing-card" tabindex="-1">
        <div id="printing-title" class="modal-title">
          Printing…
          <span v-if="job.total > 1" class="print-count">
            Label {{ job.current }} of {{ job.total }}
          </span>
        </div>
        <div class="modal-body">
          Do not touch the printer or this page until it finishes.
        </div>
        <div class="print-name">{{ printerName }}</div>
        <div
          class="print-progress"
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-valuenow="progressPct ?? undefined"
        >
          <div
            class="print-progress-bar"
            :class="{ indeterminate: progressPct === null }"
            :style="progressPct === null ? null : { width: progressPct + '%' }"
          ></div>
        </div>
        <div class="print-meta">
          <span v-if="progressPct !== null">{{ progressPct }}%</span>
          <span v-if="printerStatus.battery !== undefined">Battery {{ printerStatus.battery }}%</span>
          <span v-if="printerStatus.noPaper" class="print-warn">No paper</span>
          <span v-if="printerStatus.overheat" class="print-warn">Overheat</span>
          <span v-if="printerStatus.lowBatt" class="print-warn">Low battery</span>
        </div>
        <div v-for="(e, i) in errors" :key="i" class="print-warn">{{ e }}</div>
        <div class="modal-actions print-actions">
          <button class="btn-icon" @click="cancelJob">Cancel</button>
        </div>
      </div>
    </div>
    <div v-if="showConnecting" class="modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-card">
        <div class="modal-title">Connecting</div>
        <div class="modal-body">Connecting to Bluetooth printer. Please wait.</div>
      </div>
    </div>
  </Teleport>
  <div id="footer">
    <div class="footer-row">
      <p>&copy; 2026 joaquim.org</p>
      <div class="footer-links">
        <a href="https://github.com/paradon/lxprint" target="_blank" rel="noreferrer">Based on this project</a>        
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, inject, nextTick, onBeforeUnmount, ref, watch } from "vue";
import PrinterPanel from "./components/PrinterPanel.vue";
import LabelMaker from "./components/LabelMaker.vue";
import { PrinterContextKey } from "./printerContext.js";

const context = inject(PrinterContextKey);
if (!context) throw new Error("Printer context is missing");

const { printerStatus, printer, errors, job, cancelJob } = context;

// Block keys while printing, except on the Cancel button itself.
const onOverlayKey = (e) => {
  e.stopPropagation();
  if (e.target?.tagName !== "BUTTON") e.preventDefault();
};

const showConnecting = computed(() => context.isConnecting.value);
const showPrinting = computed(() => printerStatus.state === "printing" || job.active);
const printerName = computed(() => printer.value?.name || "Printer");
const progressPct = computed(() => {
  const { sent, total } = printerStatus;
  if (!total) return null;
  return Math.min(100, Math.round((sent / total) * 100));
});

const printingCard = ref(null);
const warnUnload = (e) => {
  e.preventDefault();
  e.returnValue = "";
};

// While printing: lock the page (inert), move focus into the dialog so the
// editor's global key shortcuts can't fire, and warn before closing the tab.
watch(showPrinting, async (on) => {
  const root = document.getElementById("app");
  if (root) root.inert = on;
  if (on) {
    window.addEventListener("beforeunload", warnUnload);
    await nextTick();
    printingCard.value?.focus();
  } else {
    window.removeEventListener("beforeunload", warnUnload);
  }
});

onBeforeUnmount(() => window.removeEventListener("beforeunload", warnUnload));
</script>
