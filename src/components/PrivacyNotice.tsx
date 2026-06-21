import { ShieldCheck } from 'lucide-react'

export function PrivacyNotice() {
  return (
    <aside className="privacy-notice">
      <ShieldCheck size={20} />
      <p>本工具在浏览器本地完成图片识别。你的图片不会上传到服务器，也不会被保存。</p>
    </aside>
  )
}
