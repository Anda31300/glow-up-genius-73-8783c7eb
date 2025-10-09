import { useState, useCallback } from 'react';
import { toast } from 'sonner';

export const useCamera = () => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const checkPermission = useCallback(async () => {
    try {
      const result = await navigator.permissions.query({ name: 'camera' as PermissionName });
      setHasPermission(result.state === 'granted');
      return result.state === 'granted';
    } catch {
      // Fallback: try to access camera directly
      return true;
    }
  }, []);

  const capturePhoto = useCallback(async (): Promise<string | null> => {
    if (!navigator.mediaDevices?.getUserMedia) {
      toast.error('Camera not supported on this device');
      return null;
    }

    setIsCapturing(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false
      });

      // Create video element to capture frame
      const video = document.createElement('video');
      video.srcObject = stream;
      video.setAttribute('playsinline', 'true');
      await video.play();

      // Wait for video to be ready
      await new Promise(resolve => setTimeout(resolve, 500));

      // Capture frame to canvas
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Canvas context not available');
      }

      ctx.drawImage(video, 0, 0);
      
      // Stop camera stream
      stream.getTracks().forEach(track => track.stop());
      
      // Convert to base64
      const base64 = canvas.toDataURL('image/jpeg', 0.9);
      
      setIsCapturing(false);
      setHasPermission(true);
      return base64;

    } catch (error) {
      console.error('Camera capture error:', error);
      setIsCapturing(false);
      setHasPermission(false);
      
      if ((error as Error).name === 'NotAllowedError') {
        toast.error('Camera permission denied');
      } else {
        toast.error('Failed to capture photo');
      }
      
      return null;
    }
  }, []);

  return {
    capturePhoto,
    isCapturing,
    hasPermission,
    checkPermission,
    isSupported: !!navigator.mediaDevices?.getUserMedia
  };
};
