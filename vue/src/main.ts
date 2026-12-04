import { createApp } from 'vue'
import '@ds-vue/styles'
import './styles/site.css'
import './styles/pages.css'
import './styles/demo.css'
import App from './App.vue'
import router from './router'
import { initTheme } from './utils/theme'
import { initTabsIndicator } from '@ds-vue/utils/tabsIndicator'

initTheme()
initTabsIndicator()

createApp(App).use(router).mount('#app')

