export type OCRMode = 'real' | 'mock'

export type OCRStatus =
  | 'idle'
  | 'loading_model'
  | 'model_ready'
  | 'preprocessing'
  | 'recognizing'
  | 'success'
  | 'error'

export interface OCRTextItem {
  text: string
  confidence?: number
  box?: unknown
}

export interface OCRResult {
  text: string
  items: OCRTextItem[]
  meta: {
    fileName?: string
    fileSize?: number
    durationMs?: number
    model: string
    language: string
    backend?: string
    mode: OCRMode
    imageWidth?: number
    imageHeight?: number
  }
}

export interface OCRSettings {
  mode: OCRMode
  language: 'ch' | 'en'
  maxImageSide: number
}

export type OCRWorkerRequest =
  | { type: 'INIT'; settings: OCRSettings }
  | { type: 'RECOGNIZE'; file: File | Blob; fileName?: string; settings: OCRSettings }

export type OCRWorkerResponse =
  | { type: 'LOADING_MODEL' }
  | { type: 'MODEL_READY' }
  | { type: 'PREPROCESSING' }
  | { type: 'RECOGNIZING' }
  | { type: 'RESULT'; result: OCRResult }
  | { type: 'ERROR'; error: string }
