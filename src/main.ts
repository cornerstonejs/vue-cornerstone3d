import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { initCornerstone } from './cornerstone'

// Once for the whole app, before the first viewport
initCornerstone()

createApp(App).mount('#app')
