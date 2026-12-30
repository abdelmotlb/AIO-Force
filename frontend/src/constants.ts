export const APP_TITLE = 'AIO Force'
export const APP_FEATURE = {
  search: 'search',
  textify: 'textify',
} as const
export type AppFeature = typeof APP_FEATURE[keyof typeof APP_FEATURE]
export const FEATURE_TITLES: Record<AppFeature, string> = {
  [APP_FEATURE.search]: 'Search',
  [APP_FEATURE.textify]: 'Textify',
}
export const FEATURE_ICON_BADGES: Record<AppFeature, string> = {
  [APP_FEATURE.search]: 'S',
  [APP_FEATURE.textify]: 'T',
}
export const FEATURE_LAUNCHER_TEXT = {
  title: 'Choose a feature',
  description: 'Select a feature to open in this window.',
  searchDescription: 'Search and manage your saved sentences.',
  textifyDescription: 'Recognize text from an image copied to the clipboard.',
  back: 'Back to features',
  textifyShortcutHint: 'Copy an image, then press F7 or Ctrl+Alt+C to send it to Textify.',
} as const
export const FEATURE_LAUNCHER_TITLE_ID = 'feature-launcher-title'
export const FEATURE_LAUNCHER_CLASSES = {
  root: 'feature-window',
  launcher: 'feature-launcher',
  header: 'feature-launcher-header',
  logo: 'feature-launcher-logo',
  title: 'feature-launcher-title',
  description: 'feature-launcher-description',
  optionPanel: 'feature-launcher-options-panel',
  options: 'feature-options',
  option: 'feature-option',
  optionIcon: 'feature-option-icon',
  optionCopy: 'feature-option-copy',
  optionTitle: 'feature-option-title',
  optionDescription: 'feature-option-description',
  backButton: 'feature-back-button',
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
  windowIconLoadError: 'Failed to load the app logo for its window icon.',
  windowIconError: 'Failed to set the app window icon.',
  windowTitleError: 'Failed to set the app window title.',
  windowResizeError: 'Failed to resize the app window.',
} as const

export const EMPTY_STRING = ''
export const API_BASE_URL = new URL(
  import.meta.env.VITE_API_URL,
  globalThis.location.origin,
).origin
export const CANVAS_CONTEXT_2D = '2d'
export const PNG_IMAGE_FORMAT = 'image/png'
export const TAURI_INTERNALS_KEY = '__TAURI_INTERNALS__'
export const MAX_WINDOW_HEIGHT = 680
export const ENTER_KEY = 'Enter'
export const HTTP_POST_METHOD = 'POST'
export const WINDOW_SIZE_SEPARATOR = 'x'
export const ICON_STROKE_WIDTH = 2
export const TEXT_DIRECTION = 'rtl'
export const LIVE_REGION_POLITENESS = 'polite'
export const ALERT_ROLE = 'alert'
export const STATUS_ROLE = 'status'
export const BUTTON_TYPE = 'button'
export const DECORATIVE_ICON_HIDDEN = true


