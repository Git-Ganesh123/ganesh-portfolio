import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource-variable/tiktok-sans/opsz.css'
import '@fontsource-variable/geist-mono/index.css'
import App from './App.jsx'
import { countVisit } from './visits.js'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

countVisit()
