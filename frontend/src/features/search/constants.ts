export type SearchableItem = { id: number; sentence: string }

export const SEARCH_API_URL = import.meta.env.VITE_API_URL
export const SEARCH_TEXT = {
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
	windowDragError: 'Failed to move the app window.',
	deleteError: 'تعذر حذف الجملة.',
	deleteItem: 'حذف هذه الجملة',
	confirmDelete: 'حذف الجملة؟',
	confirmDeleteButton: 'حذف',
	cancelDelete: 'إلغاء',
	loadError: 'تعذر تحميل النتائج',
} as const

export const SEARCH_CLASSES = {
	root: 'search-app',
	content: 'search-feature-content',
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
export const SEARCH_MODE = {
	search: 'search',
	add: 'add',
} as const
export type SearchMode = typeof SEARCH_MODE[keyof typeof SEARCH_MODE]

export const EMPTY_SEARCH_RESULTS: SearchableItem[] = []
export const SEARCH_NO_SELECTED_ITEM_ID: number | null = null
export const SEARCH_QUERY_PARAM = 'q'
export const SEARCH_FOCUS_EVENT = 'focus-search-input'
export const SEARCH_ABORT_ERROR_NAME = 'AbortError'
export const SEARCH_ARROW_DOWN_KEY = 'ArrowDown'
export const SEARCH_ARROW_UP_KEY = 'ArrowUp'
export const SEARCH_HTTP_POST_METHOD = 'POST'
export const SEARCH_CONTENT_TYPE_HEADER = 'Content-Type'
export const SEARCH_JSON_CONTENT_TYPE = 'application/json'
export const SEARCH_SENTENCE_FIELD = 'sentence'
export const SEARCH_CLASS_NAME_SEPARATOR = ' '
export const SEARCH_DEBOUNCE_MS = 120
export const SEARCH_ICON_SIZE = 21
export const SEARCH_STATUS_ICON_SIZE = 18
export const SEARCH_DELETE_ICON_SIZE = 14
export const SEARCH_WINDOW_DRAG_ICON_SIZE = 18
export const SEARCH_COPY_FEEDBACK_DURATION_MS = 250
export const SEARCH_ADD_SUCCESS_DURATION_MS = 3000
export const SEARCH_FIRST_RESULTS_PAGE = 0
export const SEARCH_RESULTS_PER_PAGE = 5
export const SEARCH_ITEM_ID_PAD_LENGTH = 3
export const SEARCH_ITEM_ID_PAD_CHARACTER = '0'
export const SEARCH_GROUP_ROLE = 'group'
export const SEARCH_AUTO_FOCUS = true
export const SEARCH_HTTP_DELETE_METHOD = 'DELETE'
