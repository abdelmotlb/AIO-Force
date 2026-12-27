import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { LogicalSize } from '@tauri-apps/api/dpi'
import { listen } from '@tauri-apps/api/event'
import { ArrowLeft, Check, ChevronDown, ChevronUp, GripVertical, LoaderCircle, Trash2 } from 'lucide-react'
import logo from './assets/logo.png'
import switchToAdditionMode from './assets/switch-to-addition-mode.png'
import switchToSearchMode from './assets/switch-to-search-mode.png'
import FeatureLauncher from './components/FeatureLauncher'
import ScreenCapture from './components/ScreenCapture'
import WaraqaFeature from './components/WaraqaFeature'
import { createFeatureWindowIcon } from './featureWindowIcon'
import {
	APP_FEATURE,
	APP_TITLE,
	ADD_STATUS,
	ADD_SUCCESS_DURATION_MS,
	ABORT_ERROR_NAME,
	ARROW_DOWN_KEY,
	ARROW_UP_KEY,
	ALERT_ROLE,
	APP_CLASSES,
	APP_TEXT,
	API_URL,
	BUTTON_TYPE,
	CAPTURE_RESIZE_PAUSE_EVENT,
	CAPTURE_RESIZE_RESUME_EVENT,
	COPY_FEEDBACK_DURATION_MS,
	DECORATIVE_ICON_HIDDEN,
	DELETE_ICON_SIZE,
	EMPTY_SEARCH_RESULTS,
	EMPTY_STRING,
	ENTER_KEY,
	FEATURE_LAUNCHER_CLASSES,
	FEATURE_LAUNCHER_TEXT,
	FEATURE_TITLES,
	FIRST_RESULTS_PAGE,
	GLOBAL_SHORTCUT_EVENT,
	GROUP_ROLE,
	HTTP_DELETE_METHOD,
	ITEM_ID_PAD_CHARACTER,
	ITEM_ID_PAD_LENGTH,
	LIVE_REGION_POLITENESS,
	MAX_WINDOW_HEIGHT,
	NO_SELECTED_ITEM_ID,
	SEARCH_AUTO_FOCUS,
	SEARCH_DEBOUNCE_MS,
	SEARCH_ICON_SIZE,
	SEARCH_ICON_STROKE_WIDTH,
	SEARCH_QUERY_PARAM,
	RESULTS_PER_PAGE,
	STATUS_ICON_SIZE,
	STATUS_ROLE,
	TAURI_INTERNALS_KEY,
	TEXT_DIRECTION,
	WINDOW_DRAG_ICON_SIZE,
	WINDOW_SIZE_SEPARATOR,
	type AddStatus,
	type AppFeature,
	type SearchableItem,
} from './constants'
import './App.css'

function App() {
	const [activeFeature, setActiveFeature] = useState<AppFeature | null>(null)
	const [query, setQuery] = useState(EMPTY_STRING)
	const [items, setItems] = useState<SearchableItem[]>(EMPTY_SEARCH_RESULTS)
	const [error, setError] = useState(EMPTY_STRING)
	const [deleteError, setDeleteError] = useState(EMPTY_STRING)
	const [copyError, setCopyError] = useState(EMPTY_STRING)
	const [copiedItemId, setCopiedItemId] = useState<number | null>(NO_SELECTED_ITEM_ID)
	const [addStatus, setAddStatus] = useState<AddStatus>(ADD_STATUS.idle)
	const [mode, setMode] = useState<'search' | 'add'>('search')
	const [resultsStart, setResultsStart] = useState(FIRST_RESULTS_PAGE)
	const [activeResultIndex, setActiveResultIndex] = useState<number | null>(null)
	const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(NO_SELECTED_ITEM_ID)
	const [deletingItemId, setDeletingItemId] = useState<number | null>(NO_SELECTED_ITEM_ID)
	const appRef = useRef<HTMLElement>(null)
	const inputRef = useRef<HTMLInputElement>(null)
	const resultButtonRefs = useRef(new Map<number, HTMLButtonElement>())
	const copyFeedbackTimerRef = useRef<number | null>(null)

	const handleQueryChange = (nextQuery: string) => {
	  setQuery(nextQuery)
	  setError(EMPTY_STRING)
	  setCopyError(EMPTY_STRING)
	  setAddStatus(ADD_STATUS.idle)
	  setResultsStart(FIRST_RESULTS_PAGE)
	  setActiveResultIndex(null)
	  if (!nextQuery.trim()) setItems(EMPTY_SEARCH_RESULTS)
	}

	const visibleItems = items.slice(resultsStart, resultsStart + RESULTS_PER_PAGE)
	const hasMoreResults = items.length > resultsStart + RESULTS_PER_PAGE

	useLayoutEffect(() => {
		if (activeResultIndex === null) return
		resultButtonRefs.current.get(activeResultIndex)?.focus()
	}, [activeResultIndex, resultsStart])

	useEffect(() => () => {
		if (copyFeedbackTimerRef.current !== null) {
			window.clearTimeout(copyFeedbackTimerRef.current)
		}
	}, [])

	useLayoutEffect(() => {
		const appElement = appRef.current
		if (!appElement || !(TAURI_INTERNALS_KEY in window)) return

		const tauriWindow = getCurrentWindow()
		let lastSize = EMPTY_STRING
		let captureActive = false
		const resizeWindowToContent = () => {
			if (captureActive) return
			const bounds = appElement.getBoundingClientRect()
			const width = Math.ceil(bounds.width)
			const height = Math.min(Math.ceil(bounds.height), MAX_WINDOW_HEIGHT)
			const sizeKey = [width, height].join(WINDOW_SIZE_SEPARATOR)
			if (sizeKey === lastSize) return
			lastSize = sizeKey
			void tauriWindow.setSize(new LogicalSize(width, height)).catch(error => {
				console.error(APP_TEXT.windowResizeError, error)
			})
		}
		const pauseContentResize = () => {
			captureActive = true
		}
		const resumeContentResize = () => {
			captureActive = false
			resizeWindowToContent()
		}

		window.addEventListener(CAPTURE_RESIZE_PAUSE_EVENT, pauseContentResize)
		window.addEventListener(CAPTURE_RESIZE_RESUME_EVENT, resumeContentResize)
		const observer = new ResizeObserver(resizeWindowToContent)
		observer.observe(appElement)
		resizeWindowToContent()
		return () => {
			observer.disconnect()
			window.removeEventListener(CAPTURE_RESIZE_PAUSE_EVENT, pauseContentResize)
			window.removeEventListener(CAPTURE_RESIZE_RESUME_EVENT, resumeContentResize)
		}
	}, [])

	useEffect(() => {
		if (!(TAURI_INTERNALS_KEY in window)) return

		let cancelled = false
		const tauriWindow = getCurrentWindow()
		const updateWindowAppearance = async () => {
			try {
				await tauriWindow.setTitle(
					activeFeature === null ? APP_TITLE : FEATURE_TITLES[activeFeature],
				)
			} catch (cause) {
				console.error(APP_TEXT.windowTitleError, cause)
			}
			try {
				const iconBytes = await createFeatureWindowIcon(logo, activeFeature)
				if (!cancelled) await tauriWindow.setIcon(iconBytes)
			} catch (cause) {
				console.error(APP_TEXT.windowIconError, cause)
			}
		}

		void updateWindowAppearance()
		return () => {
			cancelled = true
		}
	}, [activeFeature])

	useEffect(() => {
		if (!(TAURI_INTERNALS_KEY in window)) return

		let cancelled = false
		let unlisten: (() => void) | undefined
		void listen(GLOBAL_SHORTCUT_EVENT, () => inputRef.current?.focus())
			.then(stopListening => {
				if (cancelled) {
					stopListening()
					return
				}
				unlisten = stopListening
			})
			.catch(cause => {
				console.error(APP_TEXT.globalShortcutListenerError, cause)
			})

		return () => {
			cancelled = true
			unlisten?.()
		}
	}, [])

	useEffect(() => {
		if (addStatus !== ADD_STATUS.success) return

		const timer = window.setTimeout(
			() => {
				setQuery(EMPTY_STRING)
				setAddStatus(ADD_STATUS.idle)
			},
			ADD_SUCCESS_DURATION_MS,
		)
		return () => window.clearTimeout(timer)
	}, [addStatus])

	useEffect(() => {
		if (mode !== 'search' || !query.trim()) return

		const controller = new AbortController()
		const timer = window.setTimeout(async () => {
			try {
				const url = new URL(API_URL)
				url.searchParams.set(SEARCH_QUERY_PARAM, query)
				const response = await fetch(url, { signal: controller.signal })
				if (!response.ok) throw new Error(APP_TEXT.loadError)
				setItems(await response.json() as SearchableItem[])
				setError(EMPTY_STRING)
			} catch (cause) {
				if (cause instanceof DOMException && cause.name === ABORT_ERROR_NAME) return
				setError(APP_TEXT.connectionError)
			}
		}, SEARCH_DEBOUNCE_MS)
		return () => { window.clearTimeout(timer); controller.abort() }
	}, [mode, query])

	const addItem = async () => {
		if (!query.trim() || addStatus === ADD_STATUS.loading) return
		setAddStatus(ADD_STATUS.loading)
		setError(EMPTY_STRING)
		try {
			const response = await fetch(API_URL, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ sentence: query }),
			})
			if (!response.ok) throw new Error(APP_TEXT.loadError)
			setItems(EMPTY_SEARCH_RESULTS)
			setError(EMPTY_STRING)
			setAddStatus(ADD_STATUS.success)
		} catch {
			setAddStatus(ADD_STATUS.idle)
			setError(APP_TEXT.connectionError)
		}
	}

	const deleteItem = async (itemId: number) => {
		if (deletingItemId !== NO_SELECTED_ITEM_ID) return
		setDeletingItemId(itemId)
		setDeleteError(EMPTY_STRING)
		try {
			const response = await fetch(`${API_URL}/${itemId}`, {
				method: HTTP_DELETE_METHOD,
			})
			if (!response.ok) throw new Error(APP_TEXT.deleteError)
			setItems(currentItems => currentItems.filter(item => item.id !== itemId))
			setResultsStart(currentStart => Math.min(
				currentStart,
				Math.max(FIRST_RESULTS_PAGE, items.length - 1 - RESULTS_PER_PAGE),
			))
			setActiveResultIndex(null)
			setPendingDeleteId(NO_SELECTED_ITEM_ID)
		} catch {
			setDeleteError(APP_TEXT.deleteError)
		} finally {
			setDeletingItemId(NO_SELECTED_ITEM_ID)
		}
	}

	const copyItem = async (item: SearchableItem) => {
		if (copyFeedbackTimerRef.current !== null) {
			window.clearTimeout(copyFeedbackTimerRef.current)
			copyFeedbackTimerRef.current = null
		}
		setCopiedItemId(NO_SELECTED_ITEM_ID)
		setCopyError(EMPTY_STRING)
		try {
			await navigator.clipboard.writeText(item.sentence)
			setCopiedItemId(item.id)
			copyFeedbackTimerRef.current = window.setTimeout(() => {
				setCopiedItemId(NO_SELECTED_ITEM_ID)
				copyFeedbackTimerRef.current = null
			}, COPY_FEEDBACK_DURATION_MS)
		} catch {
			setCopyError(APP_TEXT.copyError)
		}
	}

	if (activeFeature === null) {
		return (
			<main
				ref={appRef}
				className={FEATURE_LAUNCHER_CLASSES.root}
				dir={TEXT_DIRECTION}
			>
				<FeatureLauncher onSelect={setActiveFeature} />
			</main>
		)
	}

	if (activeFeature === APP_FEATURE.waraqa) {
		return (
			<main
				ref={appRef}
				className={FEATURE_LAUNCHER_CLASSES.root}
				dir={TEXT_DIRECTION}
			>
				<WaraqaFeature onBack={() => setActiveFeature(null)} />
				<ScreenCapture />
			</main>
		)
	}

	return (
		<main ref={appRef} className={APP_CLASSES.root} dir={TEXT_DIRECTION}>
			<div className={APP_CLASSES.searchBar}>
				<button
					className={APP_CLASSES.launcherButton}
					type={BUTTON_TYPE}
					aria-label={FEATURE_LAUNCHER_TEXT.back}
					title={FEATURE_LAUNCHER_TEXT.back}
					onClick={() => setActiveFeature(null)}
				>
					<ArrowLeft aria-hidden={DECORATIVE_ICON_HIDDEN} />
				</button>
				<button
				  className={APP_CLASSES.searchButton}
				  type={BUTTON_TYPE}
				  aria-label={mode === 'search' ? APP_TEXT.switchToAdd : APP_TEXT.switchToSearch}
				  title={mode === 'search' ? APP_TEXT.switchToAdd : APP_TEXT.switchToSearch}
				  disabled={addStatus !== ADD_STATUS.idle}
				  onClick={() => {
					setMode(current => current === 'search' ? 'add' : 'search')
					setError(EMPTY_STRING)
					setResultsStart(FIRST_RESULTS_PAGE)
					setActiveResultIndex(null)
					inputRef.current?.focus()
				  }}
				>
				  <img
					src={mode === 'search' ? switchToAdditionMode : switchToSearchMode}
					alt=""
					aria-hidden={DECORATIVE_ICON_HIDDEN}
				  />
				</button>
				<input
				  ref={inputRef}
				  className={APP_CLASSES.searchInput}
				  autoFocus={SEARCH_AUTO_FOCUS}
				  value={query}
				  disabled={addStatus !== ADD_STATUS.idle}
				  onChange={event => handleQueryChange(event.currentTarget.value)}
				  onKeyDown={event => {
					if (
						mode === 'search'
						&& event.key === ARROW_DOWN_KEY
						&& items.length > 0
					) {
						event.preventDefault()
						setActiveResultIndex(resultsStart)
						resultButtonRefs.current.get(resultsStart)?.focus()
					}
					if (event.key === ENTER_KEY && mode === 'add') {
						event.preventDefault()
						void addItem()
					}
				  }}
				  placeholder={mode === 'search' ? APP_TEXT.searchPlaceholder : APP_TEXT.addPlaceholder}
				  aria-label={mode === 'search' ? APP_TEXT.searchInputLabel : APP_TEXT.addInputLabel}
				/>
				{mode === 'add' && addStatus !== ADD_STATUS.idle && (
					<span
						className={addStatus === ADD_STATUS.loading
							? APP_CLASSES.addStatusLoading
							: APP_CLASSES.addStatusSuccess}
						role={STATUS_ROLE}
						aria-live={LIVE_REGION_POLITENESS}
						aria-label={addStatus === ADD_STATUS.loading
							? APP_TEXT.addLoading
							: APP_TEXT.addSuccess}
					>
						{addStatus === ADD_STATUS.loading
							? (
								<LoaderCircle
									className={APP_CLASSES.addStatusIcon}
									size={STATUS_ICON_SIZE}
									aria-hidden={DECORATIVE_ICON_HIDDEN}
								/>
							)
							: (
								<Check
									className={APP_CLASSES.addStatusIcon}
									size={STATUS_ICON_SIZE}
									strokeWidth={SEARCH_ICON_STROKE_WIDTH}
									aria-hidden={DECORATIVE_ICON_HIDDEN}
								/>
							)}
					</span>
				)}
				<img className={APP_CLASSES.logo} src={logo} alt={APP_TEXT.logoAlt} />
				{TAURI_INTERNALS_KEY in window && (
					<button
						className={APP_CLASSES.windowDragHandle}
						type={BUTTON_TYPE}
						aria-label={APP_TEXT.moveWindow}
						title={APP_TEXT.moveWindow}
						onMouseDown={() => {
							void getCurrentWindow().startDragging().catch(cause => {
								console.error(APP_TEXT.windowDragError, cause)
							})
						}}
					>
						<GripVertical
							size={WINDOW_DRAG_ICON_SIZE}
							aria-hidden={DECORATIVE_ICON_HIDDEN}
						/>
					</button>
				)}
			</div>

			{mode === 'add' && error && (
				<p className={APP_CLASSES.errorMessage} role={ALERT_ROLE}>{error}</p>
			)}

			{mode === 'search' && query.trim() && (items.length > 0 || error) && (
				<section className={APP_CLASSES.results} aria-live={LIVE_REGION_POLITENESS}>
				  {error
				    ? <p className={APP_CLASSES.errorMessage} role={ALERT_ROLE}>{error}</p>
				    : (
				      <div className={APP_CLASSES.resultsList}>
				        {visibleItems.map((item, visibleIndex) => {
				          const resultIndex = resultsStart + visibleIndex
				          const rowClassNames: string[] = [APP_CLASSES.resultRow]
				          if (activeResultIndex === resultIndex) {
				            rowClassNames.push(APP_CLASSES.activeResultRow)
				          }
				          if (copiedItemId === item.id) {
				            rowClassNames.push(APP_CLASSES.copiedResultRow)
				          }
				          return (
				            <article
				              className={rowClassNames.join(' ')}
				              key={item.id}
				              onClick={() => void copyItem(item)}
				            >
				              <button
				                ref={element => {
				                  if (element) resultButtonRefs.current.set(resultIndex, element)
				                  else resultButtonRefs.current.delete(resultIndex)
				                }}
				                className={APP_CLASSES.copyButton}
				                type={BUTTON_TYPE}
				                aria-label={item.sentence}
				                tabIndex={activeResultIndex === resultIndex
				                  || (activeResultIndex === null && visibleIndex === 0)
				                  ? 0
				                  : -1}
				                onFocus={() => setActiveResultIndex(resultIndex)}
				                onKeyDown={event => {
				                  if (event.key === ARROW_DOWN_KEY) {
				                    event.preventDefault()
				                    const nextIndex = resultIndex + 1
				                    if (nextIndex >= items.length) return
				                    if (nextIndex >= resultsStart + RESULTS_PER_PAGE) {
				                      setResultsStart(nextIndex - RESULTS_PER_PAGE + 1)
				                    }
				                    setActiveResultIndex(nextIndex)
				                  } else if (event.key === ARROW_UP_KEY) {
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
				                <span className={APP_CLASSES.resultId}>
				                  {String(item.id).padStart(ITEM_ID_PAD_LENGTH, ITEM_ID_PAD_CHARACTER)}
				                </span>
				                <span className={APP_CLASSES.resultSentence}>{item.sentence}</span>
				              </button>
				            {pendingDeleteId === item.id
				              ? (
				                <div
				                  className={APP_CLASSES.deleteConfirmation}
				                  role={GROUP_ROLE}
				                  aria-label={APP_TEXT.confirmDelete}
				                >
				                  <span>{APP_TEXT.confirmDelete}</span>
				                  <button
				                    className={APP_CLASSES.deleteCancelButton}
				                    type={BUTTON_TYPE}
				                    disabled={deletingItemId !== NO_SELECTED_ITEM_ID}
				                    onClick={event => {
				                      event.stopPropagation()
				                      setPendingDeleteId(NO_SELECTED_ITEM_ID)
				                    }}
				                  >
				                    {APP_TEXT.cancelDelete}
				                  </button>
				                  <button
				                    className={APP_CLASSES.deleteConfirmButton}
				                    type={BUTTON_TYPE}
				                    disabled={deletingItemId !== NO_SELECTED_ITEM_ID}
				                    onClick={event => {
				                      event.stopPropagation()
				                      void deleteItem(item.id)
				                    }}
				                  >
				                    {APP_TEXT.confirmDeleteButton}
				                  </button>
				                </div>
				              )
				              : (
				                <button
				                  className={APP_CLASSES.deleteButton}
				                  type={BUTTON_TYPE}
				                  aria-label={APP_TEXT.deleteItem}
				                  title={APP_TEXT.deleteItem}
				                  disabled={deletingItemId !== NO_SELECTED_ITEM_ID}
				                  onClick={event => {
				                    event.stopPropagation()
				                    setPendingDeleteId(item.id)
				                    setDeleteError(EMPTY_STRING)
				                  }}
				                >
				                  <Trash2 size={DELETE_ICON_SIZE} aria-hidden={DECORATIVE_ICON_HIDDEN} />
				                </button>
				              )}
				            </article>
				          )
				        })}
				      </div>
				    )}
				  {deleteError && (
				    <p className={APP_CLASSES.errorMessage} role={ALERT_ROLE}>{deleteError}</p>
				  )}
				  {copyError && (
				    <p className={APP_CLASSES.errorMessage} role={ALERT_ROLE}>{copyError}</p>
				  )}
				  {!error && (resultsStart > 0 || hasMoreResults) && (
				    <div className={APP_CLASSES.resultsNavigation}>
				      {resultsStart > 0 && (
				        <button
				          className={APP_CLASSES.previousResultsButton}
				          type={BUTTON_TYPE}
				          aria-label={APP_TEXT.showPreviousResults}
				          onClick={() => {
				            setActiveResultIndex(null)
				            setResultsStart(currentStart => Math.max(
				              FIRST_RESULTS_PAGE,
				              currentStart - RESULTS_PER_PAGE,
				            ))
				          }}
				        >
				          <ChevronUp
				            size={SEARCH_ICON_SIZE}
				            strokeWidth={SEARCH_ICON_STROKE_WIDTH}
				            aria-hidden={DECORATIVE_ICON_HIDDEN}
				          />
				        </button>
				      )}
				      {hasMoreResults && (
				        <button
				          className={APP_CLASSES.moreResultsButton}
				          type={BUTTON_TYPE}
				          aria-label={APP_TEXT.showMoreResults}
				          onClick={() => {
				            setActiveResultIndex(null)
				            setResultsStart(currentStart => Math.min(
				              currentStart + RESULTS_PER_PAGE,
				              Math.max(FIRST_RESULTS_PAGE, items.length - RESULTS_PER_PAGE),
				            ))
				          }}
				        >
				          <ChevronDown
				            size={SEARCH_ICON_SIZE}
				            strokeWidth={SEARCH_ICON_STROKE_WIDTH}
				            aria-hidden={DECORATIVE_ICON_HIDDEN}
				          />
				        </button>
				      )}
				    </div>
				  )}
				</section>
			)}
		</main>
	)
}

export default App
