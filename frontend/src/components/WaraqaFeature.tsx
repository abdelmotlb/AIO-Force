import { ArrowLeft, ScanLine } from 'lucide-react'
import {
	BUTTON_TYPE,
	DECORATIVE_ICON_HIDDEN,
	FEATURE_LAUNCHER_CLASSES,
	FEATURE_LAUNCHER_TEXT,
	FEATURE_TITLES,
	APP_FEATURE,
	TEXT_DIRECTION,
} from '../constants'

type WaraqaFeatureProps = {
	onBack: () => void
}

function WaraqaFeature({ onBack }: WaraqaFeatureProps) {
	return (
		<section className={FEATURE_LAUNCHER_CLASSES.waraqa} dir={TEXT_DIRECTION}>
			<header className={FEATURE_LAUNCHER_CLASSES.waraqaHeader}>
				<button
					className={FEATURE_LAUNCHER_CLASSES.backButton}
					type={BUTTON_TYPE}
					aria-label={FEATURE_LAUNCHER_TEXT.back}
					title={FEATURE_LAUNCHER_TEXT.back}
					onClick={onBack}
				>
					<ArrowLeft aria-hidden={DECORATIVE_ICON_HIDDEN} />
				</button>
				<ScanLine aria-hidden={DECORATIVE_ICON_HIDDEN} />
				<h1 className={FEATURE_LAUNCHER_CLASSES.title}>
					{FEATURE_TITLES[APP_FEATURE.waraqa]}
				</h1>
			</header>
			<p className={FEATURE_LAUNCHER_CLASSES.description}>
				{FEATURE_LAUNCHER_TEXT.waraqaDescription}
			</p>
			<p className={FEATURE_LAUNCHER_CLASSES.captureShortcut}>
				{FEATURE_LAUNCHER_TEXT.captureShortcut}
			</p>
		</section>
	)
}

export default WaraqaFeature
