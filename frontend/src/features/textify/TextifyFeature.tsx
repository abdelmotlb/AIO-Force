import { ArrowLeft, ScanLine } from 'lucide-react'
import {
	BUTTON_TYPE,
	DECORATIVE_ICON_HIDDEN,
	FEATURE_LAUNCHER_CLASSES,
	FEATURE_LAUNCHER_TEXT,
	FEATURE_TITLES,
	APP_FEATURE,
	TEXT_DIRECTION,
} from '../../constants'
import { TEXTIFY_CLASSES } from './constants'
import './Textify.css'

type TextifyFeatureProps = {
	onBack: () => void
}

function TextifyFeature({ onBack }: TextifyFeatureProps) {
	return (
		<section className={TEXTIFY_CLASSES.feature} dir={TEXT_DIRECTION}>
			<header className={TEXTIFY_CLASSES.header}>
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
					{FEATURE_TITLES[APP_FEATURE.textify]}
				</h1>
			</header>
			<p className={FEATURE_LAUNCHER_CLASSES.description}>
				{FEATURE_LAUNCHER_TEXT.textifyDescription}
			</p>
			<p className={TEXTIFY_CLASSES.shortcutHint}>
				{FEATURE_LAUNCHER_TEXT.textifyShortcutHint}
			</p>
		</section>
	)
}

export default TextifyFeature
