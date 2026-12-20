<template>
  <div class="battery">
    <div class="battery-shell" :class="{ charging }">
      <div class="battery-fill" :style="{ width: `${fillWidth}px`, background: fillColor }" />
      <div class="battery-cap" />
    </div>
    <span class="battery-text">
      {{ charging ? "Charging" : levelLabel }}
    </span>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  level: { type: Number, default: undefined },
  charging: { type: Boolean, default: false },
});

const fillWidth = computed(() => (props.level ? (26 * props.level) / 100 : 0));
const fillColor = computed(() => {
  if (props.charging) return "#7cc48a";
  if (!props.level) return "#5b574e";
  if (props.level > 60) return "#7cc48a";
  if (props.level > 20) return "#f2a93b";
  return "#ef6a5b";
});

const levelLabel = computed(() => {
  if (typeof props.level !== "number") return "--%";
  return `${Math.round(props.level)}%`;
});
</script>

<style scoped>
.battery {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  color: var(--text);
}

.battery-shell {
  position: relative;
  width: 32px;
  height: 14px;
  border-radius: 3px;
  border: 1px solid var(--line-strong);
  background: var(--field);
  overflow: hidden;
}

.battery-fill {
  height: 100%;
  transition: width 0.25s ease;
}

.battery-cap {
  position: absolute;
  right: -3px;
  top: 3px;
  width: 3px;
  height: 8px;
  border-radius: 1px;
  background: var(--line-strong);
}

.battery-shell.charging .battery-fill {
  animation: charge-flow 1.2s ease-in-out infinite;
}

.battery-text {
  font-family: var(--mono);
  font-size: 0.8rem;
  color: var(--text-dim);
}

@keyframes charge-flow {
  0% {
    filter: brightness(0.9);
  }
  50% {
    filter: brightness(1.2);
  }
  100% {
    filter: brightness(0.9);
  }
}
</style>
