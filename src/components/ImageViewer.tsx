import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { ZoomIn } from "lucide-react";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface ImageViewerProps {
  src: string;
  trigger?: React.ReactNode;
  alt?: string;
}

export const ImageViewer = ({ src, trigger, alt = "Image" }: ImageViewerProps) => (
  <Dialog>
    <DialogTrigger asChild>
      {trigger || (
        <button className="absolute top-2 right-2 p-2 bg-black/50 rounded-full hover:bg-black/70 transition-colors z-10" aria-label="Zoom image">
          <ZoomIn className="w-5 h-5 text-white" />
        </button>
      )}
    </DialogTrigger>
    <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 border-none bg-black/95">
      {/* 🔧 FIX: Hidden title for accessibility (screen readers) */}
      <VisuallyHidden>
        <DialogTitle>Aperçu de l'image : {alt}</DialogTitle>
      </VisuallyHidden>
      <div className="relative w-full h-full flex items-center justify-center p-4">
        <img
          src={src}
          alt={alt}
          decoding="async"
          className="max-w-full max-h-[90vh] object-contain rounded-lg"
        />
      </div>
    </DialogContent>
  </Dialog>
);
