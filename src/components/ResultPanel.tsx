import type { OCRResult } from '~/types/ocr'

interface ResultPanelProps {
  result: OCRResult | null
  isBusy: boolean
}

export function ResultPanel({ result, isBusy }: ResultPanelProps) {
  return (
    <section className="result-panel" aria-label="识别结果">
      <div className="result-head">
        <h2>识别结果</h2>
        {result ? (
          <span>
            {result.items.length} 行
            {result.meta.durationMs ? ` · ${result.meta.durationMs}ms` : ''}
          </span>
        ) : null}
      </div>
      <textarea
        readOnly
        value={
          result?.text ??
          (isBusy ? '正在浏览器本地识别，图片不会上传服务器。' : '识别结果会显示在这里。')
        }
      />
      {result ? (
        <dl className="result-meta">
          <div>
            <dt>模型</dt>
            <dd>{result.meta.model}</dd>
          </div>
          <div>
            <dt>语言</dt>
            <dd>{result.meta.language}</dd>
          </div>
          <div>
            <dt>模式</dt>
            <dd>{result.meta.mode === 'real' ? '真实 OCR' : 'Mock'}</dd>
          </div>
        </dl>
      ) : null}
    </section>
  )
}
