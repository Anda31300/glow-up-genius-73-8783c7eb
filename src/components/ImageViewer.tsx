import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { ZoomIn } from "lucide-react";

interface ImageViewerProps {
  src: string;
  trigger?: React.ReactNode;
  alt?: string;
}

export const ImageViewer = ({ src, trigger, alt = "Image" }: ImageViewerProps) => (
  <Dialog>
    <DialogTrigger asChild>
      {trigger || (
        <button className="absolute top-2 right-2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors z-10">
          <ZoomIn className="w-5 h-5 text-white" />
        </button>
      )}
    </DialogTrigger>
    <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 border-none bg-black/95">
      <div className="relative w-full h-full flex items-center justify-center p-4">
        <img 
          src={src} 
          alt={alt}
          className="max-w-full max-h-[90vh] object-contain rounded-lg" 
        />
      </div>
    </DialogContent>
  </Dialog>
);
