import type { OCRResult } from '~/types/ocr'

export function downloadText(text: string) {
  downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), `ocr-${timestamp()}.txt`)
}

export function downloadJson(result: OCRResult) {
  const json = JSON.stringify(result, null, 2)
  downloadBlob(new Blob([json], { type: 'application/json;charset=utf-8' }), `ocr-${timestamp()}.json`)
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, '-')
}
