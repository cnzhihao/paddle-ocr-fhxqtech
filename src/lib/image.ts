export interface PreparedImage {
  blob: Blob
  width: number
  height: number
  resized: boolean
}

export function createPreviewUrl(file: Blob) {
  return URL.createObjectURL(file)
}

export function revokePreviewUrl(url: string) {
  URL.revokeObjectURL(url)
}

export async function prepareImage(file: Blob, maxSide: number): Promise<PreparedImage> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const ratio = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * ratio))
  const height = Math.max(1, Math.round(bitmap.height * ratio))

  if (ratio === 1) {
    bitmap.close()
    return {
      blob: file,
      width,
      height,
      resized: false,
    }
  }

  const canvas = new OffscreenCanvas(width, height)
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('浏览器无法创建图片处理上下文。')
  }

  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.9 })

  return {
    blob,
    width,
    height,
    resized: true,
  }
}
