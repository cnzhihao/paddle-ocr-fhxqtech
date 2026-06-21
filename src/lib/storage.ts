const SETTINGS_KEY = 'fhxqtech-ocr-settings'

export function readLocalSetting<T>(fallback: T): T {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? ({ ...fallback, ...JSON.parse(raw) } as T) : fallback
  } catch {
    return fallback
  }
}

export function writeLocalSetting<T>(value: T) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(value))
  } catch {
    // Local settings are optional.
  }
}
