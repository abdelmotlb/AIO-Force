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
	STATUS_ROLE,
	TEXT_DIRECTION,
} from '../../constants'
import {
	TEXTIFY_KEY_DOWN_EVENT,
	TEXTIFY_CLASSES,
	TEXTIFY_RESULT_CLOSE_ERROR,
	TEXTIFY_RESULT_CLOSE_LABEL,
	TEXTIFY_RESULT_COPY_AND_CLOSE_TEXT,
	TEXTIFY_RESULT_COPY_ERROR,
	TEXTIFY_RESULT_FAILURE_TEXT,
	TEXTIFY_RESULT_ICON_SIZE,
	TEXTIFY_RESULT_LOADING_ICON_SIZE,
	TEXTIFY_RESULT_LOADING_LABEL,
	TEXTIFY_RESULT_MOVE_LABEL,
	TEXTIFY_RESULT_SHORTCUT_HINT,
	TEXTIFY_RESULT_STATUS,
	TEXTIFY_RESULT_SELECTION_MARKER,
	TEXTIFY_RESULT_TEXTAREA_LABEL,
	TEXTIFY_RESULT_UPDATE_EVENT,
	TEXTIFY_RESULT_WINDOW_ERROR,
	TEXTIFY_RESULT_WINDOW_TITLE,
	type TextifyResultUpdate,
} from './constants'
import './Textify.css'

function TextifyResultWindow() {
	const [result, setResult] = useState<TextifyResultUpdate>({
		status: TEXTIFY_RESULT_STATUS.loading,
	})
	const [text, setText] = useState(EMPTY_STRING)
	const [copyError, setCopyError] = useState(EMPTY_STRING)
	const textAreaRef = useRef<HTMLTextAreaElement>(null)

	useEffect(() => {
		let active = true
		let unlisten: (() => void) | undefined
		void listen<TextifyResultUpdate>(TEXTIFY_RESULT_UPDATE_EVENT, event => {
			if (!active) return
			setResult(event.payload)
			setCopyError(EMPTY_STRING)
			if (event.payload.status === TEXTIFY_RESULT_STATUS.success) {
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
				console.error(TEXTIFY_RESULT_WINDOW_ERROR, cause)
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
			console.error(TEXTIFY_RESULT_COPY_ERROR, cause)
			setCopyError(TEXTIFY_RESULT_COPY_ERROR)
			return
		}
		try {
			await getCurrentWindow().hide()
		} catch (cause) {
			console.error(TEXTIFY_RESULT_WINDOW_ERROR, cause)
			setCopyError(TEXTIFY_RESULT_CLOSE_ERROR)
		}
	}, [text])

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (
				event.ctrlKey
				&& event.key === ENTER_KEY
				&& result.status === TEXTIFY_RESULT_STATUS.success
			) {
				event.preventDefault()
				void copyAndClose()
			}
		}
		window.addEventListener(TEXTIFY_KEY_DOWN_EVENT, handleKeyDown)
		return () => window.removeEventListener(TEXTIFY_KEY_DOWN_EVENT, handleKeyDown)
	}, [copyAndClose, result.status])

	useEffect(() => {
		if (result.status !== TEXTIFY_RESULT_STATUS.success) return
		const textArea = textAreaRef.current
		if (!textArea) return

		textArea.focus()
		const selectionEnd = textArea.value.indexOf(TEXTIFY_RESULT_SELECTION_MARKER)
		textArea.setSelectionRange(0, Math.max(selectionEnd, 0))
	}, [result])

	const closeWindow = async () => {
		try {
			await getCurrentWindow().hide()
		} catch (cause) {
			console.error(TEXTIFY_RESULT_WINDOW_ERROR, cause)
		}
	}

	const startWindowDrag = () => {
		void getCurrentWindow().startDragging().catch(cause => {
			console.error(TEXTIFY_RESULT_WINDOW_ERROR, cause)
		})
	}

	if (result.status === TEXTIFY_RESULT_STATUS.loading) {
		return (
			<main className={TEXTIFY_CLASSES.resultWindow} dir={TEXT_DIRECTION}>
				<div
					className={TEXTIFY_CLASSES.resultLoading}
					role={STATUS_ROLE}
					aria-label={TEXTIFY_RESULT_LOADING_LABEL}
				>
					<LoaderCircle
						size={TEXTIFY_RESULT_LOADING_ICON_SIZE}
						aria-hidden={DECORATIVE_ICON_HIDDEN}
					/>
				</div>
			</main>
		)
	}

	const errorMessage = copyError || (
		result.status === TEXTIFY_RESULT_STATUS.error ? result.message : EMPTY_STRING
	)

	return (
		<main className={TEXTIFY_CLASSES.resultWindow} dir={TEXT_DIRECTION}>
			<header className={TEXTIFY_CLASSES.resultHeader}>
				<button
					className={TEXTIFY_CLASSES.resultDragHandle}
					type={BUTTON_TYPE}
					aria-label={TEXTIFY_RESULT_MOVE_LABEL}
					onMouseDown={startWindowDrag}
				>
					<GripVertical
						size={TEXTIFY_RESULT_ICON_SIZE}
						aria-hidden={DECORATIVE_ICON_HIDDEN}
					/>
				</button>
				<strong>{TEXTIFY_RESULT_WINDOW_TITLE}</strong>
				<button
					className={TEXTIFY_CLASSES.resultCloseButton}
					type={BUTTON_TYPE}
					aria-label={TEXTIFY_RESULT_CLOSE_LABEL}
					onClick={() => void closeWindow()}
				>
					<X size={TEXTIFY_RESULT_ICON_SIZE} aria-hidden={DECORATIVE_ICON_HIDDEN} />
				</button>
			</header>

			{result.status === TEXTIFY_RESULT_STATUS.success ? (
				<>
					<textarea
						ref={textAreaRef}
						className={TEXTIFY_CLASSES.resultTextarea}
						aria-label={TEXTIFY_RESULT_TEXTAREA_LABEL}
						value={text}
						onChange={event => setText(event.currentTarget.value)}
					/>
					{errorMessage && (
						<p className={TEXTIFY_CLASSES.resultError} role={ALERT_ROLE}>{errorMessage}</p>
					)}
					<div className={TEXTIFY_CLASSES.resultActions}>
						<span>{TEXTIFY_RESULT_SHORTCUT_HINT}</span>
						<button
							className={TEXTIFY_CLASSES.resultCopyButton}
							type={BUTTON_TYPE}
							onClick={() => void copyAndClose()}
						>
							<Copy size={TEXTIFY_RESULT_ICON_SIZE} aria-hidden={DECORATIVE_ICON_HIDDEN} />
							{TEXTIFY_RESULT_COPY_AND_CLOSE_TEXT}
						</button>
					</div>
				</>
			) : (
				<p className={TEXTIFY_CLASSES.resultError} role={ALERT_ROLE}>
					{result.message || TEXTIFY_RESULT_FAILURE_TEXT}
				</p>
			)}
		</main>
	)
}

export default TextifyResultWindow
