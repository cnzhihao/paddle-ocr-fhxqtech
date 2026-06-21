帮我制作一个图片 OCR 的网站，这个网站的开发计划如下：
# OCR 网站开发 Plan：TanStack Start SPA Mode 版

## 1. 技术栈

使用：

```txt
TanStack Start
SPA mode
React
TypeScript
PaddleOCR.js
ONNX Runtime Web
Web Worker
IndexedDB / CacheStorage
```

不使用：

```txt
后端服务
SSR
数据库
登录系统
PaddleOCR-VL
PDF OCR 第一版
服务端上传
```

第一版目标：做一个纯前端 OCR 网站，图片在用户浏览器本地识别，不上传服务器。

---

## 2. 产品目标

用户打开网站后，可以：

```txt
上传图片
拖拽图片
粘贴截图
浏览器本地 OCR
复制识别结果
导出 TXT
导出 JSON
清空重新识别
```

核心卖点：

```txt
图片不上传服务器
浏览器本地识别
支持中文和英文
适合截图、网页图片、文档照片
```

---

## 3. 页面结构

路由设计：

```txt
/
  OCR 主页面

/history
  本地识别历史，第二阶段做

/settings
  模型设置、语言设置、性能设置

/about
  隐私说明、浏览器兼容说明
```

第一版重点只做 `/`。

---

## 4. 项目结构

建议目录：

```txt
ocr-web/
  package.json
  vite.config.ts
  tsconfig.json

  app/
    routes/
      __root.tsx
      index.tsx
      history.tsx
      settings.tsx
      about.tsx

    components/
      AppShell.tsx
      UploadBox.tsx
      ImagePreview.tsx
      ResultPanel.tsx
      ActionBar.tsx
      StatusBar.tsx
      PrivacyNotice.tsx

    lib/
      ocr.ts
      image.ts
      export.ts
      clipboard.ts
      browser.ts
      storage.ts

    workers/
      ocr.worker.ts

    types/
      ocr.ts

    styles/
      global.css

  public/
    _redirects
    manifest.webmanifest
```

---

## 5. TanStack Start SPA mode 配置

`vite.config.ts` 里启用 SPA mode：

```ts
import { defineConfig } from 'vite'
import viteReact from '@vitejs/plugin-react'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'

export default defineConfig({
  plugins: [
    tanstackStart({
      spa: {
        enabled: true,
      },
    }),
    viteReact(),
  ],
})
```

部署时需要把所有未知路由 fallback 到 `/_shell.html`。

例如 `public/_redirects`：

```txt
/* /_shell.html 200
```

---

## 6. 第一阶段：先做 Mock OCR

第一阶段不要接真实模型，先完成完整产品交互。

功能：

```txt
图片上传
拖拽上传
粘贴截图
图片预览
开始识别按钮
识别 loading 状态
mock 识别结果
复制结果
导出 TXT
导出 JSON
清空
错误提示
```

Mock OCR 流程：

```txt
用户上传图片
  ↓
显示预览
  ↓
点击开始识别
  ↓
显示「正在本地识别」
  ↓
等待 800ms
  ↓
输出模拟文本
```

第一阶段验收标准：

```txt
页面完整
交互完整
按钮状态正确
可以复制 mock 文本
可以导出 TXT
可以导出 JSON
可以清空重新上传
移动端布局可用
```

---

## 7. 第二阶段：接入 PaddleOCR.js

安装：

```bash
npm install @paddleocr/paddleocr-js
```

封装到：

```txt
app/lib/ocr.ts
```

职责：

```txt
初始化 OCR 引擎
执行图片识别
格式化 OCR 结果
统一处理错误
```

接口设计：

```ts
export type OCRStatus =
  | 'idle'
  | 'loading_model'
  | 'model_ready'
  | 'recognizing'
  | 'success'
  | 'error'

export interface OCRTextItem {
  text: string
  confidence?: number
  box?: unknown
}

export interface OCRResult {
  text: string
  items: OCRTextItem[]
  meta: {
    fileName?: string
    fileSize?: number
    durationMs?: number
    model: string
    language: string
    backend?: string
  }
}
```

`ocr.ts` 示例结构：

```ts
import { PaddleOCR } from '@paddleocr/paddleocr-js'

let ocr: any = null

export async function initOCR() {
  if (ocr) return ocr

  ocr = await PaddleOCR.create({
    lang: 'ch',
    ocrVersion: 'PP-OCRv5',
    worker: true,
    ortOptions: {
      backend: 'auto',
    },
  })

  return ocr
}

export async function recognizeImage(file: File | Blob) {
  const engine = await initOCR()
  const startedAt = performance.now()

  const [rawResult] = await engine.predict(file)

  const durationMs = Math.round(performance.now() - startedAt)

  return normalizeOCRResult(rawResult, {
    durationMs,
    model: 'PP-OCRv5',
    language: 'ch',
  })
}

function normalizeOCRResult(rawResult: any, meta: any) {
  const items = rawResult.items ?? []
  const text = items.map((item: any) => item.text).join('\n')

  return {
    text,
    items,
    meta,
  }
}
```

第二阶段验收标准：

```txt
可以识别中文截图
可以识别英文截图
可以输出纯文本
可以输出 JSON
模型加载失败时有错误提示
刷新页面后可以重新识别
```

---

## 8. 第三阶段：OCR 迁移到 Web Worker

OCR 初始化和推理比较重，第三阶段迁移到 Worker。

文件：

```txt
app/workers/ocr.worker.ts
app/lib/ocr-client.ts
```

Worker 消息类型：

```ts
export type OCRWorkerRequest =
  | { type: 'INIT' }
  | { type: 'RECOGNIZE'; file: File | Blob }

export type OCRWorkerResponse =
  | { type: 'LOADING_MODEL' }
  | { type: 'MODEL_READY' }
  | { type: 'RECOGNIZING' }
  | { type: 'RESULT'; result: OCRResult }
  | { type: 'ERROR'; error: string }
```

目标：

```txt
OCR 时页面不卡死
用户可以正常滚动
按钮 loading 状态稳定
识别失败不会拖垮整个页面
```

第三阶段验收标准：

```txt
OCR 在 Worker 中执行
主线程不卡死
错误可以从 Worker 返回到 UI
可以连续识别多张图片
```

---

## 9. 第四阶段：图片预处理

增加：

```txt
图片尺寸检测
图片压缩
图片方向修正
大图提示
移动端性能提示
```

建议规则：

```txt
超过 2500px 宽，按比例压缩
超过 2500px 高，按比例压缩
超过 10MB，提示用户图片过大
压缩后再送 OCR
```

`app/lib/image.ts` 职责：

```txt
读取图片尺寸
压缩图片
Canvas 转 Blob
修正方向
生成预览 URL
释放 ObjectURL
```

---

## 10. 第五阶段：本地历史记录

第二版再做 `/history`。

使用 IndexedDB，仅保存：

```txt
识别时间
文件名
识别文本
OCR JSON
模型信息
耗时
```

默认不保存原图。

原因：

```txt
避免隐私风险
减少浏览器存储压力
保持「图片不上传、不持久保存」的产品心智
```

用户可以在 settings 里打开：

```txt
保存识别历史
保存原图预览
自动清理 7 天前记录
```

---

## 11. 第六阶段：PWA 离线模式

等 OCR 稳定后再做 PWA。

目标：

```txt
首次联网加载模型
缓存静态资源
缓存模型资源
之后可离线使用
```

需要：

```txt
manifest.webmanifest
Service Worker
CacheStorage
离线提示
模型缓存状态
清理缓存按钮
```

---

## 12. 不做 PaddleOCR-VL

第一版不要接 PaddleOCR-VL。

原因：

```txt
模型太重
浏览器加载成本高
手机端不稳定
不适合静态网站 MVP
```

后续可以做三种模式：

```txt
普通模式：PP-OCRv5，本地浏览器 OCR
文档模式：服务端 PaddleOCR-VL，PDF / Markdown / 表格
实验模式：PaddleOCR-VL WebGPU，仅桌面端实验
```

---

## 13. UI 文案

首页标题：

```txt
本地 OCR 工具
```

副标题：

```txt
图片不上传服务器，直接在你的浏览器本地识别。
```

上传区文案：

```txt
点击上传图片，或拖拽图片到这里，也可以直接粘贴截图。
```

模型加载文案：

```txt
首次使用需要加载 OCR 模型，可能需要一些时间。
```

识别中文案：

```txt
正在浏览器本地识别，图片不会上传服务器。
```

错误文案：

```txt
识别失败。请换一张更清晰的图片，或刷新页面后重试。
```

隐私说明：

```txt
本工具在浏览器本地完成图片识别。你的图片不会上传到服务器，也不会被保存。
```

---

## 14. 给 Coding Agent 的完整指令

请制作一个纯前端 OCR 网站。

技术栈：

```txt
TanStack Start
SPA mode
React
TypeScript
PaddleOCR.js
ONNX Runtime Web
Web Worker
```

要求：

```txt
1. 使用 TanStack Start 的 SPA mode。
2. 不使用 SSR。
3. 不写后端接口。
4. 不使用数据库。
5. 最终必须可以 build 成静态资源部署。
6. 所有未知路由 fallback 到 /_shell.html。
7. OCR 使用 @paddleocr/paddleocr-js。
8. 第一版只做图片 OCR，不做 PDF。
9. 第一版不接 PaddleOCR-VL。
10. 图片必须在浏览器本地识别，不上传服务器。
11. 支持点击上传图片。
12. 支持拖拽上传图片。
13. 支持粘贴截图。
14. 支持图片预览。
15. 支持开始识别。
16. 支持识别 loading 状态。
17. 支持复制识别结果。
18. 支持导出 TXT。
19. 支持导出 JSON。
20. 支持清空重新上传。
21. 支持错误提示。
22. 支持移动端布局。
23. 先做 Mock OCR，跑通完整 UI 流程。
24. Mock OCR 完成后，再接入真实 PaddleOCR.js。
25. OCR 逻辑封装到 app/lib/ocr.ts。
26. 第三阶段再迁移到 app/workers/ocr.worker.ts。
```

路由：

```txt
/
  OCR 主页面

/history
  本地历史记录，先做空状态

/settings
  设置页面，先做静态 UI

/about
  隐私说明页面
```

第一轮验收：

```txt
页面可以打开
上传图片后可以预览
点击识别后可以显示 mock 结果
可以复制结果
可以导出 TXT
可以导出 JSON
可以清空
/history /settings /about 可以正常访问
刷新子路由不 404
```

第二轮验收：

```txt
接入 @paddleocr/paddleocr-js
可以真实识别中文图片
可以真实识别英文图片
可以展示 OCR 结果
可以导出真实 JSON
模型加载失败时有错误提示
```

第三轮验收：

```txt
OCR 放入 Web Worker
页面不卡死
大图自动压缩
移动端可用
部署到静态托管平台后可正常访问
```

------

开发完成后，部署到 cloudflare  workers上，并直接使用 ocr.fhxqtech.com 这个域名提供公开服务