import { ImageUp, MousePointerClick, Clipboard } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface UploadBoxProps {
  disabled: boolean
  onFile: (file: File) => void | Promise<void>
}

export function UploadBox({ disabled, onFile }: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    function handlePaste(event: ClipboardEvent) {
      if (disabled) return
      const item = Array.from(event.clipboardData?.items ?? []).find((entry) =>
        entry.type.startsWith('image/'),
      )
      const file = item?.getAsFile()
      if (file) {
        void onFile(file)
      }
    }

    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [disabled, onFile])

  function pickFile(fileList: FileList | null) {
    const file = fileList?.[0]
    if (file) {
      void onFile(file)
    }
  }

  return (
    <div
      className="upload-box"
      data-dragging={dragging}
      data-disabled={disabled}
      onDragEnter={(event) => {
        event.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragOver={(event) => event.preventDefault()}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        if (!disabled) pickFile(event.dataTransfer.files)
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        disabled={disabled}
        onChange={(event) => pickFile(event.currentTarget.files)}
      />
      <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()}>
        <ImageUp size={22} />
        点击上传图片，或拖拽图片到这里，也可以直接粘贴截图。
      </button>
      <div className="upload-hints" aria-hidden="true">
        <span>
          <MousePointerClick size={16} />
          点击
        </span>
        <span>
          <ImageUp size={16} />
          拖拽
        </span>
        <span>
          <Clipboard size={16} />
          粘贴
        </span>
      </div>
    </div>
  )
}
