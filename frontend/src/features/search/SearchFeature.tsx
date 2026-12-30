import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { listen } from '@tauri-apps/api/event'
import { ArrowLeft, Check, ChevronDown, ChevronUp, GripVertical, LoaderCircle, Trash2 } from 'lucide-react'
import logo from '../../assets/logo.png'
import switchToAdditionMode from '../../assets/switch-to-addition-mode.png'
import switchToSearchMode from '../../assets/switch-to-search-mode.png'
import { addSentence, deleteSentence, searchSentences } from './api'
import {
	ALERT_ROLE,
	BUTTON_TYPE,
	DECORATIVE_ICON_HIDDEN,
	EMPTY_STRING,
	ENTER_KEY,
	FEATURE_LAUNCHER_TEXT,
	ICON_STROKE_WIDTH,
	LIVE_REGION_POLITENESS,
	STATUS_ROLE,
	TAURI_INTERNALS_KEY,
} from '../../constants'
import {
	ADD_STATUS,
	EMPTY_SEARCH_RESULTS,
	SEARCH_ABORT_ERROR_NAME,
	SEARCH_ADD_SUCCESS_DURATION_MS,
	SEARCH_AUTO_FOCUS,
	SEARCH_ARROW_DOWN_KEY,
	SEARCH_ARROW_UP_KEY,
	SEARCH_CLASSES,
	SEARCH_CLASS_NAME_SEPARATOR,
	SEARCH_COPY_FEEDBACK_DURATION_MS,
	SEARCH_DEBOUNCE_MS,
	SEARCH_DELETE_ICON_SIZE,
	SEARCH_FIRST_RESULTS_PAGE,
	SEARCH_FOCUS_EVENT,
	SEARCH_GROUP_ROLE,
	SEARCH_ICON_SIZE,
	SEARCH_MODE,
	SEARCH_ITEM_ID_PAD_CHARACTER,
	SEARCH_ITEM_ID_PAD_LENGTH,
	SEARCH_NO_SELECTED_ITEM_ID,
	SEARCH_RESULTS_PER_PAGE,
	SEARCH_STATUS_ICON_SIZE,
	SEARCH_TEXT,
	SEARCH_WINDOW_DRAG_ICON_SIZE,
	type AddStatus,
	type SearchableItem,
	type SearchMode,
} from './constants'
import './SearchFeature.css'

type SearchFeatureProps = {
	active: boolean
	onBack: () => void
}

function SearchFeature({ active, onBack }: SearchFeatureProps) {
	const [query, setQuery] = useState(EMPTY_STRING)
	const [items, setItems] = useState<SearchableItem[]>(EMPTY_SEARCH_RESULTS)
	const [error, setError] = useState(EMPTY_STRING)
	const [deleteError, setDeleteError] = useState(EMPTY_STRING)
	const [copyError, setCopyError] = useState(EMPTY_STRING)
	const [copiedItemId, setCopiedItemId] = useState<number | null>(SEARCH_NO_SELECTED_ITEM_ID)
	const [addStatus, setAddStatus] = useState<AddStatus>(ADD_STATUS.idle)
	const [mode, setMode] = useState<SearchMode>(SEARCH_MODE.search)
	const [resultsStart, setResultsStart] = useState(SEARCH_FIRST_RESULTS_PAGE)
	const [activeResultIndex, setActiveResultIndex] = useState<number | null>(null)
	const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(SEARCH_NO_SELECTED_ITEM_ID)
	const [deletingItemId, setDeletingItemId] = useState<number | null>(SEARCH_NO_SELECTED_ITEM_ID)
	const inputRef = useRef<HTMLInputElement>(null)
	const resultButtonRefs = useRef(new Map<number, HTMLButtonElement>())
	const copyFeedbackTimerRef = useRef<number | null>(null)

	const handleQueryChange = (nextQuery: string) => {
		setQuery(nextQuery)
		setError(EMPTY_STRING)
		setCopyError(EMPTY_STRING)
		setAddStatus(ADD_STATUS.idle)
		setResultsStart(SEARCH_FIRST_RESULTS_PAGE)
		setActiveResultIndex(null)
		if (!nextQuery.trim()) setItems(EMPTY_SEARCH_RESULTS)
	}

	const visibleItems = items.slice(resultsStart, resultsStart + SEARCH_RESULTS_PER_PAGE)
	const hasMoreResults = items.length > resultsStart + SEARCH_RESULTS_PER_PAGE

	useLayoutEffect(() => {
		if (activeResultIndex === null) return
		resultButtonRefs.current.get(activeResultIndex)?.focus()
	}, [activeResultIndex, resultsStart])

	useEffect(() => {
		if (active && SEARCH_AUTO_FOCUS) inputRef.current?.focus()
	}, [active])

	useEffect(() => () => {
		if (copyFeedbackTimerRef.current !== null) {
			window.clearTimeout(copyFeedbackTimerRef.current)
		}
	}, [])

	useEffect(() => {
		if (!active || !(TAURI_INTERNALS_KEY in window)) return

		let cancelled = false
		let unlisten: (() => void) | undefined
		void listen(SEARCH_FOCUS_EVENT, () => inputRef.current?.focus())
			.then(stopListening => {
				if (cancelled) {
					stopListening()
					return
				}
				unlisten = stopListening
			})
			.catch(cause => {
				console.error(SEARCH_TEXT.globalShortcutListenerError, cause)
			})

		return () => {
			cancelled = true
			unlisten?.()
		}
	}, [active])

	useEffect(() => {
		if (addStatus !== ADD_STATUS.success) return

		const timer = window.setTimeout(
			() => {
				setQuery(EMPTY_STRING)
				setAddStatus(ADD_STATUS.idle)
			},
			SEARCH_ADD_SUCCESS_DURATION_MS,
		)
		return () => window.clearTimeout(timer)
	}, [addStatus])

	useEffect(() => {
		if (mode !== SEARCH_MODE.search || !query.trim()) return

		const controller = new AbortController()
		const timer = window.setTimeout(async () => {
			try {
				setItems(await searchSentences(query, controller.signal))
				setError(EMPTY_STRING)
			} catch (cause) {
				if (cause instanceof DOMException && cause.name === SEARCH_ABORT_ERROR_NAME) return
				setError(SEARCH_TEXT.connectionError)
			}
		}, SEARCH_DEBOUNCE_MS)
		return () => { window.clearTimeout(timer); controller.abort() }
	}, [mode, query])

	const addItem = async () => {
		if (!query.trim() || addStatus === ADD_STATUS.loading) return
		setAddStatus(ADD_STATUS.loading)
		setError(EMPTY_STRING)
		try {
			await addSentence(query)
			setItems(EMPTY_SEARCH_RESULTS)
			setError(EMPTY_STRING)
			setAddStatus(ADD_STATUS.success)
		} catch {
			setAddStatus(ADD_STATUS.idle)
			setError(SEARCH_TEXT.connectionError)
		}
	}

	const deleteItem = async (itemId: number) => {
		if (deletingItemId !== SEARCH_NO_SELECTED_ITEM_ID) return
		setDeletingItemId(itemId)
		setDeleteError(EMPTY_STRING)
		try {
			await deleteSentence(itemId)
			setItems(currentItems => currentItems.filter(item => item.id !== itemId))
			setResultsStart(currentStart => Math.min(
				currentStart,
				Math.max(
					SEARCH_FIRST_RESULTS_PAGE,
					items.length - 1 - SEARCH_RESULTS_PER_PAGE,
				),
			))
			setActiveResultIndex(null)
			setPendingDeleteId(SEARCH_NO_SELECTED_ITEM_ID)
		} catch {
			setDeleteError(SEARCH_TEXT.deleteError)
		} finally {
			setDeletingItemId(SEARCH_NO_SELECTED_ITEM_ID)
		}
	}

	const copyItem = async (item: SearchableItem) => {
		if (copyFeedbackTimerRef.current !== null) {
			window.clearTimeout(copyFeedbackTimerRef.current)
			copyFeedbackTimerRef.current = null
		}
		setCopiedItemId(SEARCH_NO_SELECTED_ITEM_ID)
		setCopyError(EMPTY_STRING)
		try {
			await navigator.clipboard.writeText(item.sentence)
			setCopiedItemId(item.id)
			copyFeedbackTimerRef.current = window.setTimeout(() => {
				setCopiedItemId(SEARCH_NO_SELECTED_ITEM_ID)
				copyFeedbackTimerRef.current = null
			}, SEARCH_COPY_FEEDBACK_DURATION_MS)
		} catch {
			setCopyError(SEARCH_TEXT.copyError)
		}
	}

	return (
		<div className={SEARCH_CLASSES.content} hidden={!active}>
			<div className={SEARCH_CLASSES.searchBar}>
				<button
					className={SEARCH_CLASSES.launcherButton}
					type={BUTTON_TYPE}
					aria-label={FEATURE_LAUNCHER_TEXT.back}
					title={FEATURE_LAUNCHER_TEXT.back}
					onClick={onBack}
				>
					<ArrowLeft aria-hidden={DECORATIVE_ICON_HIDDEN} />
				</button>
				<button
					className={SEARCH_CLASSES.searchButton}
					type={BUTTON_TYPE}
					aria-label={mode === SEARCH_MODE.search ? SEARCH_TEXT.switchToAdd : SEARCH_TEXT.switchToSearch}
					title={mode === SEARCH_MODE.search ? SEARCH_TEXT.switchToAdd : SEARCH_TEXT.switchToSearch}
					disabled={addStatus !== ADD_STATUS.idle}
					onClick={() => {
						setMode(current => current === SEARCH_MODE.search
							? SEARCH_MODE.add
							: SEARCH_MODE.search)
						setError(EMPTY_STRING)
						setResultsStart(SEARCH_FIRST_RESULTS_PAGE)
						setActiveResultIndex(null)
						inputRef.current?.focus()
					}}
				>
					<img
						src={mode === SEARCH_MODE.search ? switchToAdditionMode : switchToSearchMode}
						alt={EMPTY_STRING}
						aria-hidden={DECORATIVE_ICON_HIDDEN}
					/>
				</button>
				<input
					ref={inputRef}
					className={SEARCH_CLASSES.searchInput}
					autoFocus={active && SEARCH_AUTO_FOCUS}
					value={query}
					disabled={addStatus !== ADD_STATUS.idle}
					onChange={event => handleQueryChange(event.currentTarget.value)}
					onKeyDown={event => {
						if (
							mode === SEARCH_MODE.search
							&& event.key === SEARCH_ARROW_DOWN_KEY
							&& items.length > 0
						) {
							event.preventDefault()
							setActiveResultIndex(resultsStart)
							resultButtonRefs.current.get(resultsStart)?.focus()
						}
						if (event.key === ENTER_KEY && mode === SEARCH_MODE.add) {
							event.preventDefault()
							void addItem()
						}
					}}
					placeholder={mode === SEARCH_MODE.search
						? SEARCH_TEXT.searchPlaceholder
						: SEARCH_TEXT.addPlaceholder}
					aria-label={mode === SEARCH_MODE.search
						? SEARCH_TEXT.searchInputLabel
						: SEARCH_TEXT.addInputLabel}
				/>
				{mode === SEARCH_MODE.add && addStatus !== ADD_STATUS.idle && (
					<span
						className={addStatus === ADD_STATUS.loading
							? SEARCH_CLASSES.addStatusLoading
							: SEARCH_CLASSES.addStatusSuccess}
						role={STATUS_ROLE}
						aria-live={LIVE_REGION_POLITENESS}
						aria-label={addStatus === ADD_STATUS.loading
							? SEARCH_TEXT.addLoading
							: SEARCH_TEXT.addSuccess}
					>
						{addStatus === ADD_STATUS.loading
							? (
								<LoaderCircle
									className={SEARCH_CLASSES.addStatusIcon}
									size={SEARCH_STATUS_ICON_SIZE}
									aria-hidden={DECORATIVE_ICON_HIDDEN}
								/>
							)
							: (
								<Check
									className={SEARCH_CLASSES.addStatusIcon}
									size={SEARCH_STATUS_ICON_SIZE}
									strokeWidth={ICON_STROKE_WIDTH}
									aria-hidden={DECORATIVE_ICON_HIDDEN}
								/>
							)}
					</span>
				)}
				<img className={SEARCH_CLASSES.logo} src={logo} alt={SEARCH_TEXT.logoAlt} />
				{TAURI_INTERNALS_KEY in window && (
					<button
						className={SEARCH_CLASSES.windowDragHandle}
						type={BUTTON_TYPE}
						aria-label={SEARCH_TEXT.moveWindow}
						title={SEARCH_TEXT.moveWindow}
						onMouseDown={() => {
							void getCurrentWindow().startDragging().catch(cause => {
								console.error(SEARCH_TEXT.windowDragError, cause)
							})
						}}
					>
						<GripVertical
							size={SEARCH_WINDOW_DRAG_ICON_SIZE}
							aria-hidden={DECORATIVE_ICON_HIDDEN}
						/>
					</button>
				)}
			</div>

			{mode === SEARCH_MODE.add && error && (
				<p className={SEARCH_CLASSES.errorMessage} role={ALERT_ROLE}>{error}</p>
			)}

			{mode === SEARCH_MODE.search && query.trim() && (items.length > 0 || error) && (
				<section className={SEARCH_CLASSES.results} aria-live={LIVE_REGION_POLITENESS}>
					{error
						? <p className={SEARCH_CLASSES.errorMessage} role={ALERT_ROLE}>{error}</p>
						: (
							<div className={SEARCH_CLASSES.resultsList}>
								{visibleItems.map((item, visibleIndex) => {
									const resultIndex = resultsStart + visibleIndex
									const rowClassNames: string[] = [SEARCH_CLASSES.resultRow]
									if (activeResultIndex === resultIndex) {
										rowClassNames.push(SEARCH_CLASSES.activeResultRow)
									}
									if (copiedItemId === item.id) {
										rowClassNames.push(SEARCH_CLASSES.copiedResultRow)
									}
									return (
										<article
											className={rowClassNames.join(SEARCH_CLASS_NAME_SEPARATOR)}
											key={item.id}
											onClick={() => void copyItem(item)}
										>
											<button
												ref={element => {
													if (element) resultButtonRefs.current.set(resultIndex, element)
													else resultButtonRefs.current.delete(resultIndex)
												}}
												className={SEARCH_CLASSES.copyButton}
												type={BUTTON_TYPE}
												aria-label={item.sentence}
												tabIndex={activeResultIndex === resultIndex
													|| (activeResultIndex === null && visibleIndex === 0)
													? 0
													: -1}
												onFocus={() => setActiveResultIndex(resultIndex)}
												onKeyDown={event => {
													if (event.key === SEARCH_ARROW_DOWN_KEY) {
														event.preventDefault()
														const nextIndex = resultIndex + 1
														if (nextIndex >= items.length) return
														if (nextIndex >= resultsStart + SEARCH_RESULTS_PER_PAGE) {
															setResultsStart(nextIndex - SEARCH_RESULTS_PER_PAGE + 1)
														}
														setActiveResultIndex(nextIndex)
													} else if (event.key === SEARCH_ARROW_UP_KEY) {
														event.preventDefault()
														if (resultIndex === 0) {
															setActiveResultIndex(null)
															inputRef.current?.focus()
															return
														}
														const previousIndex = resultIndex - 1
														if (previousIndex < resultsStart) {
															setResultsStart(previousIndex)
														}
														setActiveResultIndex(previousIndex)
													}
												}}
											>
												<span className={SEARCH_CLASSES.resultId}>
													{String(item.id).padStart(
														SEARCH_ITEM_ID_PAD_LENGTH,
														SEARCH_ITEM_ID_PAD_CHARACTER,
													)}
												</span>
												<span className={SEARCH_CLASSES.resultSentence}>
													{item.sentence}
												</span>
											</button>
											{pendingDeleteId === item.id
												? (
													<div
														className={SEARCH_CLASSES.deleteConfirmation}
														role={SEARCH_GROUP_ROLE}
														aria-label={SEARCH_TEXT.confirmDelete}
													>
														<span>{SEARCH_TEXT.confirmDelete}</span>
														<button
															className={SEARCH_CLASSES.deleteCancelButton}
															type={BUTTON_TYPE}
															disabled={deletingItemId !== SEARCH_NO_SELECTED_ITEM_ID}
															onClick={event => {
																event.stopPropagation()
																setPendingDeleteId(SEARCH_NO_SELECTED_ITEM_ID)
															}}
														>
															{SEARCH_TEXT.cancelDelete}
														</button>
														<button
															className={SEARCH_CLASSES.deleteConfirmButton}
															type={BUTTON_TYPE}
															disabled={deletingItemId !== SEARCH_NO_SELECTED_ITEM_ID}
															onClick={event => {
																event.stopPropagation()
																void deleteItem(item.id)
															}}
														>
															{SEARCH_TEXT.confirmDeleteButton}
														</button>
													</div>
												)
												: (
													<button
														className={SEARCH_CLASSES.deleteButton}
														type={BUTTON_TYPE}
														aria-label={SEARCH_TEXT.deleteItem}
														title={SEARCH_TEXT.deleteItem}
														disabled={deletingItemId !== SEARCH_NO_SELECTED_ITEM_ID}
														onClick={event => {
															event.stopPropagation()
															setPendingDeleteId(item.id)
															setDeleteError(EMPTY_STRING)
														}}
													>
														<Trash2
															size={SEARCH_DELETE_ICON_SIZE}
															aria-hidden={DECORATIVE_ICON_HIDDEN}
														/>
													</button>
												)}
										</article>
									)
								})}
							</div>
						)}
					{deleteError && (
						<p className={SEARCH_CLASSES.errorMessage} role={ALERT_ROLE}>
							{deleteError}
						</p>
					)}
					{copyError && (
						<p className={SEARCH_CLASSES.errorMessage} role={ALERT_ROLE}>
							{copyError}
						</p>
					)}
					{!error && (resultsStart > SEARCH_FIRST_RESULTS_PAGE || hasMoreResults) && (
						<div className={SEARCH_CLASSES.resultsNavigation}>
							{resultsStart > SEARCH_FIRST_RESULTS_PAGE && (
								<button
									className={SEARCH_CLASSES.previousResultsButton}
									type={BUTTON_TYPE}
									aria-label={SEARCH_TEXT.showPreviousResults}
									onClick={() => {
										setActiveResultIndex(null)
										setResultsStart(currentStart => Math.max(
											SEARCH_FIRST_RESULTS_PAGE,
											currentStart - SEARCH_RESULTS_PER_PAGE,
										))
									}}
								>
									<ChevronUp
										size={SEARCH_ICON_SIZE}
										strokeWidth={ICON_STROKE_WIDTH}
										aria-hidden={DECORATIVE_ICON_HIDDEN}
									/>
								</button>
							)}
							{hasMoreResults && (
								<button
									className={SEARCH_CLASSES.moreResultsButton}
									type={BUTTON_TYPE}
									aria-label={SEARCH_TEXT.showMoreResults}
									onClick={() => {
										setActiveResultIndex(null)
										setResultsStart(currentStart => Math.min(
											currentStart + SEARCH_RESULTS_PER_PAGE,
											Math.max(
												SEARCH_FIRST_RESULTS_PAGE,
												items.length - SEARCH_RESULTS_PER_PAGE,
											),
										))
									}}
								>
									<ChevronDown
										size={SEARCH_ICON_SIZE}
										strokeWidth={ICON_STROKE_WIDTH}
										aria-hidden={DECORATIVE_ICON_HIDDEN}
									/>
								</button>
							)}
						</div>
					)}
				</section>
			)}
		</div>
	)
}

export default SearchFeature
