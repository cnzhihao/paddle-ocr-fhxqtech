import { createFileRoute } from '@tanstack/react-router'
import { Cpu, Gauge, Languages } from 'lucide-react'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  return (
    <main className="simple-page">
      <section className="settings-list">
        <h1>设置</h1>
        <article>
          <Languages size={22} />
          <div>
            <h2>语言</h2>
            <p>默认使用中文模型，英文图片也可识别；后续会开放独立语言选择。</p>
          </div>
        </article>
        <article>
          <Gauge size={22} />
          <div>
            <h2>图片预处理</h2>
            <p>超过 2500px 的图片会在本地压缩后再进入 OCR。</p>
          </div>
        </article>
        <article>
          <Cpu size={22} />
          <div>
            <h2>推理模式</h2>
            <p>OCR 在 Web Worker 中执行，页面滚动和操作不会被模型加载阻塞。</p>
          </div>
        </article>
      </section>
    </main>
  )
}
