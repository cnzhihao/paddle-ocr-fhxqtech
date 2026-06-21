# 本地 OCR 工具

一个纯前端图片 OCR 网站。图片只在浏览器本地处理，不上传服务器。

线上地址：[https://ocr.fhxqtech.com](https://ocr.fhxqtech.com)

## 功能

- 点击上传图片
- 拖拽上传图片
- 粘贴截图
- 图片预览
- 浏览器本地 OCR
- 复制识别结果
- 导出 TXT
- 导出 JSON
- 清空重新识别
- 移动端布局

## 技术栈

- TanStack Start SPA mode
- React
- TypeScript
- PaddleOCR.js
- ONNX Runtime Web
- Cloudflare Workers Static Assets

## 本地开发

```bash
npm install
npm run dev
```

## 构建

```bash
npm run typecheck
npm run build
```

构建脚本会额外复制 ONNX Runtime Web 的 `.mjs` 和 `.wasm` 文件到 `dist/client/assets/`，真实 OCR 依赖这些运行时文件。

## Cloudflare Workers 部署

```bash
npm run deploy
```

如果你 fork 本项目，请先修改 `wrangler.jsonc` 中的 Worker 名称和 custom domain。

## 隐私

图片不会上传到服务器。OCR 模型和推理运行在用户浏览器中。首次真实识别时，浏览器会下载模型和 ONNX Runtime 资源。

## License

MIT
