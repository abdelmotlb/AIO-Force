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
export const DELETE_ICON_SIZE = 14
export const COPY_FEEDBACK_DURATION_MS = 250
export const ADD_SUCCESS_DURATION_MS = 3000
export const ENTER_KEY = 'Enter'
export const ARROW_DOWN_KEY = 'ArrowDown'
export const ARROW_UP_KEY = 'ArrowUp'
export const HTTP_DELETE_METHOD = 'DELETE'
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


