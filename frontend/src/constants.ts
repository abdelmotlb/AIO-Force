export type SearchableItem = { id: number; sentence: string }

export const API_URL = import.meta.env.VITE_API_URL
export const APP_TITLE = 'AIO Force'
export const APP_FEATURE = {
  search: 'search',
  waraqa: 'waraqa',
} as const
export type AppFeature = typeof APP_FEATURE[keyof typeof APP_FEATURE]
export const FEATURE_TITLES: Record<AppFeature, string> = {
  [APP_FEATURE.search]: 'Search',
  [APP_FEATURE.waraqa]: 'Waraqa Model',
}
export const FEATURE_ICON_BADGES: Record<AppFeature, string> = {
  [APP_FEATURE.search]: 'S',
  [APP_FEATURE.waraqa]: 'W',
}
export const FEATURE_LAUNCHER_TEXT = {
  title: 'Choose a feature',
  description: 'Select a feature to open in this window.',
  searchDescription: 'Search and manage your saved sentences.',
  waraqaDescription: 'Recognize text from a selected area of your screen.',
  back: 'Back to features',
  captureShortcut: 'Use F7 or Ctrl+Alt+C to capture an area.',
} as const
export const FEATURE_LAUNCHER_TITLE_ID = 'feature-launcher-title'
export const FEATURE_LAUNCHER_CLASSES = {
  root: 'feature-window',
  launcher: 'feature-launcher',
  header: 'feature-launcher-header',
  logo: 'feature-launcher-logo',
  title: 'feature-launcher-title',
  description: 'feature-launcher-description',
  options: 'feature-options',
  option: 'feature-option',
  optionIcon: 'feature-option-icon',
  optionCopy: 'feature-option-copy',
  optionTitle: 'feature-option-title',
  optionDescription: 'feature-option-description',
  waraqa: 'waraqa-feature',
  waraqaHeader: 'waraqa-feature-header',
  backButton: 'feature-back-button',
  captureShortcut: 'capture-shortcut',
} as const
export const FEATURE_ICON_SIZE = 64
export const FEATURE_ICON_BADGE_RADIUS = 17
export const FEATURE_ICON_BADGE_CENTER_X = 45
export const FEATURE_ICON_BADGE_CENTER_Y = 45
export const FEATURE_ICON_BADGE_TEXT_OFFSET_X = 0
export const FEATURE_ICON_BADGE_TEXT_OFFSET_Y = 0
export const FEATURE_ICON_BADGE_FONT = 'bold 19px sans-serif'
export const FEATURE_ICON_BADGE_BACKGROUND = '#e7a33e'
export const FEATURE_ICON_BADGE_FOREGROUND = '#171d21'
export const FEATURE_ICON_BADGE_BORDER = '#171d21'
export const FEATURE_ICON_BADGE_BORDER_WIDTH = 3
export const FEATURE_ICON_BADGE_INNER_RADIUS =
  FEATURE_ICON_BADGE_RADIUS - FEATURE_ICON_BADGE_BORDER_WIDTH
export const FEATURE_ICON_BADGE_START_ANGLE = 0
export const FEATURE_ICON_BADGE_END_ANGLE = Math.PI * 2
export const FEATURE_ICON_BADGE_TEXT_X = FEATURE_ICON_BADGE_CENTER_X
export const FEATURE_ICON_BADGE_TEXT_Y = FEATURE_ICON_BADGE_CENTER_Y
export const FEATURE_ICON_BADGE_TEXT = FEATURE_ICON_BADGES
export const FEATURE_ICON_IMAGE_SCALE = FEATURE_ICON_SIZE
export const FEATURE_ICON_TEXT_POSITION = 0
export const FEATURE_ICON_TEXT_ALIGN = 'center' as const
export const FEATURE_ICON_TEXT_BASELINE = 'middle' as const
export const FEATURE_ICON_CONTEXT_ERROR = 'Unable to create the feature taskbar icon.'
export const FEATURE_ICON_ENCODING_ERROR = 'Unable to encode the feature taskbar icon.'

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
  windowTitleError: 'Failed to set the app window title.',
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
  launcherButton: 'launcher-button',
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
export const CAPTURE_SCREEN_EVENT = 'capture-screen-requested'
export const CAPTURE_RESIZE_PAUSE_EVENT = 'screen-capture-started'
export const CAPTURE_RESIZE_RESUME_EVENT = 'screen-capture-ended'
export const CAPTURE_FRAME_COMMAND = 'capture_screen'
export const RESTORE_CAPTURE_COMMAND = 'restore_capture_window'
export const LOADING_INDICATOR_COMMAND = 'set_loading_indicator'
export const OCR_API_URL = 'http://localhost:5051/ocr'
export const OCR_FILE_FIELD = 'file'
export const OCR_FILE_NAME = 'capture.png'
export const OCR_FAILURE_TEXT = 'unexpected error'
export const OCR_MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024
export const OCR_SUCCESS_FIELD = 'success'
export const OCR_TEXT_FIELD = 'text'
export const OCR_CONTENT_TYPE = 'image/png'
export const CANVAS_CONTEXT_2D = '2d'
export const PNG_IMAGE_FORMAT = OCR_CONTENT_TYPE
export const OCR_RESULT_WINDOW_QUERY = 'window'
export const OCR_RESULT_WINDOW_VALUE = 'ocr-result'
export const OCR_RESULT_WINDOW_LABEL = 'ocr-result'
export const OCR_RESULT_UPDATE_EVENT = 'ocr-result-updated'
export const OCR_RESULT_STATUS = {
  loading: 'loading',
  success: 'success',
  error: 'error',
} as const
export type OcrResultUpdate =
  | { status: typeof OCR_RESULT_STATUS.loading }
  | { status: typeof OCR_RESULT_STATUS.success; text: string }
  | { status: typeof OCR_RESULT_STATUS.error; message: string }
export const OCR_RESULT_WINDOW_TITLE = 'نتيجة التعرف الضوئي'
export const OCR_RESULT_LOADING_LABEL = 'جارٍ التعرف على النص...'
export const OCR_RESULT_TEXTAREA_LABEL = 'النص المستخرج'
export const OCR_RESULT_COPY_AND_CLOSE_TEXT = 'نسخ وإغلاق'
export const OCR_RESULT_SHORTCUT_HINT = 'Ctrl+Enter'
export const OCR_RESULT_MOVE_LABEL = 'تحريك النافذة'
export const OCR_RESULT_CLOSE_LABEL = 'إغلاق نافذة النص المستخرج'
export const OCR_RESULT_COPY_ERROR = 'تعذر نسخ النص المستخرج.'
export const OCR_RESULT_CLOSE_ERROR = 'تم نسخ النص لكن تعذر إغلاق النافذة.'
export const OCR_RESULT_WINDOW_ERROR = 'Failed to update the OCR result window.'
export const OCR_RESULT_WINDOW_NOT_FOUND_ERROR = 'The OCR result window was not found.'
export const OCR_RESULT_FAILURE_TEXT = 'تعذر معالجة النص المستخرج.'
export const OCR_RESULT_LITERAL_NEWLINE = '\\n'
export const OCR_RESULT_TEXT_SPACE = ' '
export const OCR_RESULT_ARABIC_TASHKEEL_PATTERN = /[\u064B-\u0652\u0670]/g
export const OCR_RESULT_WINDOW_CLASS = 'ocr-result-window'
export const OCR_RESULT_LOADING_CLASS = 'ocr-result-loading'
export const OCR_RESULT_HEADER_CLASS = 'ocr-result-header'
export const OCR_RESULT_DRAG_HANDLE_CLASS = 'ocr-result-drag-handle'
export const OCR_RESULT_CLOSE_BUTTON_CLASS = 'ocr-result-close-button'
export const OCR_RESULT_TEXTAREA_CLASS = 'ocr-result-textarea'
export const OCR_RESULT_ACTIONS_CLASS = 'ocr-result-actions'
export const OCR_RESULT_COPY_BUTTON_CLASS = 'ocr-result-copy-button'
export const OCR_RESULT_ERROR_CLASS = 'ocr-result-error'
export const OCR_RESULT_ICON_SIZE = 20
export const OCR_RESULT_LOADING_ICON_SIZE = 32
export const CAPTURE_OVERLAY_ROLE = 'application'
export const CAPTURE_SOURCE_IMAGE_ALT = ''
export const CAPTURE_IMAGE_DRAG_DISABLED = false
export const CAPTURE_MIN_REGION_SIZE = 2
export const CAPTURE_RGBA_CHANNELS = 4
export const CAPTURE_MIN_BOUND = 0
export const CAPTURE_MOUSE_LEFT_BUTTON = 0
export const CAPTURE_IMAGE_START_PIXEL = 0
export const CAPTURE_EMPTY_SELECTION: null = null
export const ENTER_KEY = 'Enter'
export const ESCAPE_KEY = 'Escape'
export const KEY_DOWN_EVENT = 'keydown'
export const ARROW_DOWN_KEY = 'ArrowDown'
export const ARROW_UP_KEY = 'ArrowUp'
export const HTTP_DELETE_METHOD = 'DELETE'
export const HTTP_POST_METHOD = 'POST'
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


