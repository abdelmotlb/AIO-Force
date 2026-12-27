import { ScanLine, Search } from 'lucide-react'
import logo from '../assets/logo.png'
import {
	APP_FEATURE,
	APP_TITLE,
	BUTTON_TYPE,
	DECORATIVE_ICON_HIDDEN,
	EMPTY_STRING,
	FEATURE_LAUNCHER_CLASSES,
	FEATURE_LAUNCHER_TEXT,
	FEATURE_LAUNCHER_TITLE_ID,
	FEATURE_TITLES,
	type AppFeature,
} from '../constants'

type FeatureLauncherProps = {
	onSelect: (feature: AppFeature) => void
}

function FeatureLauncher({ onSelect }: FeatureLauncherProps) {
	return (
		<section
			className={FEATURE_LAUNCHER_CLASSES.launcher}
			aria-labelledby={FEATURE_LAUNCHER_TITLE_ID}
		>
			<header className={FEATURE_LAUNCHER_CLASSES.header}>
				<img
					className={FEATURE_LAUNCHER_CLASSES.logo}
					src={logo}
					alt={EMPTY_STRING}
					aria-hidden={DECORATIVE_ICON_HIDDEN}
				/>
				<div>
					<h1 id={FEATURE_LAUNCHER_TITLE_ID} className={FEATURE_LAUNCHER_CLASSES.title}>
						{APP_TITLE}
					</h1>
					<p className={FEATURE_LAUNCHER_CLASSES.description}>
						{FEATURE_LAUNCHER_TEXT.description}
					</p>
				</div>
			</header>
			<h2 className={FEATURE_LAUNCHER_CLASSES.title}>
				{FEATURE_LAUNCHER_TEXT.title}
			</h2>
			<div className={FEATURE_LAUNCHER_CLASSES.options}>
				<button
					className={FEATURE_LAUNCHER_CLASSES.option}
					type={BUTTON_TYPE}
					onClick={() => onSelect(APP_FEATURE.search)}
				>
					<Search
						className={FEATURE_LAUNCHER_CLASSES.optionIcon}
						aria-hidden={DECORATIVE_ICON_HIDDEN}
					/>
					<span className={FEATURE_LAUNCHER_CLASSES.optionCopy}>
						<strong className={FEATURE_LAUNCHER_CLASSES.optionTitle}>
							{FEATURE_TITLES[APP_FEATURE.search]}
						</strong>
						<span className={FEATURE_LAUNCHER_CLASSES.optionDescription}>
							{FEATURE_LAUNCHER_TEXT.searchDescription}
						</span>
					</span>
				</button>
				<button
					className={FEATURE_LAUNCHER_CLASSES.option}
					type={BUTTON_TYPE}
					onClick={() => onSelect(APP_FEATURE.waraqa)}
				>
					<ScanLine
						className={FEATURE_LAUNCHER_CLASSES.optionIcon}
						aria-hidden={DECORATIVE_ICON_HIDDEN}
					/>
					<span className={FEATURE_LAUNCHER_CLASSES.optionCopy}>
						<strong className={FEATURE_LAUNCHER_CLASSES.optionTitle}>
							{FEATURE_TITLES[APP_FEATURE.waraqa]}
						</strong>
						<span className={FEATURE_LAUNCHER_CLASSES.optionDescription}>
							{FEATURE_LAUNCHER_TEXT.waraqaDescription}
						</span>
					</span>
				</button>
			</div>
		</section>
	)
}

export default FeatureLauncher
