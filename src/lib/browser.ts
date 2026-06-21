export function isBrowserOCRSupported() {
  return typeof Worker !== 'undefined' && typeof createImageBitmap !== 'undefined'
}

export function readableError(cause: unknown) {
  if (cause instanceof Error && cause.message) return cause.message
  if (typeof cause === 'string') return cause
  return '识别失败。请换一张更清晰的图片，或刷新页面后重试。'
}
