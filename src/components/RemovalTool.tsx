import { useState, useRef, useCallback, useEffect } from "react";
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
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [localPoints, setLocalPoints] = useState<RemovalPoint[]>(removalPoints);
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Keyboard accessibility state
  const [keyboardCursorPos, setKeyboardCursorPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const isMouseDownRef = useRef(false);

  // Track whether focus came from keyboard (not mouse)
  const handleMouseDownOnContainer = useCallback(() => {
    isMouseDownRef.current = true;
  }, []);

  const handleFocus = useCallback(() => {
    // Only show keyboard cursor if focus was NOT triggered by a mouse click
    if (!isMouseDownRef.current) {
      setIsKeyboardFocused(true);
    }
    isMouseDownRef.current = false;
  }, []);

  const handleBlur = useCallback(() => {
    setIsKeyboardFocused(false);
    isMouseDownRef.current = false;
  }, []);

  // Reset keyboard focus state when modal closes
  useEffect(() => {
    if (!isModalOpen) {
      setIsKeyboardFocused(false);
      setKeyboardCursorPos({ x: 50, y: 50 });
    }
  }, [isModalOpen]);

  // Add a removal point at a given normalized (0-1) position
  const addPointAtPosition = useCallback((normalizedX: number, normalizedY: number) => {
    const clampedX = Math.max(0, Math.min(1, normalizedX));
    const clampedY = Math.max(0, Math.min(1, normalizedY));

    const newPoint: RemovalPoint = {
      x: clampedX,
      y: clampedY,
      id: `point-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };

    setLocalPoints(prev => [...prev, newPoint]);
  }, []);

  // Handle click on image to add a removal point
  const handleImageClick = useCallback((e: React.MouseEvent<HTMLImageElement>) => {
    if (disabled) return;

    const img = imageRef.current;
    if (!img) return;

    const rect = img.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    addPointAtPosition(x, y);
  }, [disabled, addPointAtPosition]);

  // Handle keyboard navigation within the image container
  const CURSOR_STEP = 2; // percentage step for arrow key movement

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    switch (e.key) {
      case 'ArrowUp':
        e.preventDefault();
        setIsKeyboardFocused(true);
        setKeyboardCursorPos(prev => ({
          ...prev,
          y: Math.max(0, prev.y - CURSOR_STEP)
        }));
        break;
      case 'ArrowDown':
        e.preventDefault();
        setIsKeyboardFocused(true);
        setKeyboardCursorPos(prev => ({
          ...prev,
          y: Math.min(100, prev.y + CURSOR_STEP)
        }));
        break;
      case 'ArrowLeft':
        e.preventDefault();
        setIsKeyboardFocused(true);
        setKeyboardCursorPos(prev => ({
          ...prev,
          x: Math.max(0, prev.x - CURSOR_STEP)
        }));
        break;
      case 'ArrowRight':
        e.preventDefault();
        setIsKeyboardFocused(true);
        setKeyboardCursorPos(prev => ({
          ...prev,
          x: Math.min(100, prev.x + CURSOR_STEP)
        }));
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        // Place a removal point at the current keyboard cursor position
        addPointAtPosition(keyboardCursorPos.x / 100, keyboardCursorPos.y / 100);
        break;
      case 'Escape':
        e.preventDefault();
        // Remove the last placed point
        setLocalPoints(prev => {
          if (prev.length === 0) return prev;
          return prev.slice(0, -1);
        });
        break;
      default:
        break;
    }
  }, [disabled, keyboardCursorPos, addPointAtPosition]);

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
              ? (t('removal.button.removeCount') as string).replace('{count}', String(removalPoints.length))
              : t('removal.button.label')
            }
          </span>
        </Button>

        {/* Warning message */}
        <p className="text-[10px] text-destructive leading-tight flex items-center gap-1">
          <AlertCircle className="w-3 h-3 flex-shrink-0" />
          {t('removal.warning')}
        </p>
      </div>

      {/* Removal Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <X className="w-5 h-5 text-destructive" />
              {t('removal.dialog.title')}
            </DialogTitle>
            <DialogDescription>
              {t('removal.dialog.description')}
            </DialogDescription>
          </DialogHeader>

          {/* Image with Click Markers */}
          <div className="relative flex-1 min-h-0 overflow-auto">
            {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
            <div
              ref={containerRef}
              className="relative inline-block outline-none"
              tabIndex={0}
              role="application"
              aria-label={
                `Image removal tool. Use arrow keys to move the crosshair cursor, ` +
                `Enter or Space to place a removal marker, Escape to undo the last marker. ` +
                `${localPoints.length} marker${localPoints.length !== 1 ? 's' : ''} placed.`
              }
              aria-roledescription="image removal canvas"
              onKeyDown={handleKeyDown}
              onMouseDown={handleMouseDownOnContainer}
              onFocus={handleFocus}
              onBlur={handleBlur}
            >
              <img
                ref={imageRef}
                src={imageUrl}
                alt="Click to mark items for removal"
                className="max-w-full max-h-[60vh] object-contain cursor-crosshair select-none"
                onClick={handleImageClick}
                draggable={false}
              />

              {/* Render markers */}
              {localPoints.map((point) => (
                <div
                  key={point.id}
                  className="absolute w-11 h-11 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
                  style={{
                    left: `${point.x * 100}%`,
                    top: `${point.y * 100}%`
                  }}
                >
                  {/* Outer ring */}
                  <div className="absolute w-11 h-11 rounded-full border-2 border-destructive bg-destructive/20 animate-pulse" />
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

              {/* Keyboard crosshair cursor - only visible during keyboard navigation */}
              {isKeyboardFocused && (
                <div
                  className="absolute pointer-events-none z-20"
                  style={{
                    left: `${keyboardCursorPos.x}%`,
                    top: `${keyboardCursorPos.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  aria-hidden="true"
                >
                  {/* Horizontal crosshair line */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '24px',
                      height: '2px',
                      backgroundColor: '#3b82f6',
                      transform: 'translate(-50%, -50%)',
                      boxShadow: '0 0 3px rgba(59, 130, 246, 0.8)',
                    }}
                  />
                  {/* Vertical crosshair line */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '2px',
                      height: '24px',
                      backgroundColor: '#3b82f6',
                      transform: 'translate(-50%, -50%)',
                      boxShadow: '0 0 3px rgba(59, 130, 246, 0.8)',
                    }}
                  />
                  {/* Center dot */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '6px',
                      height: '6px',
                      backgroundColor: '#3b82f6',
                      borderRadius: '50%',
                      transform: 'translate(-50%, -50%)',
                      boxShadow: '0 0 6px rgba(59, 130, 246, 0.9)',
                    }}
                  />
                  {/* Outer ring for visibility */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: '20px',
                      height: '20px',
                      border: '1.5px solid #3b82f6',
                      borderRadius: '50%',
                      transform: 'translate(-50%, -50%)',
                      opacity: 0.7,
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Point Counter */}
          {localPoints.length > 0 && (
            <div className="flex items-center justify-between text-sm text-muted-foreground py-2 border-t">
              <span>{(t('removal.counter') as string).replace('{count}', String(localPoints.length))}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearAllPoints}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-1" />
                {t('removal.clearAll')}
              </Button>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleConfirm}
              className="bg-destructive hover:bg-destructive/90"
              disabled={localPoints.length === 0}
            >
              <Check className="w-4 h-4 mr-1" />
              {(t('removal.confirm') as string).replace('{count}', String(localPoints.length))}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
