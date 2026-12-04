import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { ToastProvider } from '../components/Toast'
import { initPressRipple } from '../utils/pressRipple'
import { initTabsIndicator } from '../utils/tabsIndicator'
import { initTheme } from '../utils/theme'
import DataPlatformApp from '../数据底座平台界面/DataPlatformApp'
import { DataProvider } from '../数据底座平台界面/data/store'
import '../styles/global.css'
import '../styles/pages.css'
import '../数据底座平台界面/styles/dataPlatform.css'

initPressRipple()
initTabsIndicator()
initTheme()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <DataProvider>
          <DataPlatformApp />
        </DataProvider>
      </ToastProvider>
    </HashRouter>
  </React.StrictMode>,
)
