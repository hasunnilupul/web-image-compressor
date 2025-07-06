self.onmessage = async (e) => {
    const startTime = performance.now();
    const { file, quality, index } = e.data;
  
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No canvas context");
  
      ctx.drawImage(bitmap, 0, 0);
  
      const blob = await canvas.convertToBlob({
        type: "image/jpeg",
        quality: quality || 0.7,
      });
  
      const endTime = performance.now();
      const buffer = await blob.arrayBuffer();
  
      self.postMessage(
        { success: true, buffer, time: endTime - startTime, index },
        { transfer: [buffer] }
      );
    } catch (err) {
      self.postMessage({ success: false, error: (err as Error).message, index });
    }
  };
  