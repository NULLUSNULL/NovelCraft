import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/newsreader'
import '@fontsource-variable/manrope'
import '@fontsource-variable/jetbrains-mono'
import '@xyflow/react/dist/style.css'
import './styles/globals.css'
import './i18n/common'
import './i18n/rail'
import './i18n/titlebar'
import './i18n/sidebar'
import './i18n/settings'
import './i18n/library'
import './i18n/editor'
import './i18n/publish'
import './i18n/codex'
import './i18n/plots'
import './i18n/inspector'
import './i18n/commands'
import './i18n/history'
import App from './App'

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
