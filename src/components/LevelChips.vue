<script setup>
import { LEVELS } from '../lib/content'

defineProps({ modelValue: String })
defineEmits(['update:modelValue'])
</script>

<template>
  <div class="chips">
    <button
      v-for="lv in LEVELS"
      :key="lv"
      class="chip"
      :class="{ active: modelValue === lv }"
      @click="$emit('update:modelValue', lv)"
    >
      {{ lv }}
    </button>
  </div>
</template>
