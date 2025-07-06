"use client"

import type React from "react"

import { useRef, useState, useEffect } from "react"
import { Upload, Download, ImageIcon, Clock, FileImage, Zap, Cpu, AlertCircle } from "lucide-react"

const CompressImageWithWorker = () => {
  const [compressedImages, setCompressedImages] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [totalTime, setTotalTime] = useState<number | null>(null)
  const [processingCount, setProcessingCount] = useState(0)
  const [totalFiles, setTotalFiles] = useState(0)
  const [errors, setErrors] = useState<string[]>([])
  const workerRef = useRef<Worker | null>(null)

  // Initialize worker
  useEffect(() => {
    return () => {
      // Cleanup worker on unmount
      if (workerRef.current) {
        workerRef.current.terminate()
      }
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    setCompressedImages([])
    setLoading(true)
    setProcessingCount(0)
    setTotalFiles(files.length)
    setErrors([])

    // Create worker if it doesn't exist
    if (!workerRef.current) {
      try {
        workerRef.current = new Worker(new URL('../workers/image-compressor.worker.ts', import.meta.url))
      } catch (error) {
        console.error("Failed to create worker:", error)
        setErrors(["Failed to initialize Web Worker"])
        setLoading(false)
        return
      }
    }

    let completed = 0
    const results: any[] = []
    const startTime = performance.now()
    const newErrors: string[] = []

    workerRef.current.onmessage = (event) => {
      const { success, buffer, time, error, index } = event.data

      if (success) {
        const file = files[index]
        const blob = new Blob([buffer], { type: "image/jpeg" })
        results.push({
          name: file.name,
          originalURL: URL.createObjectURL(file),
          compressedURL: URL.createObjectURL(blob),
          originalSize: file.size,
          compressedSize: blob.size,
          timeTaken: time,
        })
      } else {
        newErrors.push(`${files[index]?.name}: ${error}`)
      }

      completed++
      setProcessingCount(completed)

      if (completed === files.length) {
        setTotalTime(performance.now() - startTime)
        setCompressedImages(results.sort((a, b) => a.name.localeCompare(b.name)))
        setErrors(newErrors)
        setLoading(false)
      }
    }

    workerRef.current.onerror = (error) => {
      console.error("Worker error:", error)
      setErrors(["Web Worker encountered an error"])
      setLoading(false)
    }

    // Send files to worker
    files.forEach((file, index) => {
      workerRef.current?.postMessage({ file, quality: 0.6, index })
    })
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  const getCompressionRatio = (original: number, compressed: number) => {
    return ((1 - compressed / original) * 100).toFixed(1)
  }

  const getTotalSavings = () => {
    const totalOriginal = compressedImages.reduce((sum, img) => sum + img.originalSize, 0)
    const totalCompressed = compressedImages.reduce((sum, img) => sum + img.compressedSize, 0)
    return { totalOriginal, totalCompressed, savings: totalOriginal - totalCompressed }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl shadow-lg">
              <Cpu className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              Web Worker Compressor
            </h1>
          </div>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            High-performance image compression using Web Workers for non-blocking background processing
          </p>
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-purple-100 rounded-full">
            <Zap className="w-4 h-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-700">Background Processing</span>
          </div>
        </div>

        {/* Upload Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8 mb-8">
          <div className="text-center">
            <label htmlFor="file-upload-worker" className="group relative cursor-pointer">
              <div className="border-2 border-dashed border-gray-300 group-hover:border-purple-400 rounded-2xl p-12 transition-all duration-300 group-hover:bg-purple-50/50">
                <div className="flex flex-col items-center gap-4">
                  <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                    <Upload className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <span className="text-xl font-semibold text-gray-700 group-hover:text-purple-600 transition-colors">
                      Choose images for Web Worker compression
                    </span>
                    <p className="text-gray-500 mt-2">Non-blocking background processing for better performance</p>
                  </div>
                </div>
              </div>
              <input
                id="file-upload-worker"
                name="file-upload-worker"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif,image/bmp"
                multiple
                className="sr-only"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>

        {/* Loading State with Progress */}
        {loading && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 mb-8">
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="relative">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-purple-600" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-lg font-medium text-gray-700">Web Worker Processing...</p>
                <p className="text-sm text-gray-500">
                  {processingCount} of {totalFiles} images processed
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-purple-500 to-pink-600 h-3 rounded-full transition-all duration-300 flex items-center justify-end pr-2"
                style={{ width: `${totalFiles > 0 ? (processingCount / totalFiles) * 100 : 0}%` }}
              >
                {processingCount > 0 && (
                  <span className="text-xs text-white font-medium">
                    {Math.round((processingCount / totalFiles) * 100)}%
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Error Messages */}
        {errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center gap-3 mb-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-red-800">Processing Errors</h3>
            </div>
            <ul className="space-y-1">
              {errors.map((error, index) => (
                <li key={index} className="text-sm text-red-700">
                  • {error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Results Summary */}
        {totalTime && compressedImages.length > 0 && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl shadow-lg border border-green-200/50 p-6 mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-green-500 rounded-xl">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-green-800">Web Worker Compression Complete!</h3>
                <p className="text-green-600">
                  Processed {compressedImages.length} images in {totalTime.toFixed(2)}ms using background workers
                </p>
              </div>
            </div>

            {/* Savings Summary */}
            {(() => {
              const { totalOriginal, totalCompressed, savings } = getTotalSavings()
              return (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-sm text-gray-600">Total Original</p>
                    <p className="font-semibold text-gray-800">{formatFileSize(totalOriginal)}</p>
                  </div>
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-sm text-gray-600">Total Compressed</p>
                    <p className="font-semibold text-green-600">{formatFileSize(totalCompressed)}</p>
                  </div>
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-sm text-gray-600">Total Saved</p>
                    <p className="font-semibold text-blue-600">{formatFileSize(savings)}</p>
                  </div>
                </div>
              )
            })()}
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
                    crossOrigin="anonymous"
                  />
                  <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1">
                    <span className="text-white text-xs font-medium">
                      -{getCompressionRatio(img.originalSize, img.compressedSize)}%
                    </span>
                  </div>
                  <div className="absolute top-3 left-3 bg-purple-500/90 backdrop-blur-sm rounded-lg px-2 py-1">
                    <div className="flex items-center gap-1">
                      <Cpu className="w-3 h-3 text-white" />
                      <span className="text-white text-xs font-medium">Worker</span>
                    </div>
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
                      <span className="text-sm text-gray-600">Worker Time:</span>
                      <span className="text-sm font-medium text-purple-600">{img.timeTaken.toFixed(2)}ms</span>
                    </div>
                  </div>

                  {/* Download Button */}
                  <a
                    href={img.compressedURL}
                    download={`compressed-${img.name}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-medium py-3 px-4 rounded-xl transition-all duration-300 hover:shadow-lg hover:scale-105"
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
        {!loading && compressedImages.length === 0 && errors.length === 0 && (
          <div className="text-center py-12">
            <div className="p-4 bg-gray-100 rounded-2xl inline-block mb-4">
              <div className="relative">
                <ImageIcon className="w-12 h-12 text-gray-400" />
                <Cpu className="w-6 h-6 text-purple-500 absolute -top-1 -right-1" />
              </div>
            </div>
            <p className="text-gray-500 text-lg">No images uploaded yet. Try Web Worker compression!</p>
            <p className="text-gray-400 text-sm mt-2">Background processing keeps your UI responsive</p>
          </div>
        )}

        {/* Performance Info */}
        <div className="mt-8 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200/50">
          <div className="flex items-center gap-3 mb-3">
            <Zap className="w-5 h-5 text-purple-600" />
            <h3 className="font-semibold text-purple-800">Web Worker Benefits</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-gray-700">Non-blocking UI</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-gray-700">Background processing</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-gray-700">Better performance</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CompressImageWithWorker
