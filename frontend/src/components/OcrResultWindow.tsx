import { useCallback, useEffect, useRef, useState } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { listen } from '@tauri-apps/api/event'
import { Copy, GripVertical, LoaderCircle, X } from 'lucide-react'
import {
	ALERT_ROLE,
	BUTTON_TYPE,
	DECORATIVE_ICON_HIDDEN,
	EMPTY_STRING,
	ENTER_KEY,
	KEY_DOWN_EVENT,
	OCR_RESULT_ACTIONS_CLASS,
	OCR_RESULT_CLOSE_BUTTON_CLASS,
	OCR_RESULT_CLOSE_ERROR,
	OCR_RESULT_CLOSE_LABEL,
	OCR_RESULT_COPY_AND_CLOSE_TEXT,
	OCR_RESULT_COPY_BUTTON_CLASS,
	OCR_RESULT_COPY_ERROR,
	OCR_RESULT_DRAG_HANDLE_CLASS,
	OCR_RESULT_ERROR_CLASS,
	OCR_RESULT_FAILURE_TEXT,
	OCR_RESULT_HEADER_CLASS,
	OCR_RESULT_ICON_SIZE,
	OCR_RESULT_LOADING_CLASS,
	OCR_RESULT_LOADING_ICON_SIZE,
	OCR_RESULT_LOADING_LABEL,
	OCR_RESULT_MOVE_LABEL,
	OCR_RESULT_SHORTCUT_HINT,
	OCR_RESULT_STATUS,
	OCR_RESULT_TEXTAREA_CLASS,
	OCR_RESULT_TEXTAREA_LABEL,
	OCR_RESULT_UPDATE_EVENT,
	OCR_RESULT_WINDOW_CLASS,
	OCR_RESULT_WINDOW_ERROR,
	OCR_RESULT_WINDOW_TITLE,
	STATUS_ROLE,
	TEXT_DIRECTION,
	type OcrResultUpdate,
} from '../constants'
import '../App.css'

function OcrResultWindow() {
	const [result, setResult] = useState<OcrResultUpdate>({ status: OCR_RESULT_STATUS.loading })
	const [text, setText] = useState(EMPTY_STRING)
	const [copyError, setCopyError] = useState(EMPTY_STRING)
	const textAreaRef = useRef<HTMLTextAreaElement>(null)

	useEffect(() => {
		let active = true
		let unlisten: (() => void) | undefined
		void listen<OcrResultUpdate>(OCR_RESULT_UPDATE_EVENT, event => {
			if (!active) return
			setResult(event.payload)
			setCopyError(EMPTY_STRING)
			if (event.payload.status === OCR_RESULT_STATUS.success) {
				setText(event.payload.text)
			}
		})
			.then(stopListening => {
				if (active) {
					unlisten = stopListening
				} else {
					stopListening()
				}
			})
			.catch(cause => {
				console.error(OCR_RESULT_WINDOW_ERROR, cause)
			})

		return () => {
			active = false
			unlisten?.()
		}
	}, [])

	const copyAndClose = useCallback(async () => {
		try {
			await navigator.clipboard.writeText(text)
		} catch (cause) {
			console.error(OCR_RESULT_COPY_ERROR, cause)
			setCopyError(OCR_RESULT_COPY_ERROR)
			return
		}
		try {
			await getCurrentWindow().hide()
		} catch (cause) {
			console.error(OCR_RESULT_WINDOW_ERROR, cause)
			setCopyError(OCR_RESULT_CLOSE_ERROR)
		}
	}, [text])

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.ctrlKey && event.key === ENTER_KEY && result.status === OCR_RESULT_STATUS.success) {
				event.preventDefault()
				void copyAndClose()
			}
		}
		window.addEventListener(KEY_DOWN_EVENT, handleKeyDown)
		return () => window.removeEventListener(KEY_DOWN_EVENT, handleKeyDown)
	}, [copyAndClose, result.status])

	useEffect(() => {
		if (result.status === OCR_RESULT_STATUS.success) {
			textAreaRef.current?.focus()
		}
	}, [result.status])

	const closeWindow = async () => {
		try {
			await getCurrentWindow().hide()
		} catch (cause) {
			console.error(OCR_RESULT_WINDOW_ERROR, cause)
		}
	}

	const startWindowDrag = () => {
		void getCurrentWindow().startDragging().catch(cause => {
			console.error(OCR_RESULT_WINDOW_ERROR, cause)
		})
	}

	if (result.status === OCR_RESULT_STATUS.loading) {
		return (
			<main className={OCR_RESULT_WINDOW_CLASS} dir={TEXT_DIRECTION}>
				<div
					className={OCR_RESULT_LOADING_CLASS}
					role={STATUS_ROLE}
					aria-label={OCR_RESULT_LOADING_LABEL}
				>
					<LoaderCircle
						size={OCR_RESULT_LOADING_ICON_SIZE}
						aria-hidden={DECORATIVE_ICON_HIDDEN}
					/>
				</div>
			</main>
		)
	}

	const errorMessage = copyError || (
		result.status === OCR_RESULT_STATUS.error ? result.message : EMPTY_STRING
	)

	return (
		<main className={OCR_RESULT_WINDOW_CLASS} dir={TEXT_DIRECTION}>
			<header className={OCR_RESULT_HEADER_CLASS}>
				<button
					className={OCR_RESULT_DRAG_HANDLE_CLASS}
					type={BUTTON_TYPE}
					aria-label={OCR_RESULT_MOVE_LABEL}
					onMouseDown={startWindowDrag}
				>
					<GripVertical
						size={OCR_RESULT_ICON_SIZE}
						aria-hidden={DECORATIVE_ICON_HIDDEN}
					/>
				</button>
				<strong>{OCR_RESULT_WINDOW_TITLE}</strong>
				<button
					className={OCR_RESULT_CLOSE_BUTTON_CLASS}
					type={BUTTON_TYPE}
					aria-label={OCR_RESULT_CLOSE_LABEL}
					onClick={() => void closeWindow()}
				>
					<X size={OCR_RESULT_ICON_SIZE} aria-hidden={DECORATIVE_ICON_HIDDEN} />
				</button>
			</header>

			{result.status === OCR_RESULT_STATUS.success ? (
				<>
					<textarea
						ref={textAreaRef}
						className={OCR_RESULT_TEXTAREA_CLASS}
						aria-label={OCR_RESULT_TEXTAREA_LABEL}
						value={text}
						onChange={event => setText(event.currentTarget.value)}
					/>
					{errorMessage && (
						<p className={OCR_RESULT_ERROR_CLASS} role={ALERT_ROLE}>{errorMessage}</p>
					)}
					<div className={OCR_RESULT_ACTIONS_CLASS}>
						<span>{OCR_RESULT_SHORTCUT_HINT}</span>
						<button
							className={OCR_RESULT_COPY_BUTTON_CLASS}
							type={BUTTON_TYPE}
							onClick={() => void copyAndClose()}
						>
							<Copy size={OCR_RESULT_ICON_SIZE} aria-hidden={DECORATIVE_ICON_HIDDEN} />
							{OCR_RESULT_COPY_AND_CLOSE_TEXT}
						</button>
					</div>
				</>
			) : (
				<p className={OCR_RESULT_ERROR_CLASS} role={ALERT_ROLE}>
					{result.message || OCR_RESULT_FAILURE_TEXT}
				</p>
			)}
		</main>
	)
}

export default OcrResultWindow
