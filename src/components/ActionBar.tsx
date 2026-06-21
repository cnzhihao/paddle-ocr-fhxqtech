import { Copy, Download, FileJson, Play, RotateCcw, Trash2 } from 'lucide-react'

interface ActionBarProps {
  canRecognize: boolean
  hasResult: boolean
  isBusy: boolean
  onRecognize: () => void
  onCopy: () => void
  onExportText: () => void
  onExportJson: () => void
  onClear: () => void
}

export function ActionBar({
  canRecognize,
  hasResult,
  isBusy,
  onRecognize,
  onCopy,
  onExportText,
  onExportJson,
  onClear,
}: ActionBarProps) {
  return (
    <div className="action-bar">
      <button type="button" className="primary-action" disabled={!canRecognize} onClick={onRecognize}>
        {isBusy ? <RotateCcw className="spin" size={18} /> : <Play size={18} />}
        开始识别
      </button>
      <button type="button" disabled={!hasResult} onClick={onCopy} title="复制识别结果">
        <Copy size={18} />
        复制
      </button>
      <button type="button" disabled={!hasResult} onClick={onExportText} title="导出 TXT">
        <Download size={18} />
        TXT
      </button>
      <button type="button" disabled={!hasResult} onClick={onExportJson} title="导出 JSON">
        <FileJson size={18} />
        JSON
      </button>
      <button type="button" onClick={onClear} title="清空">
        <Trash2 size={18} />
        清空
      </button>
    </div>
  )
}
