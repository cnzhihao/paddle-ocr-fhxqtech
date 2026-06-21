import type { ReactNode } from 'react'
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'

import appCss from '~/styles/global.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      {
        name: 'description',
        content: '图片不上传服务器，直接在浏览器本地完成中文和英文 OCR 识别。',
      },
      { title: '本地 OCR 工具' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'manifest', href: '/manifest.webmanifest' },
    ],
  }),
  component: RootComponent,
})

function RootComponent() {
  return (
    <RootDocument>
      <div className="app-frame">
        <header className="topbar">
          <Link to="/" className="brand">
            本地 OCR 工具
          </Link>
          <nav className="nav">
            <Link to="/" activeProps={{ 'data-active': true }}>
              OCR
            </Link>
            <Link to="/history" activeProps={{ 'data-active': true }}>
              历史
            </Link>
            <Link to="/settings" activeProps={{ 'data-active': true }}>
              设置
            </Link>
            <Link to="/about" activeProps={{ 'data-active': true }}>
              隐私
            </Link>
          </nav>
        </header>
        <Outlet />
      </div>
    </RootDocument>
  )
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
