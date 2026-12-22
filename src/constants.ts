export type SearchableItem = { id: number; sentence: string }

export const API_URL = import.meta.env.VITE_API_URL

export const APP_TEXT = {
  searchButtonLabel: 'Search',
  switchToAdd: 'Switch to add mode',
  switchToSearch: 'Switch to search mode',
  moveWindow: 'Move window',
  addPlaceholder: 'أدخل جملة ثم اضغط Enter لإضافتها...',
  addLoading: 'جارٍ إضافة الجملة...',
  addSuccess: 'تمت إضافة الجملة بنجاح',
  searchInputLabel: 'ابحث في الجمل',
  addInputLabel: 'Sentence to add',
  searchPlaceholder: 'اكتب للبحث...',
  logoAlt: 'شعار AIO Force',
  showMoreResults: 'عرض النتائج التالية',
  showPreviousResults: 'عرض النتائج السابقة',
  copyError: 'تعذر نسخ الجملة.',
  connectionError: 'تعذر الاتصال بالخادم. تأكد من تشغيل الواجهة الخلفية.',
  globalShortcutListenerError: 'Failed to listen for the global shortcut event.',
  windowIconLoadError: 'Failed to load the app logo for its window icon.',
  windowIconError: 'Failed to set the app window icon.',
  windowDragError: 'Failed to move the app window.',
  deleteError: 'تعذر حذف الجملة.',
  deleteItem: 'حذف هذه الجملة',
  confirmDelete: 'حذف الجملة؟',
  confirmDeleteButton: 'حذف',
  cancelDelete: 'إلغاء',
  loadError: 'تعذر تحميل النتائج',
  windowResizeError: 'Failed to resize the app window.',
} as const

export const APP_CLASSES = {
  root: 'search-app',
  searchBar: 'search-bar',
  searchButton: 'search-button',
  searchInput: 'search-input',
  windowDragHandle: 'window-drag-handle',
  logo: 'brand-logo',
  results: 'search-results',
  resultsList: 'results-list',
  resultRow: 'result-row',
  activeResultRow: 'result-row-active',
  copiedResultRow: 'result-row-copied',
  copyButton: 'copy-button',
  resultId: 'result-id',
  resultSentence: 'result-sentence',
  deleteButton: 'delete-button',
  deleteConfirmation: 'delete-confirmation',
  deleteCancelButton: 'delete-cancel-button',
  deleteConfirmButton: 'delete-confirm-button',
  errorMessage: 'error-message',
  moreResultsButton: 'more-results-button',
  previousResultsButton: 'previous-results-button',
  resultsNavigation: 'results-navigation',
  addStatusLoading: 'add-status-loading',
  addStatusSuccess: 'add-status-success',
  addStatusIcon: 'add-status-icon',
} as const

export const ADD_STATUS = {
  idle: 'idle',
  loading: 'loading',
  success: 'success',
} as const

export type AddStatus = typeof ADD_STATUS[keyof typeof ADD_STATUS]

export const EMPTY_STRING = ''
export const EMPTY_SEARCH_RESULTS: SearchableItem[] = []
export const SEARCH_QUERY_PARAM = 'q'
export const GLOBAL_SHORTCUT_EVENT = 'focus-search-input'
export const TAURI_INTERNALS_KEY = '__TAURI_INTERNALS__'
export const ABORT_ERROR_NAME = 'AbortError'
export const SEARCH_DEBOUNCE_MS = 120
export const MAX_WINDOW_HEIGHT = 680
export const SEARCH_ICON_SIZE = 21
export const SEARCH_ICON_STROKE_WIDTH = 2
export const WINDOW_DRAG_ICON_SIZE = 18
export const STATUS_ICON_SIZE = 18
export const LOADING_INDICATOR_ICON_SIZE = 28
export const DELETE_ICON_SIZE = 14
export const COPY_FEEDBACK_DURATION_MS = 250
export const ADD_SUCCESS_DURATION_MS = 3000
export const CURSOR_LOADING_WINDOW_QUERY = 'window'
export const CURSOR_LOADING_WINDOW_VALUE = 'cursor-loading'
export const CURSOR_LOADING_WINDOW_LABEL = 'cursor-loading'
export const CAPTURE_SCREEN_EVENT = 'capture-screen-requested'
export const CAPTURE_RESIZE_PAUSE_EVENT = 'screen-capture-started'
export const CAPTURE_RESIZE_RESUME_EVENT = 'screen-capture-ended'
export const CAPTURE_FRAME_COMMAND = 'capture_screen'
export const RESTORE_CAPTURE_COMMAND = 'restore_capture_window'
export const LOADING_INDICATOR_COMMAND = 'set_loading_indicator'
export const OCR_API_URL = 'http://127.0.0.1:5051/ocr'
export const OCR_FILE_FIELD = 'file'
export const OCR_FILE_NAME = 'capture.png'
export const OCR_FAILURE_TEXT = 'unexpected error'
export const OCR_MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024
export const OCR_SUCCESS_FIELD = 'success'
export const OCR_TEXT_FIELD = 'text'
export const OCR_CONTENT_TYPE = 'image/png'
export const CANVAS_CONTEXT_2D = '2d'
export const PNG_DATA_URL_PREFIX = 'data:image/png;base64,'
export const CAPTURE_OVERLAY_ROLE = 'application'
export const CAPTURE_STATUS_ROLE = 'status'
export const CAPTURE_ALERT_ROLE = 'alert'
export const CAPTURE_CURSOR_CLASS = 'capture-crosshair'
export const CAPTURE_SOURCE_IMAGE_ALT = ''
export const CAPTURE_IMAGE_DRAG_DISABLED = false
export const CAPTURE_MIN_REGION_SIZE = 2
export const CAPTURE_RGBA_CHANNELS = 4
export const CAPTURE_MIN_BOUND = 0
export const CAPTURE_MOUSE_LEFT_BUTTON = 0
export const CAPTURE_IMAGE_START_PIXEL = 0
export const CAPTURE_EMPTY_SELECTION: null = null
export const CURSOR_LOADING_WINDOW_SIZE = 44
export const CURSOR_LOADING_WINDOW_PADDING = 4
export const CURSOR_LOADING_WINDOW_OFFSET = 20
export const CURSOR_LOADING_POLL_INTERVAL_MS = 45
export const CURSOR_LOADING_ANIMATION_DURATION = '900ms'
export const ENTER_KEY = 'Enter'
export const ESCAPE_KEY = 'Escape'
export const KEY_DOWN_EVENT = 'keydown'
export const ARROW_DOWN_KEY = 'ArrowDown'
export const ARROW_UP_KEY = 'ArrowUp'
export const HTTP_DELETE_METHOD = 'DELETE'
export const HTTP_POST_METHOD = 'POST'
export const BASE64_RADIX = 2
export const PNG_IMAGE_FORMAT = 'image/png'
export const SCREEN_CAPTURE_EVENT_ERROR = 'Failed to listen for the screen capture shortcut.'
export const SCREEN_CAPTURE_ERROR = 'The screen capture failed.'
export const SCREEN_CAPTURE_RESTORE_ERROR = 'Failed to restore the window after screen capture.'
export const SCREEN_CAPTURE_IMAGE_ERROR = 'The selected screen area could not be encoded.'
export const SCREEN_CAPTURE_SIZE_ERROR = 'The selected area exceeds the OCR service size limit.'
export const SCREEN_CAPTURE_OCR_ERROR = 'The OCR service request failed.'
export const SCREEN_CAPTURE_RESPONSE_ERROR = 'The OCR service returned an invalid response.'
export const SCREEN_CAPTURE_CLIPBOARD_ERROR = 'Failed to write the OCR result to the clipboard.'
export const SCREEN_CAPTURE_FAILURE_CLIPBOARD_ERROR = 'Failed to copy the screen capture error to the clipboard.'
export const SCREEN_CAPTURE_LOADING_ERROR = 'Failed to update the cursor loading indicator.'
export const SCREEN_CAPTURE_LISTENER_ERROR = 'Failed to register the screen capture listener.'
export const SCREEN_CAPTURE_CANCEL_ERROR = 'Failed to cancel screen capture.'
export const SCREEN_CAPTURE_CAPTURE_ERROR = 'Failed to capture and process the selected screen area.'
export const SCREEN_CAPTURE_FRAME_ERROR = 'The captured display image is incomplete.'
export const SCREEN_CAPTURE_FRAME_CONTEXT_ERROR = 'The captured display image could not be decoded.'
export const SCREEN_CAPTURE_CROP_CONTEXT_ERROR = 'The selected area could not be cropped.'
export const SCREEN_CAPTURE_DECODE_ERROR = 'The captured display image could not be loaded.'
export const SCREEN_CAPTURE_LOAD_TEXT = 'Choose an area'
export const SCREEN_CAPTURE_CANCEL_TEXT = 'Cancel'
export const SCREEN_CAPTURE_SELECTION_HINT = 'Drag to select · Esc to cancel'
export const SCREEN_CAPTURE_LOADING_TEXT = 'Processing selected area'
export const CAPTURE_CURSOR_LOADING_CLASS = 'cursor-loading-indicator'
export const CAPTURE_SELECTION_OVERLAY_CLASS = 'selection-overlay'
export const CAPTURE_SELECTION_IMAGE_CLASS = 'desktop-image'
export const CAPTURE_SELECTION_SHADE_CLASS = 'selection-shade'
export const CAPTURE_SELECTION_SHADE_FULL_CLASS = 'selection-shade-full'
export const CAPTURE_SELECTION_SHADE_TOP_CLASS = 'selection-shade-top'
export const CAPTURE_SELECTION_SHADE_LEFT_CLASS = 'selection-shade-left'
export const CAPTURE_SELECTION_SHADE_RIGHT_CLASS = 'selection-shade-right'
export const CAPTURE_SELECTION_SHADE_BOTTOM_CLASS = 'selection-shade-bottom'
export const CAPTURE_SELECTION_BOX_CLASS = 'selection-box'
export const CAPTURE_SELECTION_TOOLBAR_CLASS = 'selection-toolbar'
export const CAPTURE_CANCEL_BUTTON_CLASS = 'cancel-button'
export const NO_SELECTED_ITEM_ID: number | null = null
export const ITEM_ID_PAD_LENGTH = 3
export const ITEM_ID_PAD_CHARACTER = '0'
export const WINDOW_SIZE_SEPARATOR = 'x'
export const FIRST_RESULTS_PAGE = 0
export const RESULTS_PER_PAGE = 5
export const TEXT_DIRECTION = 'rtl'
export const LIVE_REGION_POLITENESS = 'polite'
export const ALERT_ROLE = 'alert'
export const GROUP_ROLE = 'group'
export const STATUS_ROLE = 'status'
export const BUTTON_TYPE = 'button'
export const SEARCH_AUTO_FOCUS = true
export const DECORATIVE_ICON_HIDDEN = true


