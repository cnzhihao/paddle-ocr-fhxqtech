import { isBrowserOCRSupported, readableError } from '~/lib/browser'
import { prepareImage } from '~/lib/image'
import type { OCRResult, OCRSettings, OCRStatus } from '~/types/ocr'

interface RecognizeOptions {
  onStatus?: (status: OCRStatus) => void
}

export function recognizeWithWorker(
  file: File,
  settings: OCRSettings,
  options: RecognizeOptions = {},
): Promise<OCRResult> {
  if (!isBrowserOCRSupported()) {
    return Promise.reject(new Error('当前浏览器不支持本地 OCR 所需的 Worker 或图片 API。'))
  }

  return recognizeInPaddleWorker(file, settings, options).catch((cause) => {
    throw new Error(readableError(cause))
  })
}

async function recognizeInPaddleWorker(
  file: File,
  settings: OCRSettings,
  options: RecognizeOptions,
): Promise<OCRResult> {
  options.onStatus?.('preprocessing')
  const prepared = await prepareImage(file, settings.maxImageSide)
  const { initOCR, recognizeImage } = await import('~/lib/ocr')

  if (settings.mode === 'real') {
    options.onStatus?.('loading_model')
    await initOCR(settings)
  }

  options.onStatus?.('recognizing')
  const result = await recognizeImage(prepared.blob, settings, file.name)
  result.meta.imageWidth = prepared.width
  result.meta.imageHeight = prepared.height
  return result
}
