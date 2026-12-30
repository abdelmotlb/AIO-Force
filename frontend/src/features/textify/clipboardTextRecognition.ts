import { invoke } from '@tauri-apps/api/core'
import {
	CANVAS_CONTEXT_2D,
	EMPTY_STRING,
	PNG_IMAGE_FORMAT,
} from '../../constants'
import { recognizeTextifyImage } from './api'
import {
	TEXTIFY_CANVAS_START_COORDINATE,
	TEXTIFY_CLIPBOARD_RGBA_CHANNELS,
	TEXTIFY_OCR_CLIPBOARD_FRAME_ERROR,
	TEXTIFY_OCR_IMAGE_CANVAS_ERROR,
	TEXTIFY_OCR_IMAGE_ENCODING_ERROR,
	TEXTIFY_READ_CLIPBOARD_IMAGE_COMMAND,
	TEXTIFY_RESULT_ARABIC_TASHKEEL_PATTERN,
	TEXTIFY_RESULT_LITERAL_NEWLINE,
	TEXTIFY_RESULT_TEXT_SPACE,
} from './constants'

type TextifyClipboardImageFrame = {
	width: number
	height: number
	rgbaBase64: string
}

async function clipboardFrameToPng(frame: TextifyClipboardImageFrame): Promise<Blob> {
	const binary = atob(frame.rgbaBase64)
	const expectedLength = frame.width * frame.height * TEXTIFY_CLIPBOARD_RGBA_CHANNELS
	if (
		frame.width <= TEXTIFY_CANVAS_START_COORDINATE
		|| frame.height <= TEXTIFY_CANVAS_START_COORDINATE
		|| binary.length !== expectedLength
	) {
		throw new Error(TEXTIFY_OCR_CLIPBOARD_FRAME_ERROR)
	}

	const pixels = new Uint8ClampedArray(expectedLength)
	for (let index = TEXTIFY_CANVAS_START_COORDINATE; index < expectedLength; index += 1) {
		pixels[index] = binary.charCodeAt(index)
	}

	const canvas = document.createElement('canvas')
	canvas.width = frame.width
	canvas.height = frame.height
	const context = canvas.getContext(CANVAS_CONTEXT_2D)
	if (!context) throw new Error(TEXTIFY_OCR_IMAGE_CANVAS_ERROR)
	context.putImageData(
		new ImageData(pixels, frame.width, frame.height),
		TEXTIFY_CANVAS_START_COORDINATE,
		TEXTIFY_CANVAS_START_COORDINATE,
	)
	return new Promise<Blob>((resolve, reject) => {
		canvas.toBlob(blob => {
			if (blob) resolve(blob)
			else reject(new Error(TEXTIFY_OCR_IMAGE_ENCODING_ERROR))
		}, PNG_IMAGE_FORMAT)
	})
}

async function readTextifyClipboardImage(): Promise<Blob> {
	const frame = await invoke<TextifyClipboardImageFrame>(
		TEXTIFY_READ_CLIPBOARD_IMAGE_COMMAND,
	)
	return clipboardFrameToPng(frame)
}

export async function recognizeTextifyClipboardImage(): Promise<string> {
	const image = await readTextifyClipboardImage()
	return recognizeTextifyImage(image)
}

export function postProcessRecognizedText(text: string): string {
	return text
		.replaceAll(TEXTIFY_RESULT_LITERAL_NEWLINE, TEXTIFY_RESULT_TEXT_SPACE)
		.replace(TEXTIFY_RESULT_ARABIC_TASHKEEL_PATTERN, EMPTY_STRING)
}
