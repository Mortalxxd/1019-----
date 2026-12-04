import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import SectionMemory from './components/SectionMemory'
import { ToastProvider } from './components/Toast'
import { initPressRipple } from './utils/pressRipple'
import { initTabsIndicator } from './utils/tabsIndicator'
import { initTheme } from './utils/theme'
import './styles/global.css'
import './styles/pages.css'
import './styles/charts.css'
import './styles/admin-preview.css'
import './styles/editor.css'

initPressRipple()
initTabsIndicator()
initTheme()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <SectionMemory />
        <App />
      </ToastProvider>
    </HashRouter>
  </React.StrictMode>,
)
