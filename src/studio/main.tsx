import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from '../components/Toast'
import { initPressRipple } from '../utils/pressRipple'
import { initTabsIndicator } from '../utils/tabsIndicator'
import { initTheme } from '../utils/theme'
import StudioApp from '../低代码平台界面/StudioApp'
import '../styles/global.css'
import '../styles/pages.css'

initPressRipple()
initTabsIndicator()
initTheme()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <Routes>
          <Route path="/*" element={<StudioApp />} />
          <Route path="*" element={<Navigate to="/apps" replace />} />
        </Routes>
      </ToastProvider>
    </HashRouter>
  </React.StrictMode>,
)