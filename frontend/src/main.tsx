import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import TextifyLoadingIndicator from './features/textify/TextifyLoadingIndicator'
import TextifyResultWindow from './features/textify/TextifyResultWindow'
import {
  TEXTIFY_LOADING_WINDOW_VALUE,
  TEXTIFY_RESULT_WINDOW_VALUE,
  TEXTIFY_WINDOW_QUERY,
} from './features/textify/constants'

const isTextifyLoadingWindow = new URLSearchParams(window.location.search).get(
  TEXTIFY_WINDOW_QUERY,
) === TEXTIFY_LOADING_WINDOW_VALUE
const isTextifyResultWindow = new URLSearchParams(window.location.search).get(
  TEXTIFY_WINDOW_QUERY,
) === TEXTIFY_RESULT_WINDOW_VALUE

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isTextifyResultWindow
      ? <TextifyResultWindow />
      : isTextifyLoadingWindow
        ? <TextifyLoadingIndicator />
        : <App />}
  </StrictMode>,
)
