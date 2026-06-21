import { ImageIcon } from 'lucide-react'

interface ImagePreviewProps {
  file: File | null
  previewUrl: string | null
}

export function ImagePreview({ file, previewUrl }: ImagePreviewProps) {
  return (
    <section className="preview-panel" aria-label="图片预览">
      {previewUrl ? (
        <>
          <img src={previewUrl} alt={file?.name ?? '待识别图片'} />
          <div className="file-meta">
            <strong>{file?.name || '截图图片'}</strong>
            <span>{file ? formatBytes(file.size) : ''}</span>
          </div>
        </>
      ) : (
        <div className="empty-preview">
          <ImageIcon size={26} />
          <span>未选择图片</span>
        </div>
      )}
    </section>
  )
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
