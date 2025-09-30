import { useCallback, useState } from "react";
import { Upload, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface UploadZoneProps {
  onUpload: (base64: string) => void;
}

const UploadZone = ({ onUpload }: UploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  
  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image size must be less than 10MB");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      onUpload(base64);
      toast.success("Image uploaded successfully!");
    };
    reader.readAsDataURL(file);
  }, [onUpload]);
  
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
  
  return (
    <div className="w-full max-w-2xl mx-auto">
      <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`block cursor-pointer transition-smooth ${
            isDragging ? "scale-105" : ""
          }`}
        >
          <input
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
          />
          
          <div className={`p-12 border-2 border-dashed rounded-2xl transition-smooth ${
            isDragging 
              ? "border-primary bg-primary/5 shadow-coral" 
              : "border-border hover:border-primary hover:bg-primary/5"
          }`}>
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                {isDragging ? (
                  <Upload className="w-8 h-8 text-primary animate-bounce" />
                ) : (
                  <ImageIcon className="w-8 h-8 text-primary" />
                )}
              </div>
              
              <div className="space-y-2">
                <p className="text-lg font-semibold">
                  {isDragging ? "Drop your image here" : "Upload an image"}
                </p>
                <p className="text-sm text-muted-foreground">
                  Drag & drop or click to browse
                </p>
                <p className="text-xs text-muted-foreground">
                  Supports: JPG, PNG, WEBP (Max 10MB)
                </p>
              </div>
              
              <Button 
                type="button"
                variant="outline"
                className="mt-4"
              >
                Choose File
              </Button>
            </div>
          </div>
        </label>
      </div>
    );
  };
  
  export default UploadZone;
