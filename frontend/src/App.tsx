import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { LogicalSize } from '@tauri-apps/api/dpi'
import logo from './assets/logo.png'
import FeatureLauncher from './components/FeatureLauncher'
import { createFeatureWindowIcon } from './featureWindowIcon'
import SearchFeature from './features/search/SearchFeature'
import TextifyFeature from './features/textify/TextifyFeature'
import TextifyShortcut from './features/textify/TextifyShortcut'
import {
	APP_FEATURE,
	APP_TEXT,
	APP_TITLE,
	EMPTY_STRING,
	type AppFeature,
	FEATURE_LAUNCHER_CLASSES,
	FEATURE_TITLES,
	MAX_WINDOW_HEIGHT,
	TAURI_INTERNALS_KEY,
	TEXT_DIRECTION,
	WINDOW_SIZE_SEPARATOR,
} from './constants'
import { SEARCH_CLASSES } from './features/search/constants'
import './App.css'

function App() {
	const [activeFeature, setActiveFeature] = useState<AppFeature | null>(null)
	const appRef = useRef<HTMLElement>(null)

	useLayoutEffect(() => {
		const appElement = appRef.current
		if (!appElement || !(TAURI_INTERNALS_KEY in window)) return

		const tauriWindow = getCurrentWindow()
		let lastSize = EMPTY_STRING
		const resizeWindowToContent = () => {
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
		const observer = new ResizeObserver(resizeWindowToContent)
		observer.observe(appElement)
		resizeWindowToContent()
		return () => {
			observer.disconnect()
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

	const isSearchActive = activeFeature === APP_FEATURE.search

	return (
		<main
			ref={appRef}
			className={isSearchActive ? SEARCH_CLASSES.root : FEATURE_LAUNCHER_CLASSES.root}
			dir={TEXT_DIRECTION}
		>
			{activeFeature === null && <FeatureLauncher onSelect={setActiveFeature} />}
			{activeFeature === APP_FEATURE.textify && (
				<>
					<TextifyFeature onBack={() => setActiveFeature(null)} />
					<TextifyShortcut />
				</>
			)}
			<SearchFeature
				active={isSearchActive}
				onBack={() => setActiveFeature(null)}
			/>
		</main>
	)
}

export default App
