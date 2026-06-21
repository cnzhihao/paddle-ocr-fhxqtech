import { AlertCircle, CheckCircle2, Circle, LoaderCircle } from 'lucide-react'

import type { OCRStatus } from '~/types/ocr'

interface StatusBarProps {
  status: OCRStatus
  message: string
}

export function StatusBar({ status, message }: StatusBarProps) {
  const busy = status === 'loading_model' || status === 'preprocessing' || status === 'recognizing'
  const Icon =
    status === 'success' ? CheckCircle2 : status === 'error' ? AlertCircle : busy ? LoaderCircle : Circle

  return (
    <div className="status-bar" data-status={status}>
      <Icon size={18} className={busy ? 'spin' : undefined} />
      <span>{message}</span>
    </div>
  )
}
