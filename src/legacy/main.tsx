import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ToastProvider } from '../components/Toast'
import SectionMemory from '../components/SectionMemory'
import LowCodeApp from '../低代码平台/LowCodeApp'
import DataBaseApp from '../数据底座/DataBaseApp'
import { initPressRipple } from '../utils/pressRipple'
import { initTabsIndicator } from '../utils/tabsIndicator'
import { initTheme } from '../utils/theme'
import '../styles/global.css'
import '../styles/pages.css'

/**
 * 旧版后台留档入口：把 `src/低代码平台` 与 `src/数据底座` 两个早期示范应用
 * 打包成一份可脱离规范站运行的单文件，仅供查看历史界面，不再参与产品交付。
 */
initPressRipple()
initTabsIndicator()
initTheme()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <SectionMemory />
        <Routes>
          <Route path="/lowcode/*" element={<LowCodeApp />} />
          <Route path="/data/*" element={<DataBaseApp />} />
          <Route path="*" element={<Navigate to="/lowcode" replace />} />
        </Routes>
      </ToastProvider>
    </HashRouter>
  </React.StrictMode>,
)
