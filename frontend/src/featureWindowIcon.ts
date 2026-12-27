import {
	APP_TEXT,
	FEATURE_ICON_BADGE_BACKGROUND,
	FEATURE_ICON_BADGE_BORDER,
	FEATURE_ICON_BADGE_CENTER_X,
	FEATURE_ICON_BADGE_CENTER_Y,
	FEATURE_ICON_BADGE_END_ANGLE,
	FEATURE_ICON_BADGE_FONT,
	FEATURE_ICON_BADGE_FOREGROUND,
	FEATURE_ICON_BADGE_RADIUS,
	FEATURE_ICON_BADGE_START_ANGLE,
	FEATURE_ICON_BADGE_TEXT_OFFSET_Y,
	FEATURE_ICON_CONTEXT_ERROR,
	FEATURE_ICON_ENCODING_ERROR,
	FEATURE_ICON_SIZE,
	FEATURE_ICON_TEXT_ALIGN,
	FEATURE_ICON_TEXT_BASELINE,
	FEATURE_ICON_BADGE_TEXT,
	FEATURE_ICON_BADGE_TEXT_OFFSET_X,
	FEATURE_ICON_BADGE_TEXT_X,
	FEATURE_ICON_BADGE_TEXT_Y,
	FEATURE_ICON_BADGE_INNER_RADIUS,
	FEATURE_ICON_IMAGE_SCALE,
	FEATURE_ICON_TEXT_POSITION,
	CANVAS_CONTEXT_2D,
	PNG_IMAGE_FORMAT,
	type AppFeature,
} from './constants'

export async function createFeatureWindowIcon(
	logoUrl: string,
	feature: AppFeature | null,
): Promise<Uint8Array> {
	if (feature === null) {
		const response = await fetch(logoUrl)
		if (!response.ok) throw new Error(APP_TEXT.windowIconLoadError)
		return new Uint8Array(await response.arrayBuffer())
	}

	const image = new Image()
	image.src = logoUrl
	await image.decode()

	const canvas = document.createElement('canvas')
	canvas.width = FEATURE_ICON_SIZE
	canvas.height = FEATURE_ICON_SIZE
	const context = canvas.getContext(CANVAS_CONTEXT_2D)
	if (!context) throw new Error(FEATURE_ICON_CONTEXT_ERROR)

	context.drawImage(
		image,
		FEATURE_ICON_TEXT_POSITION,
		FEATURE_ICON_TEXT_POSITION,
		FEATURE_ICON_IMAGE_SCALE,
		FEATURE_ICON_IMAGE_SCALE,
	)
	context.beginPath()
	context.arc(
		FEATURE_ICON_BADGE_CENTER_X,
		FEATURE_ICON_BADGE_CENTER_Y,
		FEATURE_ICON_BADGE_RADIUS,
		FEATURE_ICON_BADGE_START_ANGLE,
		FEATURE_ICON_BADGE_END_ANGLE,
	)
	context.fillStyle = FEATURE_ICON_BADGE_BORDER
	context.fill()
	context.beginPath()
	context.arc(
		FEATURE_ICON_BADGE_CENTER_X,
		FEATURE_ICON_BADGE_CENTER_Y,
		FEATURE_ICON_BADGE_INNER_RADIUS,
		FEATURE_ICON_BADGE_START_ANGLE,
		FEATURE_ICON_BADGE_END_ANGLE,
	)
	context.fillStyle = FEATURE_ICON_BADGE_BACKGROUND
	context.fill()
	context.fillStyle = FEATURE_ICON_BADGE_FOREGROUND
	context.font = FEATURE_ICON_BADGE_FONT
	context.textAlign = FEATURE_ICON_TEXT_ALIGN
	context.textBaseline = FEATURE_ICON_TEXT_BASELINE
	context.fillText(
		FEATURE_ICON_BADGE_TEXT[feature],
		FEATURE_ICON_BADGE_TEXT_X + FEATURE_ICON_BADGE_TEXT_OFFSET_X,
		FEATURE_ICON_BADGE_TEXT_Y + FEATURE_ICON_BADGE_TEXT_OFFSET_Y,
	)

	const iconBlob = await new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(blob => {
			if (blob) resolve(blob)
			else reject(new Error(FEATURE_ICON_ENCODING_ERROR))
		}, PNG_IMAGE_FORMAT)
	})
	return new Uint8Array(await iconBlob.arrayBuffer())
}
