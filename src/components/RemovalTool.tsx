import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { X, Trash2, Check, AlertCircle } from "lucide-react";

export interface RemovalPoint {
  x: number; // Normalized 0-1 (0 = left, 1 = right)
  y: number; // Normalized 0-1 (0 = top, 1 = bottom)
  id: string;
}

interface RemovalToolProps {
  imageUrl: string;
  removalPoints: RemovalPoint[];
  onPointsChange: (points: RemovalPoint[]) => void;
  disabled?: boolean;
}

/**
 * RemovalTool - Magic Eraser for surgical object/person removal
 *
 * FAITHFUL MODE ONLY - User clicks on image to mark objects/people to remove.
 * Points are sent to Gemini for semantic translation (coordinates -> object names).
 * The AI then surgically removes identified objects and inpaints the background.
 *
 * @warning When removalPoints.length > 0, Creative mode MUST be locked/disabled.
 */
export const RemovalTool = ({
  imageUrl,
  removalPoints,
  onPointsChange,
  disabled = false
}: RemovalToolProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localPoints, setLocalPoints] = useState<RemovalPoint[]>(removalPoints);
  const imageRef = useRef<HTMLImageElement>(null);

  // Handle click on image to add a removal point
  const handleImageClick = useCallback((e: React.MouseEvent<HTMLImageElement>) => {
    if (disabled) return;

    const img = imageRef.current;
    if (!img) return;

    const rect = img.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    // Clamp to 0-1 range
    const normalizedX = Math.max(0, Math.min(1, x));
    const normalizedY = Math.max(0, Math.min(1, y));

    const newPoint: RemovalPoint = {
      x: normalizedX,
      y: normalizedY,
      id: `point-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    setLocalPoints(prev => [...prev, newPoint]);
  }, [disabled]);

  // Remove a specific point
  const removePoint = useCallback((pointId: string) => {
    setLocalPoints(prev => prev.filter(p => p.id !== pointId));
  }, []);

  // Clear all points
  const clearAllPoints = useCallback(() => {
    setLocalPoints([]);
  }, []);

  // Confirm and apply points
  const handleConfirm = useCallback(() => {
    onPointsChange(localPoints);
    setIsModalOpen(false);
  }, [localPoints, onPointsChange]);

  // Cancel and revert to original points
  const handleCancel = useCallback(() => {
    setLocalPoints(removalPoints);
    setIsModalOpen(false);
  }, [removalPoints]);

  // Open modal
  const handleOpen = useCallback(() => {
    setLocalPoints(removalPoints);
    setIsModalOpen(true);
  }, [removalPoints]);

  const hasPoints = removalPoints.length > 0;

  return (
    <>
      {/* Trigger Button */}
      <div className="space-y-2">
        <Button
          type="button"
          variant={hasPoints ? 'default' : 'outline'}
          size="sm"
          onClick={handleOpen}
          disabled={disabled}
          className={`w-full flex items-center gap-2 ${
            hasPoints ? 'bg-destructive hover:bg-destructive/90' : ''
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <X className="w-4 h-4" />
          <span className="text-sm">
            {hasPoints
              ? `Remove ${removalPoints.length} item${removalPoints.length > 1 ? 's' : ''}`
              : 'Magic Eraser'
            }
          </span>
        </Button>

        {/* Warning message */}
        <p className="text-[10px] text-destructive leading-tight flex items-center gap-1">
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          Only for FAITHFUL mode
        </p>
      </div>

      {/* Removal Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <X className="w-5 h-5 text-destructive" />
              Magic Eraser - Click to Mark Items for Removal
            </DialogTitle>
            <DialogDescription>
              Click on objects or people you want to remove. The AI will identify and surgically erase them.
            </DialogDescription>
          </DialogHeader>

          {/* Image with Click Markers */}
          <div className="relative flex-1 min-h-0 overflow-auto">
            <div className="relative inline-block">
              <img
                ref={imageRef}
                src={imageUrl}
                alt="Click to mark items for removal"
                className="max-w-full max-h-[60vh] object-contain cursor-crosshair"
                onClick={handleImageClick}
                draggable={false}
              />

              {/* Render markers */}
              {localPoints.map((point) => (
                <div
                  key={point.id}
                  className="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
                  style={{
                    left: `${point.x * 100}%`,
                    top: `${point.y * 100}%`
                  }}
                >
                  {/* Outer ring */}
                  <div className="absolute w-8 h-8 rounded-full border-2 border-destructive bg-destructive/20 animate-pulse" />
                  {/* Inner cross */}
                  <X className="w-4 h-4 text-destructive relative z-10" />
                  {/* Remove button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removePoint(point.id);
                    }}
                    className="absolute -top-2 -right-2 w-5 h-5 bg-destructive text-white rounded-full flex items-center justify-center hover:bg-destructive/80 transition-colors"
                    title="Remove this marker"
                    aria-label="Remove marker"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Point Counter */}
          {localPoints.length > 0 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground py-2 border-t">
              <span>{localPoints.length} item{localPoints.length > 1 ? 's' : ''} marked for removal</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearAllPoints}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Clear all
              </Button>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              className="bg-destructive hover:bg-destructive/90"
              disabled={localPoints.length === 0}
            >
              <Check className="w-4 h-4 mr-1" />
              Confirm Removal ({localPoints.length})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
