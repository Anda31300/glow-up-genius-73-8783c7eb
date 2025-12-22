import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Square,
  Smartphone,
  Monitor,
  RectangleHorizontal,
  ImageIcon
} from "lucide-react";

export type AspectRatio = 'original' | '1:1' | '4:5' | '9:16' | '16:9';

interface AspectRatioSelectorProps {
  value: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
  disabled?: boolean;
}

/**
 * AspectRatioSelector - Outpainting Ratio Selector
 *
 * Allows users to select target aspect ratio for image extension.
 * Used for scene extension/outpainting in Faithful mode.
 */
export const AspectRatioSelector = ({
  value,
  onChange,
  disabled = false
}: AspectRatioSelectorProps) => {
  const ratios: { id: AspectRatio; label: string; icon: React.ReactNode; description: string }[] = [
    {
      id: 'original',
      label: 'Original',
      icon: <ImageIcon className="w-4 h-4" />,
      description: 'Keep original ratio'
    },
    {
      id: '1:1',
      label: '1:1',
      icon: <Square className="w-4 h-4" />,
      description: 'Square'
    },
    {
      id: '4:5',
      label: '4:5',
      icon: <RectangleHorizontal className="w-4 h-4 rotate-90" />,
      description: 'Portrait (Instagram)'
    },
    {
      id: '9:16',
      label: '9:16',
      icon: <Smartphone className="w-4 h-4" />,
      description: 'Story/Reel'
    },
    {
      id: '16:9',
      label: '16:9',
      icon: <Monitor className="w-4 h-4" />,
      description: 'Widescreen'
    },
  ];

  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Aspect Ratio (Outpainting)</Label>

      <div className="grid grid-cols-5 gap-1 p-1 bg-muted/30 rounded-lg">
        {ratios.map((ratio) => (
          <Button
            key={ratio.id}
            type="button"
            variant={value === ratio.id ? 'default' : 'ghost'}
            size="sm"
            onClick={() => !disabled && onChange(ratio.id)}
            disabled={disabled}
            className={`flex flex-col items-center gap-1 h-auto py-2 px-1 transition-all ${
              value === ratio.id
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-muted'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            title={ratio.description}
          >
            {ratio.icon}
            <span className="text-[10px] font-medium">{ratio.label}</span>
          </Button>
        ))}
      </div>

      <p className="text-[10px] text-muted-foreground leading-tight">
        {value === 'original'
          ? 'Image will keep its original dimensions'
          : `Image will be extended to ${value} format (outpainting)`
        }
      </p>
    </div>
  );
};
