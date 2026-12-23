import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { invoke, isTauri } from '@tauri-apps/api/core'
import { emitTo, listen } from '@tauri-apps/api/event'
import { WebviewWindow } from '@tauri-apps/api/webviewWindow'
import {
	CAPTURE_CANCEL_BUTTON_CLASS,
	CAPTURE_EMPTY_SELECTION,
	CAPTURE_FRAME_COMMAND,
	CAPTURE_IMAGE_DRAG_DISABLED,
	CAPTURE_IMAGE_START_PIXEL,
	CAPTURE_MIN_BOUND,
	CAPTURE_MIN_REGION_SIZE,
	CAPTURE_MOUSE_LEFT_BUTTON,
	CAPTURE_OVERLAY_ROLE,
	CAPTURE_RESIZE_PAUSE_EVENT,
	CAPTURE_RESIZE_RESUME_EVENT,
	CAPTURE_RGBA_CHANNELS,
	CAPTURE_SELECTION_BOX_CLASS,
	CAPTURE_SELECTION_IMAGE_CLASS,
	CAPTURE_SELECTION_SHADE_BOTTOM_CLASS,
	CAPTURE_SELECTION_SHADE_CLASS,
	CAPTURE_SELECTION_SHADE_FULL_CLASS,
	CAPTURE_SELECTION_SHADE_LEFT_CLASS,
	CAPTURE_SELECTION_SHADE_RIGHT_CLASS,
	CAPTURE_SELECTION_SHADE_TOP_CLASS,
	CAPTURE_SELECTION_TOOLBAR_CLASS,
	CAPTURE_SELECTION_OVERLAY_CLASS,
	CAPTURE_SCREEN_EVENT,
	CANVAS_CONTEXT_2D,
	ESCAPE_KEY,
	EMPTY_STRING,
	HTTP_POST_METHOD,
	KEY_DOWN_EVENT,
	OCR_API_URL,
	OCR_FAILURE_TEXT,
	OCR_FILE_FIELD,
	OCR_FILE_NAME,
	OCR_MAX_FILE_SIZE_BYTES,
	OCR_RESULT_ARABIC_TASHKEEL_PATTERN,
	OCR_RESULT_FAILURE_TEXT,
	OCR_RESULT_LITERAL_NEWLINE,
	OCR_RESULT_STATUS,
	OCR_RESULT_TEXT_SPACE,
	OCR_RESULT_UPDATE_EVENT,
	OCR_RESULT_WINDOW_ERROR,
	OCR_RESULT_WINDOW_LABEL,
	OCR_RESULT_WINDOW_NOT_FOUND_ERROR,
	PNG_IMAGE_FORMAT,
	RESTORE_CAPTURE_COMMAND,
	SCREEN_CAPTURE_CANCEL_TEXT,
	SCREEN_CAPTURE_CANCEL_ERROR,
	SCREEN_CAPTURE_CAPTURE_ERROR,
	SCREEN_CAPTURE_CROP_CONTEXT_ERROR,
	SCREEN_CAPTURE_DECODE_ERROR,
	SCREEN_CAPTURE_FAILURE_CLIPBOARD_ERROR,
	SCREEN_CAPTURE_FRAME_CONTEXT_ERROR,
	SCREEN_CAPTURE_FRAME_ERROR,
	SCREEN_CAPTURE_IMAGE_ERROR,
	SCREEN_CAPTURE_LISTENER_ERROR,
	SCREEN_CAPTURE_LOAD_TEXT,
	SCREEN_CAPTURE_OCR_ERROR,
	SCREEN_CAPTURE_RESPONSE_ERROR,
	SCREEN_CAPTURE_RESTORE_ERROR,
	SCREEN_CAPTURE_SIZE_ERROR,
	SCREEN_CAPTURE_SELECTION_HINT,
	CAPTURE_SOURCE_IMAGE_ALT,
	OCR_SUCCESS_FIELD,
	OCR_TEXT_FIELD,
	type OcrResultUpdate,
} from '../constants'

type CaptureFrame = {
	width: number
	height: number
	rgbaBase64: string
}

type Point = {
	x: number
	y: number
}

type Region = {
	left: number
	top: number
	width: number
	height: number
}

function pointFromEvent(event: PointerEvent<HTMLDivElement>, bounds: DOMRect): Point {
	return {
		x: Math.max(CAPTURE_MIN_BOUND, Math.min(bounds.width, event.clientX - bounds.left)),
		y: Math.max(CAPTURE_MIN_BOUND, Math.min(bounds.height, event.clientY - bounds.top)),
	}
}

function regionFromPoints(start: Point, end: Point): Region {
	return {
		left: Math.min(start.x, end.x),
		top: Math.min(start.y, end.y),
		width: Math.abs(end.x - start.x),
		height: Math.abs(end.y - start.y),
	}
}

function signalCaptureStart(): void {
	window.dispatchEvent(new Event(CAPTURE_RESIZE_PAUSE_EVENT))
}

function signalCaptureEnd(): void {
	window.dispatchEvent(new Event(CAPTURE_RESIZE_RESUME_EVENT))
}

async function cropImage(
	source: string,
	region: Region,
	viewportWidth: number,
	viewportHeight: number,
): Promise<Blob> {
	const image = new Image()
	image.src = source
	try {
		await image.decode()
	} catch {
		throw new Error(SCREEN_CAPTURE_DECODE_ERROR)
	}

	const left = Math.floor((region.left / viewportWidth) * image.naturalWidth)
	const top = Math.floor((region.top / viewportHeight) * image.naturalHeight)
	const right = Math.min(
		image.naturalWidth,
		Math.ceil(((region.left + region.width) / viewportWidth) * image.naturalWidth),
	)
	const bottom = Math.min(
		image.naturalHeight,
		Math.ceil(((region.top + region.height) / viewportHeight) * image.naturalHeight),
	)
	const canvas = document.createElement('canvas')
	canvas.width = right - left
	canvas.height = bottom - top

	const context = canvas.getContext(CANVAS_CONTEXT_2D)
	if (!context || canvas.width === CAPTURE_MIN_BOUND || canvas.height === CAPTURE_MIN_BOUND) {
		throw new Error(SCREEN_CAPTURE_CROP_CONTEXT_ERROR)
	}

	context.drawImage(
		image,
		left,
		top,
		canvas.width,
		canvas.height,
		CAPTURE_IMAGE_START_PIXEL,
		CAPTURE_IMAGE_START_PIXEL,
		canvas.width,
		canvas.height,
	)
	return new Promise((resolve, reject) => {
		canvas.toBlob(blob => {
			if (blob) {
				resolve(blob)
				return
			}
			reject(new Error(SCREEN_CAPTURE_IMAGE_ERROR))
		}, PNG_IMAGE_FORMAT)
	})
}

function frameToDataUrl(frame: CaptureFrame): string {
	const binary = atob(frame.rgbaBase64)
	const expectedLength = frame.width * frame.height * CAPTURE_RGBA_CHANNELS
	if (binary.length !== expectedLength) {
		throw new Error(SCREEN_CAPTURE_FRAME_ERROR)
	}

	const pixels = new Uint8ClampedArray(expectedLength)
	for (let index = CAPTURE_IMAGE_START_PIXEL; index < expectedLength; index += 1) {
		pixels[index] = binary.charCodeAt(index)
	}

	const canvas = document.createElement('canvas')
	canvas.width = frame.width
	canvas.height = frame.height
	const context = canvas.getContext(CANVAS_CONTEXT_2D)
	if (!context) {
		throw new Error(SCREEN_CAPTURE_FRAME_CONTEXT_ERROR)
	}
	context.putImageData(
		new ImageData(pixels, frame.width, frame.height),
		CAPTURE_IMAGE_START_PIXEL,
		CAPTURE_IMAGE_START_PIXEL,
	)
	return canvas.toDataURL(PNG_IMAGE_FORMAT)
}

function getOcrText(response: unknown): string {
	if (
		typeof response !== 'object'
		|| response === null
		|| !(OCR_SUCCESS_FIELD in response)
		|| response[OCR_SUCCESS_FIELD] !== true
		|| !(OCR_TEXT_FIELD in response)
		|| typeof response[OCR_TEXT_FIELD] !== 'string'
	) {
		throw new Error(SCREEN_CAPTURE_RESPONSE_ERROR)
	}
	return response[OCR_TEXT_FIELD]
}

function postProcessOcrText(text: string): string {
	return text
		.replaceAll(OCR_RESULT_LITERAL_NEWLINE, OCR_RESULT_TEXT_SPACE)
		.replace(OCR_RESULT_ARABIC_TASHKEEL_PATTERN, EMPTY_STRING)
}

async function updateOcrResultWindow(update: OcrResultUpdate): Promise<void> {
	const resultWindow = await WebviewWindow.getByLabel(OCR_RESULT_WINDOW_LABEL)
	if (!resultWindow) {
		throw new Error(OCR_RESULT_WINDOW_NOT_FOUND_ERROR)
	}
	await resultWindow.show()
	await emitTo(OCR_RESULT_WINDOW_LABEL, OCR_RESULT_UPDATE_EVENT, update)
}

function getOcrFailureMessage(cause: unknown): string {
	if (cause instanceof Error && cause.message) return cause.message
	return OCR_RESULT_FAILURE_TEXT
}

function ScreenCapture() {
	const [screenshot, setScreenshot] = useState<string | null>(CAPTURE_EMPTY_SELECTION)
	const [selection, setSelection] = useState<Region | null>(CAPTURE_EMPTY_SELECTION)
	const [busy, setBusy] = useState(false)
	const dragStart = useRef<Point | null>(CAPTURE_EMPTY_SELECTION)
	const captureActive = useRef(false)
	const selectionActive = useRef(false)

	const copyFailure = useCallback(async (cause: unknown) => {
		console.error(SCREEN_CAPTURE_CAPTURE_ERROR, cause)
		try {
			await navigator.clipboard.writeText(OCR_FAILURE_TEXT)
		} catch (clipboardError) {
			console.error(SCREEN_CAPTURE_FAILURE_CLIPBOARD_ERROR, clipboardError)
		}
	}, [])

	const beginCapture = useCallback(async () => {
		if (captureActive.current || selectionActive.current) return
		captureActive.current = true
		setBusy(true)
		signalCaptureStart()
		try {
			const frame = await invoke<CaptureFrame>(CAPTURE_FRAME_COMMAND)
			const image = frameToDataUrl(frame)
			selectionActive.current = true
			setScreenshot(image)
			setSelection(CAPTURE_EMPTY_SELECTION)
		} catch (captureError) {
			try {
				await invoke(RESTORE_CAPTURE_COMMAND)
			} catch (restoreError) {
				console.error(SCREEN_CAPTURE_RESTORE_ERROR, restoreError)
			} finally {
				signalCaptureEnd()
			}
			await copyFailure(captureError)
			captureActive.current = false
		} finally {
			setBusy(false)
		}
	}, [copyFailure])

	const cancelCapture = useCallback(async () => {
		if (busy) return
		setBusy(true)
		try {
			await invoke(RESTORE_CAPTURE_COMMAND)
			signalCaptureEnd()
			selectionActive.current = false
			captureActive.current = false
			setScreenshot(CAPTURE_EMPTY_SELECTION)
			setSelection(CAPTURE_EMPTY_SELECTION)
			dragStart.current = CAPTURE_EMPTY_SELECTION
		} catch (restoreError) {
			console.error(SCREEN_CAPTURE_CANCEL_ERROR, restoreError)
			signalCaptureEnd()
			selectionActive.current = false
			captureActive.current = false
			await copyFailure(restoreError)
		} finally {
			setBusy(false)
		}
	}, [busy, copyFailure])

	useEffect(() => {
		if (!isTauri()) return undefined

		let active = true
		let unlisten: (() => void) | undefined
		void listen(CAPTURE_SCREEN_EVENT, () => {
			void beginCapture()
		})
			.then(stopListening => {
				if (active) {
					unlisten = stopListening
				} else {
					stopListening()
				}
			})
			.catch(listenerError => {
				console.error(SCREEN_CAPTURE_LISTENER_ERROR, listenerError)
			})

		return () => {
			active = false
			unlisten?.()
		}
	}, [beginCapture])

	useEffect(() => {
		if (!screenshot) return undefined

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === ESCAPE_KEY) {
				void cancelCapture()
			}
		}
		window.addEventListener(KEY_DOWN_EVENT, handleKeyDown)
		return () => window.removeEventListener(KEY_DOWN_EVENT, handleKeyDown)
	}, [cancelCapture, screenshot])

	const startSelection = (event: PointerEvent<HTMLDivElement>) => {
		if (event.button !== CAPTURE_MOUSE_LEFT_BUTTON || busy) return
		const point = pointFromEvent(event, event.currentTarget.getBoundingClientRect())
		dragStart.current = point
		setSelection(regionFromPoints(point, point))
		event.currentTarget.setPointerCapture(event.pointerId)
	}

	const updateSelection = (event: PointerEvent<HTMLDivElement>) => {
		if (!dragStart.current) return
		const point = pointFromEvent(event, event.currentTarget.getBoundingClientRect())
		setSelection(regionFromPoints(dragStart.current, point))
	}

	const finishSelection = async (event: PointerEvent<HTMLDivElement>) => {
		if (!dragStart.current || busy) return
		const bounds = event.currentTarget.getBoundingClientRect()
		const region = regionFromPoints(
			dragStart.current,
			pointFromEvent(event, bounds),
		)
		dragStart.current = CAPTURE_EMPTY_SELECTION
		setSelection(region)
		if (region.width < CAPTURE_MIN_REGION_SIZE || region.height < CAPTURE_MIN_REGION_SIZE) {
			return
		}

		captureActive.current = true
		setBusy(true)
		let resultWindowOpened = false
		try {
			const croppedImage = await cropImage(
				screenshot ?? EMPTY_STRING,
				region,
				bounds.width,
				bounds.height,
			)
			if (croppedImage.size > OCR_MAX_FILE_SIZE_BYTES) {
				throw new Error(SCREEN_CAPTURE_SIZE_ERROR)
			}
			await invoke(RESTORE_CAPTURE_COMMAND)
			signalCaptureEnd()
			selectionActive.current = false
			setScreenshot(CAPTURE_EMPTY_SELECTION)
			setSelection(CAPTURE_EMPTY_SELECTION)

			await updateOcrResultWindow({ status: OCR_RESULT_STATUS.loading })
			resultWindowOpened = true
			const formData = new FormData()
			formData.append(OCR_FILE_FIELD, croppedImage, OCR_FILE_NAME)
			const response = await fetch(OCR_API_URL, {
				method: HTTP_POST_METHOD,
				body: formData,
			})
			if (!response.ok) {
				throw new Error(SCREEN_CAPTURE_OCR_ERROR)
			}
			const recognizedText = getOcrText(await response.json())
			await updateOcrResultWindow({
				status: OCR_RESULT_STATUS.success,
				text: postProcessOcrText(recognizedText),
			})
		} catch (captureError) {
			if (resultWindowOpened) {
				try {
					await updateOcrResultWindow({
						status: OCR_RESULT_STATUS.error,
						message: getOcrFailureMessage(captureError),
					})
				} catch (windowError) {
					console.error(OCR_RESULT_WINDOW_ERROR, windowError)
				}
			}
			if (selectionActive.current) {
				try {
					await invoke(RESTORE_CAPTURE_COMMAND)
				} catch (restoreError) {
					console.error(SCREEN_CAPTURE_RESTORE_ERROR, restoreError)
				} finally {
					signalCaptureEnd()
				}
				selectionActive.current = false
			}
			setScreenshot(CAPTURE_EMPTY_SELECTION)
			setSelection(CAPTURE_EMPTY_SELECTION)
			if (!resultWindowOpened) {
				console.error(SCREEN_CAPTURE_CAPTURE_ERROR, captureError)
			}
		} finally {
			captureActive.current = false
			setBusy(false)
		}
	}

	const selected = selection && selection.width > CAPTURE_MIN_BOUND
		&& selection.height > CAPTURE_MIN_BOUND

	return screenshot && (
		<div
			aria-label={SCREEN_CAPTURE_LOAD_TEXT}
			className={CAPTURE_SELECTION_OVERLAY_CLASS}
			onContextMenu={event => event.preventDefault()}
			onPointerDown={startSelection}
			onPointerMove={updateSelection}
			onPointerUp={event => void finishSelection(event)}
			role={CAPTURE_OVERLAY_ROLE}
		>
			<img
				className={CAPTURE_SELECTION_IMAGE_CLASS}
				src={screenshot}
				alt={CAPTURE_SOURCE_IMAGE_ALT}
				draggable={CAPTURE_IMAGE_DRAG_DISABLED}
			/>
			{!selected ? (
				<div className={`${CAPTURE_SELECTION_SHADE_CLASS} ${CAPTURE_SELECTION_SHADE_FULL_CLASS}`} />
			) : (
				<>
					<div
						className={`${CAPTURE_SELECTION_SHADE_CLASS} ${CAPTURE_SELECTION_SHADE_TOP_CLASS}`}
						style={{ height: selection.top }}
					/>
					<div
						className={`${CAPTURE_SELECTION_SHADE_CLASS} ${CAPTURE_SELECTION_SHADE_LEFT_CLASS}`}
						style={{ top: selection.top, width: selection.left, height: selection.height }}
					/>
					<div
						className={`${CAPTURE_SELECTION_SHADE_CLASS} ${CAPTURE_SELECTION_SHADE_RIGHT_CLASS}`}
						style={{
							top: selection.top,
							left: selection.left + selection.width,
							height: selection.height,
						}}
					/>
					<div
						className={`${CAPTURE_SELECTION_SHADE_CLASS} ${CAPTURE_SELECTION_SHADE_BOTTOM_CLASS}`}
						style={{ top: selection.top + selection.height }}
					/>
					<div
						className={CAPTURE_SELECTION_BOX_CLASS}
						style={{
							left: selection.left,
							top: selection.top,
							width: selection.width,
							height: selection.height,
						}}
					/>
				</>
			)}
			<div
				className={CAPTURE_SELECTION_TOOLBAR_CLASS}
				onPointerDown={event => event.stopPropagation()}
			>
				<div>
					<strong>{SCREEN_CAPTURE_LOAD_TEXT}</strong>
					<span>{SCREEN_CAPTURE_SELECTION_HINT}</span>
				</div>
				<button
					className={CAPTURE_CANCEL_BUTTON_CLASS}
					disabled={busy}
					onClick={() => void cancelCapture()}
					type="button"
				>
					{SCREEN_CAPTURE_CANCEL_TEXT}
				</button>
			</div>
		</div>
	)
}

export default ScreenCapture
