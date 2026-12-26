<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Viewport from './components/Viewport.vue'
import { loadSeries } from './cornerstone'

const displaySetId = ref('')
const error = ref('')

onMounted(async () => {
  try {
    displaySetId.value = await loadSeries({
      wadoRsRoot: 'https://d14fa38qiwhyfd.cloudfront.net/dicomweb',
      studyInstanceUID: '2.16.840.1.114362.1.11972228.22789312658.616067305.306.2',
      seriesInstanceUID: '2.16.840.1.114362.1.11972228.22789312658.616067305.306.3',
    })
  } catch (reason) {
    error.value = `The series could not be loaded. ${reason}`
  }
})
</script>

<template>
  <h1>Vue + Cornerstone3D</h1>

  <p v-if="error" role="alert">{{ error }}</p>
  <Viewport v-else-if="displaySetId" :display-set-id="displaySetId" />
  <p v-else>Loading the series…</p>

  <ul>
    <li>Wheel: scroll through the slices</li>
    <li>Left drag: window level</li>
    <li>Shift + left drag: measure a length</li>
    <li>Middle drag: pan</li>
    <li>Right drag: zoom</li>
  </ul>
</template>
