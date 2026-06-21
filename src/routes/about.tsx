import { createFileRoute } from '@tanstack/react-router'
import { ShieldCheck } from 'lucide-react'

export const Route = createFileRoute('/about')({
  component: AboutPage,
})

function AboutPage() {
  return (
    <main className="simple-page">
      <section className="simple-panel">
        <ShieldCheck size={32} />
        <h1>隐私说明</h1>
        <p>本工具在浏览器本地完成图片识别。你的图片不会上传到服务器，也不会被保存。</p>
        <p>首次真实识别会下载 OCR 模型文件。模型由浏览器缓存，图片内容仍保留在当前设备。</p>
      </section>
    </main>
  )
}
