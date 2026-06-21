import { createFileRoute } from '@tanstack/react-router'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { ActionBar } from '~/components/ActionBar'
import { ImagePreview } from '~/components/ImagePreview'
import { PrivacyNotice } from '~/components/PrivacyNotice'
import { ResultPanel } from '~/components/ResultPanel'
import { StatusBar } from '~/components/StatusBar'
import { UploadBox } from '~/components/UploadBox'
import { copyText } from '~/lib/clipboard'
import { downloadJson, downloadText } from '~/lib/export'
import { createPreviewUrl, revokePreviewUrl } from '~/lib/image'
import { recognizeWithWorker } from '~/lib/ocr-client'
import type { OCRResult, OCRSettings, OCRStatus } from '~/types/ocr'

export const Route = createFileRoute('/')({
  component: IndexPage,
})

const defaultSettings: OCRSettings = {
  mode: 'real',
  language: 'ch',
  maxImageSide: 2500,
}

function IndexPage() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<OCRStatus>('idle')
  const [result, setResult] = useState<OCRResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [settings, setSettings] = useState<OCRSettings>(defaultSettings)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const currentPreview = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (currentPreview.current) {
        revokePreviewUrl(currentPreview.current)
      }
    }
  }, [])

  const canRecognize = Boolean(file) && !['loading_model', 'preprocessing', 'recognizing'].includes(status)
  const isBusy = ['loading_model', 'preprocessing', 'recognizing'].includes(status)

  const statusMessage = useMemo(() => {
    if (status === 'loading_model') return '首次使用需要加载 OCR 模型，可能需要一些时间。'
    if (status === 'preprocessing') return '正在优化图片尺寸，准备本地识别。'
    if (status === 'recognizing') return '正在浏览器本地识别，图片不会上传服务器。'
    if (status === 'success') return '识别完成。'
    if (status === 'error') return '识别失败。请换一张更清晰的图片，或刷新页面后重试。'
    if (file) return '图片已就绪。'
    return '等待图片。'
  }, [file, status])

  function resetPreview(nextUrl: string | null) {
    if (currentPreview.current) {
      revokePreviewUrl(currentPreview.current)
    }
    currentPreview.current = nextUrl
    setPreviewUrl(nextUrl)
  }

  async function handleFile(nextFile: File) {
    if (!nextFile.type.startsWith('image/')) {
      setError('请选择图片文件。')
      setStatus('error')
      return
    }
    if (nextFile.size > 10 * 1024 * 1024) {
      setError('图片超过 10MB，建议先压缩后再识别。')
      setStatus('error')
      return
    }

    setFile(nextFile)
    setResult(null)
    setError(null)
    setCopyState('idle')
    setStatus('idle')
    resetPreview(createPreviewUrl(nextFile))
  }

  async function recognize() {
    if (!file) return
    setResult(null)
    setError(null)
    setCopyState('idle')

    try {
      const nextResult = await recognizeWithWorker(file, settings, {
        onStatus: setStatus,
      })
      setResult(nextResult)
      setStatus('success')
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '识别失败。'
      setError(message)
      setStatus('error')
    }
  }

  async function copyResult() {
    if (!result?.text) return
    const copied = await copyText(result.text)
    setCopyState(copied ? 'copied' : 'failed')
  }

  function clearAll() {
    setFile(null)
    setResult(null)
    setError(null)
    setCopyState('idle')
    setStatus('idle')
    resetPreview(null)
  }

  return (
    <main className="main-grid">
      <section className="intro-band">
        <div>
          <p className="eyebrow">浏览器本地识别</p>
          <h1>本地 OCR 工具</h1>
          <p className="lede">图片不上传服务器，直接在你的浏览器本地识别。</p>
        </div>
        <div className="mode-control" aria-label="OCR 模式">
          <button
            type="button"
            data-active={settings.mode === 'real'}
            onClick={() => setSettings((value) => ({ ...value, mode: 'real' }))}
          >
            真实 OCR
          </button>
          <button
            type="button"
            data-active={settings.mode === 'mock'}
            onClick={() => setSettings((value) => ({ ...value, mode: 'mock' }))}
          >
            Mock
          </button>
        </div>
      </section>

      <section className="workspace">
        <div className="input-column">
          <UploadBox disabled={isBusy} onFile={handleFile} />
          <ImagePreview file={file} previewUrl={previewUrl} />
          <PrivacyNotice />
        </div>

        <div className="result-column">
          <StatusBar status={status} message={statusMessage} />
          {error ? (
            <div className="alert error-alert" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          ) : null}
          {copyState === 'copied' ? (
            <div className="alert success-alert">
              <CheckCircle2 size={18} />
              <span>已复制识别结果。</span>
            </div>
          ) : null}
          {copyState === 'failed' ? (
            <div className="alert error-alert">
              <AlertCircle size={18} />
              <span>复制失败，请手动选择文本。</span>
            </div>
          ) : null}
          <ActionBar
            canRecognize={canRecognize}
            hasResult={Boolean(result)}
            isBusy={isBusy}
            onClear={clearAll}
            onCopy={copyResult}
            onExportJson={() => result && downloadJson(result)}
            onExportText={() => result && downloadText(result.text)}
            onRecognize={recognize}
          />
          <ResultPanel result={result} isBusy={isBusy} />
        </div>
      </section>
    </main>
  )
}
