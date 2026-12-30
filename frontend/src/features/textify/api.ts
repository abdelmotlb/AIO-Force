import { HTTP_POST_METHOD } from '../../constants'
import {
	TEXTIFY_OCR_API_URL,
	TEXTIFY_OCR_FILE_FIELD,
	TEXTIFY_OCR_FILE_NAME,
	TEXTIFY_OCR_IMAGE_SIZE_ERROR,
	TEXTIFY_OCR_MAX_FILE_SIZE_BYTES,
	TEXTIFY_OCR_RESPONSE_ERROR,
	TEXTIFY_OCR_SERVICE_REQUEST_ERROR,
	TEXTIFY_OCR_SUCCESS_FIELD,
	TEXTIFY_OCR_TEXT_FIELD,
} from './constants'

function getRecognizedText(response: unknown): string {
	if (
		typeof response !== 'object'
		|| response === null
		|| !(TEXTIFY_OCR_SUCCESS_FIELD in response)
		|| response[TEXTIFY_OCR_SUCCESS_FIELD] !== true
		|| !(TEXTIFY_OCR_TEXT_FIELD in response)
		|| typeof response[TEXTIFY_OCR_TEXT_FIELD] !== 'string'
	) {
		throw new Error(TEXTIFY_OCR_RESPONSE_ERROR)
	}
	return response[TEXTIFY_OCR_TEXT_FIELD]
}

export async function recognizeTextifyImage(image: Blob): Promise<string> {
	if (image.size > TEXTIFY_OCR_MAX_FILE_SIZE_BYTES) {
		throw new Error(TEXTIFY_OCR_IMAGE_SIZE_ERROR)
	}

	const formData = new FormData()
	formData.append(TEXTIFY_OCR_FILE_FIELD, image, TEXTIFY_OCR_FILE_NAME)
	const response = await fetch(TEXTIFY_OCR_API_URL, {
		method: HTTP_POST_METHOD,
		body: formData,
	})
	if (!response.ok) throw new Error(TEXTIFY_OCR_SERVICE_REQUEST_ERROR)

	return getRecognizedText(await response.json())
}
