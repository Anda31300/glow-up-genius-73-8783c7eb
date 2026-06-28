import { useState } from 'react';
import imageCompression from 'browser-image-compression';

interface CompressionOptions {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  useWebWorker?: boolean;
  initialQuality?: number;
}

export const useImageCompression = () => {
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);

  const compressImage = async (
    file: File,
    options: CompressionOptions = {}
  ): Promise<File> => {
    const {
      maxSizeMB = 2,
      maxWidthOrHeight = 1920,
      useWebWorker = false,
      initialQuality = 0.8,
    } = options;

    setIsCompressing(true);
    setCompressionProgress(0);

    try {
      const compressed = await imageCompression(file, {
        maxSizeMB,
        maxWidthOrHeight,
        useWebWorker,
        initialQuality,
        onProgress: (progress) => {
          setCompressionProgress(progress);
        },
      });

      // Preserve original filename
      const compressedFile = new File([compressed], file.name, {
        type: compressed.type,
        lastModified: Date.now(),
      });

      return compressedFile;
    } catch (error) {
      console.error('Image compression failed:', error);
      // Return original file if compression fails
      return file;
    } finally {
      setIsCompressing(false);
      setCompressionProgress(0);
    }
  };

  return {
    compressImage,
    isCompressing,
    compressionProgress,
  };
};
