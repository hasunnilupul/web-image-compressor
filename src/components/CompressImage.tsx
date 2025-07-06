import type React from "react"

import { useState } from "react"
import { Upload, Download, ImageIcon, Clock, FileImage, Zap } from "lucide-react"

const CompressImage = () => {
  const [compressedImages, setCompressedImages] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [totalTime, setTotalTime] = useState<number | null>(null)

  const compressOnMainThread = async (file: File): Promise<any> => {
    const start = performance.now()
    const bitmap = await createImageBitmap(file)
    const canvas = document.createElement("canvas")
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    const ctx = canvas.getContext("2d")
    ctx?.drawImage(bitmap, 0, 0)
    const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), "image/jpeg", 0.6))
    const end = performance.now()
    console.log(`[Main Thread Benchmark] ${file.name} - ${(end - start).toFixed(2)}ms`)

    return {
      name: file.name,
      originalURL: URL.createObjectURL(file),
      compressedURL: URL.createObjectURL(blob),
      originalSize: file.size,
      compressedSize: blob.size,
      timeTaken: end - start,
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    setCompressedImages([])
    setLoading(true)
    const startTime = performance.now()
    const results = await Promise.all(files.map(compressOnMainThread))
    setTotalTime(performance.now() - startTime)
    setCompressedImages(results)
    setLoading(false)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const getCompressionRatio = (original: number, compressed: number) => {
    return ((1 - compressed / original) * 100).toFixed(1)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              Image Compressor
            </h1>
          </div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Upload multiple images and compress them instantly with our high-performance main thread processor
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8 mb-8">
          <div className="text-center">
            <label htmlFor="file-upload" className="group relative cursor-pointer">
              <div className="border-2 border-dashed border-gray-300 group-hover:border-blue-400 rounded-2xl p-12 transition-all duration-300 group-hover:bg-blue-50/50">
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                    <Upload className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <span className="text-xl font-semibold text-gray-700 group-hover:text-blue-600 transition-colors">
                      Choose images to compress
                    </span>
                    <p className="text-gray-500 mt-2">Supports JPEG, PNG, WebP, AVIF, and BMP formats</p>
                  </div>
                </div>
              </div>
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif,image/bmp"
                multiple
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
            <div className="flex items-center justify-center gap-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="text-lg font-medium text-gray-700">Compressing images...</p>
            </div>
          </div>
        )}

        {/* Results Summary */}
        {totalTime && compressedImages.length > 0 && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow-lg border border-green-200/50 p-6 mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500 rounded-xl">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-green-800">Compression Complete!</h3>
                <p className="text-green-600">
                  Processed {compressedImages.length} images in {totalTime.toFixed(2)}ms
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results Grid */}
        {compressedImages.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {compressedImages.map((img, i) => (
              <div
                key={i}
                className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                {/* Image Preview */}
                <div className="relative aspect-video bg-gray-100 overflow-hidden">
                  <img
                    src={img.compressedURL || "/placeholder.svg"}
                    alt={`Compressed ${img.name}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1">
                    <span className="text-white text-xs font-medium">
                      -{getCompressionRatio(img.originalSize, img.compressedSize)}%
                    </span>
                  </div>
                </div>

                {/* Image Details */}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <FileImage className="w-5 h-5 text-gray-500" />
                    <h3 className="font-semibold text-gray-800 truncate" title={img.name}>
                      {img.name}
                    </h3>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Original:</span>
                      <span className="text-sm font-medium text-gray-800">{formatFileSize(img.originalSize)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Compressed:</span>
                      <span className="text-sm font-medium text-green-600">{formatFileSize(img.compressedSize)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Time:</span>
                      <span className="text-sm font-medium text-blue-600">{img.timeTaken.toFixed(2)}ms</span>
                    </div>
                  </div>

                  {/* Download Button */}
                  <a
                    href={img.compressedURL}
                    download={`compressed-${img.name}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-medium py-3 px-4 rounded-xl transition-all duration-300 hover:shadow-lg hover:scale-105"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && compressedImages.length === 0 && (
          <div className="text-center py-12">
            <div className="p-4 bg-gray-100 rounded-2xl inline-block mb-4">
              <ImageIcon className="w-12 h-12 text-gray-400" />
            </div>
            <p className="text-gray-500 text-lg">No images uploaded yet. Choose some images to get started!</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default CompressImage
