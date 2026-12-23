import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import CursorLoadingIndicator from './components/CursorLoadingIndicator'
import OcrResultWindow from './components/OcrResultWindow'
import {
  CURSOR_LOADING_WINDOW_QUERY,
  CURSOR_LOADING_WINDOW_VALUE,
  OCR_RESULT_WINDOW_QUERY,
  OCR_RESULT_WINDOW_VALUE,
} from './constants'

const isCursorLoadingWindow = new URLSearchParams(window.location.search).get(
  CURSOR_LOADING_WINDOW_QUERY,
) === CURSOR_LOADING_WINDOW_VALUE
const isOcrResultWindow = new URLSearchParams(window.location.search).get(
  OCR_RESULT_WINDOW_QUERY,
) === OCR_RESULT_WINDOW_VALUE

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isOcrResultWindow
      ? <OcrResultWindow />
      : isCursorLoadingWindow
        ? <CursorLoadingIndicator />
        : <App />}
  </StrictMode>,
)
