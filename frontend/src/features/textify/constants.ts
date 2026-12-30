import { API_BASE_URL } from '../../constants'

export const TEXTIFY_CLASSES = {
	feature: 'textify-feature',
	header: 'textify-feature-header',
	shortcutHint: 'textify-shortcut-hint',
	loadingIndicator: 'textify-loading-indicator',
	resultWindow: 'textify-result-window',
	resultLoading: 'textify-result-loading',
	resultHeader: 'textify-result-header',
	resultDragHandle: 'textify-result-drag-handle',
	resultCloseButton: 'textify-result-close-button',
	resultTextarea: 'textify-result-textarea',
	resultActions: 'textify-result-actions',
	resultCopyButton: 'textify-result-copy-button',
	resultError: 'textify-result-error',
} as const

export const TEXTIFY_OCR_API_PATH = '/api/textify/ocr'
export const TEXTIFY_OCR_API_URL = `${API_BASE_URL}${TEXTIFY_OCR_API_PATH}`
export const TEXTIFY_OCR_FILE_FIELD = 'file'
export const TEXTIFY_OCR_FILE_NAME = 'clipboard-image.png'
export const TEXTIFY_OCR_MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024
export const TEXTIFY_OCR_SUCCESS_FIELD = 'success'
export const TEXTIFY_OCR_TEXT_FIELD = 'text'
export const TEXTIFY_OCR_CLIPBOARD_FRAME_ERROR = 'The clipboard image data is invalid.'
export const TEXTIFY_OCR_IMAGE_CANVAS_ERROR = 'Unable to prepare the clipboard image for OCR.'
export const TEXTIFY_OCR_IMAGE_ENCODING_ERROR = 'Unable to encode the clipboard image for OCR.'
export const TEXTIFY_OCR_SERVICE_REQUEST_ERROR = 'The OCR service request failed.'
export const TEXTIFY_OCR_IMAGE_SIZE_ERROR = 'The clipboard image exceeds the OCR service size limit.'
export const TEXTIFY_OCR_RESPONSE_ERROR = 'The OCR service returned an invalid response.'
export const TEXTIFY_OCR_SHORTCUT_LISTENER_ERROR = 'Failed to register the Textify shortcut listener.'

export const TEXTIFY_OCR_REQUEST_EVENT = 'textify-ocr-requested'
export const TEXTIFY_READ_CLIPBOARD_IMAGE_COMMAND = 'read_textify_clipboard_image'
export const TEXTIFY_LOADING_INDICATOR_COMMAND = 'set_textify_loading_indicator'
export const TEXTIFY_WINDOW_QUERY = 'window'
export const TEXTIFY_LOADING_WINDOW_VALUE = 'textify-loading'
export const TEXTIFY_LOADING_WINDOW_LABEL = 'textify-loading'
export const TEXTIFY_RESULT_WINDOW_VALUE = 'textify-result'
export const TEXTIFY_RESULT_WINDOW_LABEL = 'textify-result'
export const TEXTIFY_RESULT_UPDATE_EVENT = 'textify-result-updated'
export const TEXTIFY_RESULT_WINDOW_ERROR = 'Failed to update the Textify result window.'
export const TEXTIFY_RESULT_WINDOW_NOT_FOUND_ERROR = 'The Textify result window was not found.'
export const TEXTIFY_RESULT_STATUS = {
	loading: 'loading',
	success: 'success',
	error: 'error',
} as const

export type TextifyResultUpdate =
	| { status: typeof TEXTIFY_RESULT_STATUS.loading }
	| { status: typeof TEXTIFY_RESULT_STATUS.success; text: string }
	| { status: typeof TEXTIFY_RESULT_STATUS.error; message: string }

export const TEXTIFY_RESULT_WINDOW_TITLE = 'نتيجة التعرف الضوئي'
export const TEXTIFY_RESULT_LOADING_LABEL = 'جارٍ التعرف على النص...'
export const TEXTIFY_RESULT_TEXTAREA_LABEL = 'النص المستخرج'
export const TEXTIFY_RESULT_COPY_AND_CLOSE_TEXT = 'نسخ وإغلاق'
export const TEXTIFY_RESULT_SHORTCUT_HINT = 'Ctrl+Enter'
export const TEXTIFY_RESULT_MOVE_LABEL = 'تحريك النافذة'
export const TEXTIFY_RESULT_CLOSE_LABEL = 'إغلاق نافذة النص المستخرج'
export const TEXTIFY_RESULT_COPY_ERROR = 'تعذر نسخ النص المستخرج.'
export const TEXTIFY_RESULT_CLOSE_ERROR = 'تم نسخ النص لكن تعذر إغلاق النافذة.'
export const TEXTIFY_RESULT_FAILURE_TEXT = 'تعذر معالجة النص المستخرج.'
export const TEXTIFY_RESULT_LITERAL_NEWLINE = '\\n'
export const TEXTIFY_RESULT_TEXT_SPACE = ' '
export const TEXTIFY_RESULT_SELECTION_MARKER = 'بشأن'
export const TEXTIFY_RESULT_ARABIC_TASHKEEL_PATTERN = /[\u064B-\u0652\u0670]/g
export const TEXTIFY_RESULT_ICON_SIZE = 20
export const TEXTIFY_RESULT_LOADING_ICON_SIZE = 32
export const TEXTIFY_RESULT_WINDOW_WIDTH_FRACTION = 0.5
export const TEXTIFY_RESULT_WINDOW_DEFAULT_HEIGHT = 360
export const TEXTIFY_RESULT_WINDOW_MIN_WIDTH = 320
export const TEXTIFY_RESULT_MONITOR_NOT_FOUND_ERROR =
	'Unable to determine the display for the Textify result window.'
export const TEXTIFY_KEY_DOWN_EVENT = 'keydown'

export const TEXTIFY_CANVAS_START_COORDINATE = 0
export const TEXTIFY_CLIPBOARD_RGBA_CHANNELS = 4
export const TEXTIFY_LOADING_ICON_SIZE = 28
export const TEXTIFY_LOADING_INDICATOR_ACCESSIBLE_LABEL =
	'Textify is processing the clipboard image.'
export const TEXTIFY_LOADING_INDICATOR_CLASS = TEXTIFY_CLASSES.loadingIndicator
