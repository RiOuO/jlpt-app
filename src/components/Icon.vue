<script setup>
// 線條圖示集,取代 emoji。統一 24x24 viewBox、currentColor 描邊。
const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 22 },
})

const PATHS = {
  home: 'M3 11.5 12 4l9 7.5 M5.5 10v9a1 1 0 0 0 1 1H9.5a1 1 0 0 0 1-1v-4a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v4a1 1 0 0 0 1 1H17.5a1 1 0 0 0 1-1v-9',
  book: 'M5 4.5h9.5a2 2 0 0 1 2 2V20l-3.25-2-3.25 2-3.25-2L4 20V6.5a2 2 0 0 1 1-2Z M6.5 4.5V19',
  library: 'M4.5 4h4.5v16H4.5z M11 4h4.5v16H11z M17 5.2 21 6.6 17.2 19 13.2 17.6z',
  edit: 'M4 20h4.2L19 9.2a2 2 0 0 0 0-2.8L18.6 6a2 2 0 0 0-2.8 0L5 16.8V20 M14.5 7.5l2 2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4.5 20a7.5 7.5 0 0 1 15 0',
  sun: 'M12 4V2.5 M12 21.5V20 M4 12H2.5 M21.5 12H20 M6.3 6.3 5.3 5.3 M18.7 18.7l-1-1 M6.3 17.7l-1 1 M18.7 5.3l-1 1 M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Z',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z',
  monitor: 'M3.5 5.5h17a1 1 0 0 1 1 1V15a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z M8.5 20h7 M12 16v4',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  'eye-off': 'M3 3l18 18 M10.6 5.6A10.7 10.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a13.4 13.4 0 0 1-3.1 3.9 M6.5 7.4C4 9 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.1 0 2.1-.2 3-.5 M9.9 9.9a3 3 0 0 0 4.2 4.2',
  'check-circle': 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z M8.5 12.3l2.2 2.2 4.8-5',
  'x-circle': 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z M9.5 9.5l5 5 M14.5 9.5l-5 5',
  'alert-circle': 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0Z M12 8v5 M12 16.2v.1',
  x: 'M5 5l14 14 M19 5 5 19',
  'chevron-left': 'M15 5 8 12l7 7',
  'chevron-right': 'M9 5l7 7-7 7',
  clock: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z M12 7.5V12l3 2',
  repeat: 'M4 7.5h11.5a3.5 3.5 0 0 1 3.5 3.5v1 M8 3.5 4 7.5 8 11.5 M20 16.5H8.5A3.5 3.5 0 0 1 5 13v-1 M16 20.5l4-4-4-4',
  trophy: 'M8 4.5h8v4a4 4 0 0 1-8 0v-4Z M8 5.5H5a2 2 0 0 0 0 4h1.2 M16 5.5h3a2 2 0 0 1 0 4h-1.2 M12 12.5V16 M9 19.5h6 M9.5 16.3h5l.5 3.2h-6z',
  flag: 'M5.5 3.5v17 M5.5 4.5h11l-2.2 3.5 2.2 3.5h-11z',
  refresh: 'M20 11a8 8 0 0 0-14.8-3.6 M4 13a8 8 0 0 0 14.8 3.6 M5.2 3v4.4h4.4 M18.8 21v-4.4h-4.4',
  mail: 'M4 5.5h16a1 1 0 0 1 1 1V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z M3.5 6.5 12 13l8.5-6.5',
  lock: 'M6.5 10.5h11a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-7.5a1 1 0 0 1 1-1Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M20.5 20.5 16 16',
  logout: 'M9 20H5.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1H9 M14 16l4.5-4-4.5-4 M18.3 12H9',
  'bar-chart': 'M5 20V10.5 M12 20V4.5 M19 20v-7',
  award: 'M12 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11Z M8.6 13.5 7 20.5l5-2 5 2-1.6-7',
  newspaper: 'M4.5 5.5h11a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V6.5a1 1 0 0 1 1-1Z M16.5 9h2a1 1 0 0 1 1 1v8a2 2 0 0 1-2 2 M6.5 8.5h7 M6.5 11.5h7 M6.5 14.5h4',
  type: 'M5 7V5.5h14V7 M12 5.5v13 M9.5 18.5h5',
}

const svgAttrs = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 1.8,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
}
</script>

<template>
  <svg
    class="icon-svg"
    v-bind="svgAttrs"
    :width="size"
    :height="size"
    aria-hidden="true"
  >
    <path v-for="(d, i) in PATHS[name]?.split(/(?= M)/) ?? []" :key="i" :d="d" />
  </svg>
</template>

<style scoped>
.icon-svg {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}
</style>
