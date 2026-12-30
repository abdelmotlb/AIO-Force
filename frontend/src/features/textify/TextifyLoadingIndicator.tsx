import { LoaderCircle } from 'lucide-react'
import {
	DECORATIVE_ICON_HIDDEN,
	ICON_STROKE_WIDTH,
	STATUS_ROLE,
} from '../../constants'
import {
	TEXTIFY_LOADING_INDICATOR_ACCESSIBLE_LABEL,
	TEXTIFY_LOADING_INDICATOR_CLASS,
	TEXTIFY_LOADING_ICON_SIZE,
} from './constants'
import './Textify.css'

function TextifyLoadingIndicator() {
	return (
		<div
			className={TEXTIFY_LOADING_INDICATOR_CLASS}
			role={STATUS_ROLE}
			aria-label={TEXTIFY_LOADING_INDICATOR_ACCESSIBLE_LABEL}
		>
			<LoaderCircle
				size={TEXTIFY_LOADING_ICON_SIZE}
				strokeWidth={ICON_STROKE_WIDTH}
				aria-hidden={DECORATIVE_ICON_HIDDEN}
			/>
		</div>
	)
}

export default TextifyLoadingIndicator
