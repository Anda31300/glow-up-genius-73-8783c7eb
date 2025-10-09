import { useCallback } from 'react';
import { toast } from 'sonner';

interface ShareOptions {
  title?: string;
  text?: string;
  url?: string;
  imageUrl?: string;
}

export const useShare = () => {
  const isSupported = typeof navigator !== 'undefined' && 'share' in navigator;

  const share = useCallback(async (options: ShareOptions): Promise<boolean> => {
    if (!isSupported) {
      toast.error('Sharing not supported on this device');
      return false;
    }

    try {
      // If image URL is provided, fetch and convert to blob
      if (options.imageUrl) {
        const response = await fetch(options.imageUrl);
        const blob = await response.blob();
        const file = new File([blob], 'image.jpg', { type: 'image/jpeg' });

        await navigator.share({
          title: options.title || 'Glow Up Genius',
          text: options.text || 'Check out my enhanced image!',
          files: [file],
        });
      } else {
        await navigator.share({
          title: options.title || 'Glow Up Genius',
          text: options.text || 'Check out my enhanced image!',
          url: options.url || window.location.href,
        });
      }

      toast.success('Shared successfully!');
      return true;
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        // User cancelled, no error needed
        return false;
      }
      
      console.error('Share error:', error);
      toast.error('Failed to share');
      return false;
    }
  }, [isSupported]);

  const downloadImage = useCallback(async (imageUrl: string, filename: string = 'enhanced-image.jpg') => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast.success('Downloaded successfully!');
      return true;
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download');
      return false;
    }
  }, []);

  return {
    share,
    downloadImage,
    isSupported
  };
};
