import { useRef, useState } from "react";
import ImageCompressorWorker from "../workers/image-compressor.worker?worker";

const CompressImageWithWorker = () => {
  const [compressedImages, setCompressedImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalTime, setTotalTime] = useState<number | null>(null);
  const workerRef = useRef<Worker | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setCompressedImages([]);
    setLoading(true);

    if (!workerRef.current) {
      workerRef.current = new ImageCompressorWorker();
    }

    let completed = 0;
    const results: any[] = [];

    const startTime = performance.now();
    workerRef.current.onmessage = (event) => {
      const { success, buffer, time, error, index } = event.data;
      if (success) {
        const file = files[index];
        const blob = new Blob([buffer], { type: "image/jpeg" });

        results.push({
          name: file.name,
          originalURL: URL.createObjectURL(file),
          compressedURL: URL.createObjectURL(blob),
          originalSize: file.size,
          compressedSize: blob.size,
          timeTaken: time,
        });
      } else {
        alert(`File ${files[index]?.name} failed: ` + error);
      }

      completed++;
      if (completed === files.length) {
        setTotalTime(performance.now() - startTime);
        setCompressedImages(results);
        setLoading(false);
      }
    };

    files.forEach((file, index) => {
      workerRef.current?.postMessage({ file, quality: 0.6, index });
    });
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>🧠 Web Worker Image Compressor (Multi-file)</h2>
      <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp,image/avif,image/bmp" multiple onChange={handleFileChange} />
      {loading && <p>Compressing {compressedImages.length} files...</p>}
      {totalTime && <p>Total time: {totalTime.toFixed(2)} ms</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 16 }}>
        {compressedImages.map((img, i) => (
          <div key={i}>
            <p><strong>{img.name}</strong></p>
            <p>Original: {(img.originalSize / 1024).toFixed(2)} KB</p>
            <p>Compressed: {(img.compressedSize / 1024).toFixed(2)} KB</p>
            <p>Time: {img.timeTaken.toFixed(2)} ms</p>
            <img src={img.compressedURL} width="200" />
            <a
              href={img.compressedURL}
              download={`compressed-${img.name}`}
              style={{
                display: "inline-block",
                marginTop: "8px",
                padding: "6px 12px",
                backgroundColor: "#4f46e5",
                color: "#fff",
                borderRadius: "6px",
                textDecoration: "none",
              }}
            >
              ⬇️ Download
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CompressImageWithWorker;
