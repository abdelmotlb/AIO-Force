import { LoaderCircle } from 'lucide-react'
import {
	CAPTURE_CURSOR_LOADING_CLASS,
	DECORATIVE_ICON_HIDDEN,
	LOADING_INDICATOR_ICON_SIZE,
	SCREEN_CAPTURE_LOADING_TEXT,
	SEARCH_ICON_STROKE_WIDTH,
	STATUS_ROLE,
} from '../constants'

function CursorLoadingIndicator() {
	return (
		<div
			className={CAPTURE_CURSOR_LOADING_CLASS}
			role={STATUS_ROLE}
			aria-label={SCREEN_CAPTURE_LOADING_TEXT}
		>
			<LoaderCircle
				size={LOADING_INDICATOR_ICON_SIZE}
				strokeWidth={SEARCH_ICON_STROKE_WIDTH}
				aria-hidden={DECORATIVE_ICON_HIDDEN}
			/>
		</div>
	)
}

export default CursorLoadingIndicator
