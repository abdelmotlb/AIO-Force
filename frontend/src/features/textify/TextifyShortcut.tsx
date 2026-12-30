import { useEffect, useRef } from 'react'
import { isTauri } from '@tauri-apps/api/core'
import { LogicalSize } from '@tauri-apps/api/dpi'
import { emitTo, listen } from '@tauri-apps/api/event'
import { WebviewWindow } from '@tauri-apps/api/webviewWindow'
import { currentMonitor } from '@tauri-apps/api/window'
import {
	TEXTIFY_OCR_REQUEST_EVENT,
	TEXTIFY_OCR_SHORTCUT_LISTENER_ERROR,
	TEXTIFY_RESULT_FAILURE_TEXT,
	TEXTIFY_RESULT_STATUS,
	TEXTIFY_RESULT_UPDATE_EVENT,
	TEXTIFY_RESULT_WINDOW_ERROR,
	TEXTIFY_RESULT_WINDOW_LABEL,
	TEXTIFY_RESULT_WINDOW_DEFAULT_HEIGHT,
	TEXTIFY_RESULT_WINDOW_MIN_WIDTH,
	TEXTIFY_RESULT_WINDOW_WIDTH_FRACTION,
	TEXTIFY_RESULT_MONITOR_NOT_FOUND_ERROR,
	TEXTIFY_RESULT_WINDOW_NOT_FOUND_ERROR,
	type TextifyResultUpdate,
} from './constants'
import {
	postProcessRecognizedText,
	recognizeTextifyClipboardImage,
} from './clipboardTextRecognition'

let hasTextifyResultWindowDefaultWidth = false

async function ensureTextifyResultWindowDefaultWidth(
	resultWindow: WebviewWindow,
): Promise<void> {
	if (hasTextifyResultWindowDefaultWidth) return

	const monitor = await currentMonitor()
	if (!monitor) throw new Error(TEXTIFY_RESULT_MONITOR_NOT_FOUND_ERROR)

	const workArea = monitor.workArea.size.toLogical(monitor.scaleFactor)
	const width = Math.max(
		TEXTIFY_RESULT_WINDOW_MIN_WIDTH,
		Math.round(workArea.width * TEXTIFY_RESULT_WINDOW_WIDTH_FRACTION),
	)
	await resultWindow.setSize(new LogicalSize(width, TEXTIFY_RESULT_WINDOW_DEFAULT_HEIGHT))
	await resultWindow.center()
	hasTextifyResultWindowDefaultWidth = true
}

async function updateTextifyResultWindow(update: TextifyResultUpdate): Promise<void> {
	const resultWindow = await WebviewWindow.getByLabel(TEXTIFY_RESULT_WINDOW_LABEL)
	if (!resultWindow) throw new Error(TEXTIFY_RESULT_WINDOW_NOT_FOUND_ERROR)
	await ensureTextifyResultWindowDefaultWidth(resultWindow)
	await resultWindow.show()
	await emitTo(TEXTIFY_RESULT_WINDOW_LABEL, TEXTIFY_RESULT_UPDATE_EVENT, update)
}

function getTextifyFailureMessage(cause: unknown): string {
	if (cause instanceof Error && cause.message) return cause.message
	if (typeof cause === 'string' && cause.trim()) return cause
	return TEXTIFY_RESULT_FAILURE_TEXT
}

function TextifyShortcut() {
	const processing = useRef(false)

	useEffect(() => {
		if (!isTauri()) return undefined

		let active = true
		let unlisten: (() => void) | undefined
		void listen(TEXTIFY_OCR_REQUEST_EVENT, () => {
			if (processing.current) return
			processing.current = true
			void (async () => {
				let resultWindowOpened = false
				try {
					await updateTextifyResultWindow({ status: TEXTIFY_RESULT_STATUS.loading })
					resultWindowOpened = true
					const recognizedText = await recognizeTextifyClipboardImage()
					await updateTextifyResultWindow({
						status: TEXTIFY_RESULT_STATUS.success,
						text: postProcessRecognizedText(recognizedText),
					})
				} catch (cause) {
					if (resultWindowOpened) {
						try {
							await updateTextifyResultWindow({
								status: TEXTIFY_RESULT_STATUS.error,
								message: getTextifyFailureMessage(cause),
							})
						} catch (windowError) {
							console.error(TEXTIFY_RESULT_WINDOW_ERROR, windowError)
						}
					} else {
						console.error(TEXTIFY_RESULT_WINDOW_ERROR, cause)
					}
				} finally {
					processing.current = false
				}
			})()
		})
			.then(stopListening => {
				if (active) unlisten = stopListening
				else stopListening()
			})
			.catch(cause => {
				console.error(TEXTIFY_OCR_SHORTCUT_LISTENER_ERROR, cause)
			})

		return () => {
			active = false
			unlisten?.()
		}
	}, [])

	return null
}

export default TextifyShortcut
