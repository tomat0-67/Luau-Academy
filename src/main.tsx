import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './app/App'
import { initializeStorage } from './storage/local'
import './styles/index.css'

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('Root element #root was not found.')
const root = createRoot(rootElement)
root.render(<p role="status">Chargement du stockage local…</p>)

void initializeStorage().then(() => {
  root.render(<StrictMode><App /></StrictMode>)
}).catch((error: unknown) => {
  root.render(<main className="content-page"><h1>Stockage local indisponible</h1>
    <p role="alert">{error instanceof Error ? error.message : String(error)}</p>
    <button type="button" onClick={() => window.location.reload()}>Réessayer</button>
  </main>)
})
