import { useCallback, useState, useEffect, useRef } from "react";
import { Upload, Image as ImageIcon, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "sonner";
import { useImageCompression } from "@/hooks/useImageCompression";
import { useCamera } from "@/hooks/useCamera";
import { useHaptic } from "@/hooks/useHaptic";
import RefinementLoader from "@/components/ui/RefinementLoader";

interface UploadZoneProps {
  onUpload: (base64: string) => void;
  value?: string;
}

const UploadZone = ({ onUpload, value }: UploadZoneProps) => {
  const { t } = useLanguage();
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { compressImage, isCompressing } = useImageCompression();
  const { capturePhoto, isCapturing, isSupported: isCameraSupported } = useCamera();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const haptic = useHaptic();

  // Environment debugging log
  useEffect(() => {
    if (import.meta.env.DEV) console.log('[UploadZone] Environment check:', {
      isPWA: window.matchMedia('(display-mode: standalone)').matches,
      isSecureContext: window.isSecureContext,
      hasServiceWorker: 'serviceWorker' in navigator,
      userAgent: navigator.userAgent,
      cameraSupported: isCameraSupported
    });
  }, [isCameraSupported]);
  
  const handleFile = useCallback(async (file: File) => {
    if (import.meta.env.DEV) console.log('[UploadZone] File selected:', {
      name: file.name,
      size: file.size,
      type: file.type,
      timestamp: new Date().toISOString()
    });

    if (!file.type.startsWith("image/")) {
      toast.error(t('uploadZone.errors.invalidFile'));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error(t('uploadZone.errors.tooLarge'));
      return;
    }

    setIsProcessing(true);

    // Compress if > 1MB
    let processedFile = file;
    if (file.size > 1024 * 1024 && !isCompressing) {
      const reduction = Math.round((1 - processedFile.size / file.size) * 100);
      processedFile = await compressImage(file, {
        maxSizeMB: 2,
        maxWidthOrHeight: 1920,
      });
      if (reduction > 10) {
        if (import.meta.env.DEV) console.log(`Image compressed by ${reduction}%`);
      }
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setIsProcessing(false);
      onUpload(base64);
      haptic.success(); // P1.7 — confirmation tactile upload réussi
      toast.success(t('uploadZone.success'));
    };
    reader.onerror = () => setIsProcessing(false);
    reader.readAsDataURL(processedFile);
  }, [onUpload, t, compressImage, isCompressing, haptic]);
  
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);
  
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);
  
  const handleCamera = useCallback(async () => {
    const base64 = await capturePhoto();
    if (base64) {
      onUpload(base64);
    }
  }, [capturePhoto, onUpload]);
  
  return (
    <div className={`mx-auto ${value ? 'w-full max-w-[280px] sm:max-w-[320px] md:max-w-[360px] lg:max-w-[400px] xl:max-w-[420px]' : 'w-full max-w-2xl'}`}>
      <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDragging) {
              setIsDragging(true);
              haptic.light(); // P1.7 — tactile confirmation drag-over detected
            }
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => {
            if (fileInputRef.current && !isCompressing && !isCapturing && !isProcessing) {
              fileInputRef.current.click();
            }
          }}
          className={`block cursor-pointer transition-smooth ${
            isDragging ? "scale-[1.03]" : "hover:scale-[1.01]"
          }`}
        >
          <label htmlFor="file-input-upload" className="sr-only">Upload image</label>
          <input
            id="file-input-upload"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
          />

          {/* P1.7 — drag-over gets primary ring glow + pulse; resting hover gets subtle primary border + bg */}
          <div className={`border-2 border-dashed rounded-2xl transition-all duration-300 overflow-hidden ${
            isDragging
              ? "border-primary bg-primary/10 shadow-coral ring-4 ring-primary/30 ring-offset-2 ring-offset-background animate-pulse"
              : value
              ? "border-primary/40 hover:border-primary hover:shadow-lg"
              : "border-border hover:border-primary hover:bg-primary/5 hover:shadow-lg"
          }`}>
            {isProcessing ? (
              <div className="p-12 flex items-center justify-center">
                <RefinementLoader isActive={true} />
              </div>
            ) : value ? (
              <div className="aspect-square relative group">
                <img
                  src={value}
                  alt="preview"
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="text-white text-sm font-medium flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    {t('uploadZone.chooseFile')}
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-8 md:p-12">
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className={`w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isDragging ? "scale-110 bg-primary/20 shadow-glow" : "group-hover:scale-105"
                  }`}>
                    {isDragging ? (
                      <Upload className="w-8 h-8 text-primary animate-bounce" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-primary" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-lg font-semibold">
                      {isDragging ? t('uploadZone.drop') : t('uploadZone.upload')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('uploadZone.dragDrop')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t('uploadZone.supports')}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1 sm:flex-none"
                      disabled={isCompressing || isCapturing}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        if (fileInputRef.current) {
                          fileInputRef.current.click();
                        }
                      }}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {t('uploadZone.chooseFile')}
                    </Button>

                    {isCameraSupported && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={(e) => {
                          e.preventDefault();
                          handleCamera();
                        }}
                        className="flex-1 sm:flex-none"
                        disabled={isCapturing || isCompressing}
                      >
                        <Camera className="w-4 h-4 mr-2" />
                        {isCapturing ? 'Opening...' : 'Camera'}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };
  
  export default UploadZone;
