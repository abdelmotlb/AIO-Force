import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import CursorLoadingIndicator from './components/CursorLoadingIndicator'
import {
  CURSOR_LOADING_WINDOW_QUERY,
  CURSOR_LOADING_WINDOW_VALUE,
} from './constants'

const isCursorLoadingWindow = new URLSearchParams(window.location.search).get(
  CURSOR_LOADING_WINDOW_QUERY,
) === CURSOR_LOADING_WINDOW_VALUE

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isCursorLoadingWindow ? <CursorLoadingIndicator /> : <App />}
  </StrictMode>,
)
