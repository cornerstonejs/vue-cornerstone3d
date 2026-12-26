import './assets/main.css'

import { createApp } from 'vue'
import { init as initCore } from '@cornerstonejs/core'
import { init as initTools } from '@cornerstonejs/tools'
import { init as initDicomImageLoader } from '@cornerstonejs/dicom-image-loader'
import App from './App.vue'
import router from './router'

// Initialize once, before a route can register its display sets.
initCore()
initTools()
initDicomImageLoader({ maxWebWorkers: 1 })

const app = createApp(App)

app.use(router)

app.mount('#app')
