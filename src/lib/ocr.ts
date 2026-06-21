import { PaddleOCR } from '@paddleocr/paddleocr-js'
import type { OcrResult } from '@paddleocr/paddleocr-js'

import type { OCRResult, OCRSettings, OCRTextItem } from '~/types/ocr'

let engine: Awaited<ReturnType<typeof PaddleOCR.create>> | null = null
let enginePromise: Promise<Awaited<ReturnType<typeof PaddleOCR.create>>> | null = null
let engineKey: string | null = null

export async function initOCR(settings: OCRSettings) {
  if (settings.mode === 'mock') return null

  const nextKey = `${settings.language}:PP-OCRv5`
  if (engine && engineKey === nextKey) return engine
  if (enginePromise && engineKey === nextKey) return enginePromise

  if (engine && engineKey !== nextKey && 'dispose' in engine && typeof engine.dispose === 'function') {
    await engine.dispose()
    engine = null
  }

  engineKey = nextKey
  enginePromise = PaddleOCR.create({
    lang: settings.language,
    ocrVersion: 'PP-OCRv5',
    worker: true,
    ortOptions: {
      backend: 'wasm',
      wasmPaths: '/assets/',
    },
  }).then((nextEngine) => {
    engine = nextEngine
    return nextEngine
  }).catch((cause) => {
    engine = null
    engineKey = null
    throw cause
  }).finally(() => {
    enginePromise = null
  })

  return enginePromise
}

export async function recognizeImage(file: Blob, settings: OCRSettings, fileName?: string) {
  if (settings.mode === 'mock') {
    return mockRecognize(file, settings, fileName)
  }

  const ocr = await initOCR(settings)
  if (!ocr) {
    return mockRecognize(file, settings, fileName)
  }

  const startedAt = performance.now()
  const [rawResult] = await ocr.predict(file)
  const durationMs = Math.round(performance.now() - startedAt)

  return normalizeOCRResult(rawResult, {
    fileName,
    fileSize: file.size,
    durationMs,
    model: 'PP-OCRv5',
    language: settings.language,
    backend: 'onnxruntime-web',
    mode: 'real',
  })
}

function normalizeOCRResult(rawResult: OcrResult | undefined, meta: OCRResult['meta']): OCRResult {
  const source = rawResult as unknown as Record<string, unknown> | null
  const rawItems = readItems(source)
  const items = rawItems.map(normalizeItem).filter((item) => item.text.trim().length > 0)
  const text =
    typeof source?.text === 'string' && source.text.trim()
      ? source.text.trim()
      : items.map((item) => item.text).join('\n')

  return {
    text,
    items,
    meta,
  }
}

function readItems(source: Record<string, unknown> | null): unknown[] {
  if (!source) return []
  if (Array.isArray(source.items)) return source.items
  if (Array.isArray(source.results)) return source.results
  if (Array.isArray(source.data)) return source.data
  if (Array.isArray(source.ocrResult)) return source.ocrResult
  return []
}

function normalizeItem(item: unknown): OCRTextItem {
  if (typeof item === 'string') {
    return { text: item }
  }

  const record = item as Record<string, unknown>
  const text =
    readString(record.text) ??
    readString(record.label) ??
    readString(record.words) ??
    readString(record.rec_text) ??
    ''

  const confidence =
    readNumber(record.confidence) ?? readNumber(record.score) ?? readNumber(record.rec_score)

  return {
    text,
    confidence,
    box: record.poly ?? record.box ?? record.points ?? record.bbox,
  }
}

function readString(value: unknown) {
  return typeof value === 'string' ? value : undefined
}

function readNumber(value: unknown) {
  return typeof value === 'number' ? value : undefined
}

async function mockRecognize(file: Blob, settings: OCRSettings, fileName?: string): Promise<OCRResult> {
  const startedAt = performance.now()
  await new Promise((resolve) => setTimeout(resolve, 800))

  const items: OCRTextItem[] = [
    { text: '本地 OCR 工具', confidence: 0.99 },
    { text: '图片不上传服务器，直接在你的浏览器本地识别。', confidence: 0.98 },
    { text: 'Local OCR result preview', confidence: 0.96 },
  ]

  return {
    text: items.map((item) => item.text).join('\n'),
    items,
    meta: {
      fileName,
      fileSize: file.size,
      durationMs: Math.round(performance.now() - startedAt),
      model: 'Mock OCR',
      language: settings.language,
      backend: 'mock',
      mode: 'mock',
    },
  }
}
