import { createFileRoute } from '@tanstack/react-router'
import { Clock } from 'lucide-react'

export const Route = createFileRoute('/history')({
  component: HistoryPage,
})

function HistoryPage() {
  return (
    <main className="simple-page">
      <section className="simple-panel">
        <Clock size={28} />
        <h1>本地历史记录</h1>
        <p>第一版默认不保存图片和识别记录。后续版本会提供本地 IndexedDB 历史，并默认不保存原图。</p>
      </section>
    </main>
  )
}
