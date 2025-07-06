# 🧠 Image Compressor with Web Workers (React + TypeScript)

Compress multiple images **in the browser** using React, Canvas API, and Web Workers — without blocking the UI thread.

![preview](./public/demo-preview.png)

👉 **Live Demo**: [web-image-compressor-omega.vercel.app](https://web-image-compressor-omega.vercel.app)

---

## 🚀 Features

- 🔄 Compress JPEG, PNG, WebP, AVIF, BMP (multi-file support)
- ⚙️ Uses `OffscreenCanvas` + `createImageBitmap` for fast rendering
- 🧵 Web Worker offloading to keep UI smooth
- 🧪 Main-thread version included for comparison
- 📊 Benchmarks: original vs compressed size & time
- 💾 Instant preview & download button

---

## 🧩 Tech Stack

- [React](https://reactjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- Canvas API / `OffscreenCanvas`

---

## 📦 Setup

```bash
pnpm install     # or yarn / npm
pnpm dev         # start dev server
