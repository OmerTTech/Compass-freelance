import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import './index.css'
import { App } from './App'
import { initLang } from './i18n/lang'

function render() {
  // HashRouter — statik hostinqdə (və faylı birbaşa açanda) səhifə yeniləməsi 404 verməsin deyə.
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <HashRouter>
        <App />
      </HashRouter>
    </StrictMode>,
  )
}

// Dil: ?lang=en linki və ya yadda saxlanmış seçim. İngilis lüğəti yalnız EN seçiləndə yüklənir
// və interfeysə DOM səviyyəsində tətbiq olunur — AZ istifadəçiləri əlavə yük daşımır.
if (initLang() === 'en') {
  import('./i18n/dom')
    .then((m) => m.startDomTranslation())
    .catch(() => undefined)
    .finally(render)
} else {
  render()
}
