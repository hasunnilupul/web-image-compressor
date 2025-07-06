import { useState } from "react";

const CompressImage = () => {
  const [compressedImages, setCompressedImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalTime, setTotalTime] = useState<number | null>(null);

  const compressOnMainThread = async (file: File): Promise<any> => {
    const start = performance.now();

    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;

    const ctx = canvas.getContext("2d");
    ctx?.drawImage(bitmap, 0, 0);

    const blob = await new Promise<Blob>((resolve) =>
      canvas.toBlob((b) => resolve(b!), "image/jpeg", 0.6)
    );

    const end = performance.now();

    console.log(
      `[Main Thread Benchmark] ${file.name} - ${(end - start).toFixed(2)}ms`
    );

    return {
      name: file.name,
      originalURL: URL.createObjectURL(file),
      compressedURL: URL.createObjectURL(blob),
      originalSize: file.size,
      compressedSize: blob.size,
      timeTaken: end - start,
    };
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setCompressedImages([]);
    setLoading(true);

    const startTime = performance.now();
    const results = await Promise.all(files.map(compressOnMainThread));
    setTotalTime(performance.now() - startTime);
    setCompressedImages(results);
    setLoading(false);
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>🧠 Main Thread Image Compressor (Multi-file)</h2>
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
                backgroundColor: "#10b981",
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

export default CompressImage;
