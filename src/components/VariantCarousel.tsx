import { useState, useRef } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ImageViewer } from "@/components/ImageViewer";
import { useLanguage } from "@/contexts/LanguageContext";
import { StrategyDetailView } from "@/components/StrategyDetailView";
import { Download, ZoomIn, ZoomOut, Move, X } from "lucide-react";

interface VariantCarouselProps {
  variants: Array<{
    url: string;
    model?: string;
  }>;
  variantScores?: Map<number, any>;
  currentScore: number;
  onSelect: (index: number) => void;
  isAnalyzing?: boolean;
  highlight?: boolean;
  strategies?: Array<{
    strategyIndex: number;
    name: string;
    approach: string;
    aspects: string[];
  }>;
}

export const VariantCarousel = ({
  variants,
  variantScores,
  currentScore,
  onSelect,
  isAnalyzing = false,
  highlight = false,
  strategies
}: VariantCarouselProps) => {
  const { t, language } = useLanguage();

  // 🔍 Zoom Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxVariantIdx, setLightboxVariantIdx] = useState<number | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = 100%, 2 = 200%, 4 = 400%
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const imageContainerRef = useRef<HTMLDivElement>(null);

  // 🔍 Open lightbox with zoom
  const openZoomLightbox = (idx: number, initialZoom: number = 1) => {
    setLightboxVariantIdx(idx);
    setZoomLevel(initialZoom);
    setPanPosition({ x: 0, y: 0 });
    setLightboxOpen(true);
  };

  // 🔍 Close lightbox
  const closeLightbox = () => {
    setLightboxOpen(false);
    setLightboxVariantIdx(null);
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
  };

  // 🔍 Zoom controls
  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev * 2, 8)); // Max x8
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => {
      const newZoom = prev / 2;
      if (newZoom <= 1) {
        setPanPosition({ x: 0, y: 0 }); // Reset pan when zooming out to 1x
      }
      return Math.max(newZoom, 1); // Min x1
    });
  };

  const handleSetZoom = (level: number) => {
    if (level <= 1) {
      setPanPosition({ x: 0, y: 0 });
    }
    setZoomLevel(level);
  };

  // 🔍 Pan handlers (drag to move when zoomed)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panPosition.x, y: e.clientY - panPosition.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomLevel > 1) {
      setPanPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // 🔍 Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoomLevel > 1 && e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - panPosition.x,
        y: e.touches[0].clientY - panPosition.y
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging && zoomLevel > 1 && e.touches.length === 1) {
      setPanPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Download handler
  const handleDownload = (url: string, idx: number) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `variant-${idx + 1}.png`;
    a.click();
  };

  // 🎯 Humaniser les aspects techniques avec support des emojis de priorité
  const humanizeAspect = (aspect: string): string => {
    // Extraire l'emoji de priorité si présent (🔥 = priority 1, ✨ = priority 3)
    const priorityMatch = aspect.match(/^(🔥|✨)\s+(.+)$/);
    if (priorityMatch) {
      const [, emoji, cleanAspect] = priorityMatch;
      const translated = humanizeAspectCore(cleanAspect);
      return `${emoji} ${translated}`;
    }

    return humanizeAspectCore(aspect);
  };

  const humanizeAspectCore = (aspect: string): string => {
    const translations: Record<string, string> = {
      // Lighting
      'dynamic_lighting': 'Éclairage dynamique',
      'soft_lighting': 'Éclairage doux',
      'dramatic_lighting': 'Éclairage dramatique',
      'natural_lighting': 'Éclairage naturel',
      'golden_hour': 'Heure dorée',
      'Golden Hour': 'Heure dorée',
      'backlit': 'Contre-jour',
      'lighting_adjustment': 'Ajustement éclairage',
      'studio_lighting': 'Éclairage studio',
      'cinematic_lighting': 'Éclairage cinématique',

      // Expression/Enhancement
      'expressive_enhancement': 'Expression rehaussée',
      'facial_harmony': 'Harmonie faciale',
      'skin_texture': 'Texture de peau',
      'Texture de peau': 'Texture de peau',
      'portrait_refinement': 'Raffinement portrait',
      'energetic_expression': 'Expression énergique',

      // Color
      'vibrant_colors': 'Couleurs vibrantes',
      'Couleurs Éclatantes': 'Couleurs éclatantes',
      'color_balance': 'Balance des couleurs',
      'warm_tones': 'Tons chauds',
      'cool_tones': 'Tons froids',
      'saturation_boost': 'Saturation renforcée',
      'vivid_palette': 'Palette vive',
      'color_adjustment': 'Ajustement couleurs',
      'color_enhancement': 'Renforcement couleurs',
      'color_pop': 'Couleurs vives',

      // Background
      'background_clarity': 'Clarté arrière-plan',
      'vibrant_landscape': 'Paysage vibrant',
      'depth_enhancement': 'Profondeur accentuée',
      'bokeh_effect': 'Effet bokeh',
      'epic_landscape': 'Paysage épique',
      'background_optimization': 'Optimisation arrière-plan',
      'professional_background': 'Fond professionnel',
      'Arrière-plan pro': 'Arrière-plan pro',
      'background_blur': 'Flou arrière-plan',

      // Sharpness/Detail
      'detail_enhancement': 'Détails renforcés',
      'sharpness_boost': 'Netteté augmentée',
      'clarity_improvement': 'Clarté améliorée',
      'Clarté Maximale': 'Clarté maximale',
      'ultra_sharp_details': 'Détails ultra-nets',
      'detail_sharpness': 'Netteté des détails',
      'sharpness_improvement': 'Amélioration netteté',
      'micro_sharpness': 'Micro-netteté',

      // Composition
      'dynamic_framing': 'Recadrage dynamique',
      'Recadrage Impactant': 'Recadrage impactant',
      'wide_framing': 'Cadrage large',
      'tight_framing': 'Cadrage serré',
      'composition': 'Composition',
      'composition_refinement': 'Raffinement composition',

      // Contrast
      'contrast_enhancement': 'Renforcement contraste',
      'dramatic_shadows': 'Ombres dramatiques',
      'cinematic_contrast': 'Contraste cinématique',
      'shadow_recovery': 'Récupération ombres',

      // Technical
      'exposure_correction': 'Correction exposition',
      'white_balance': 'Balance des blancs',
      'noise_reduction': 'Réduction bruit',

      // Polish (aspects subtils)
      'subtle_clarity': 'Clarté subtile',
      'micro_saturation_boost': 'Micro-saturation',
      'soft_shadows': 'Ombres douces',
      'tone_refinement': 'Raffinement tons',

      // Product
      'product_highlighting': 'Mise en valeur produit',
      'professional_polish': 'Finition professionnelle',
      'texture_refinement': 'Raffinement texture',
      'fabric_detail': 'Détails tissus',

      // Expression spécifiques
      'Éclairage Dynamique': 'Éclairage dynamique',
    };

    return translations[aspect] || aspect.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <Carousel className={`w-full ${highlight ? 'ring-2 ring-primary/40 rounded-lg animate-pulse' : ''}`}>
      <CarouselContent className="-ml-2 md:-ml-4">
        {variants.map((variant, idx) => {
          const variantData = variantScores?.get(idx);
          // Utiliser en priorité le score inline de la variante si présent
          const inlineScore = (variant as any)?.scores?.final_score ?? (variant as any)?.scores?.score;
          const score = inlineScore ?? variantData?.final_score ?? variantData?.score ?? currentScore;
          const scoreDisplay = typeof score === 'number' ? score : currentScore;

          // Calculer le delta à partir des scores arrondis affichés
          const displayedVariant = Number(scoreDisplay.toFixed(1));
          const displayedCurrent = Number(currentScore.toFixed(1));
          const improvement = displayedVariant - displayedCurrent;

          return (
            <CarouselItem key={idx} className="pl-2 md:pl-4 basis-4/5 sm:basis-3/4 md:basis-1/2">
              <div className="space-y-3">
                {/* Image miniature avec loupe */}
                <div className="relative group">
                  <img
                    src={variant.url}
                    alt={`Variant ${idx + 1}`}
                    className="w-full aspect-square object-cover rounded-lg border-2 border-border hover:border-primary transition-colors cursor-pointer"
                    onClick={() => openZoomLightbox(idx, 1)}
                  />

                  {/* Loupe pour agrandir (composant existant) */}
                  <ImageViewer
                    src={variant.url}
                    alt={`Variant ${idx + 1}`}
                  />

                  {/* 🔍 Zoom buttons (top-left on hover) */}
                  <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    {/* x2 Zoom button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openZoomLightbox(idx, 2);
                      }}
                      className="bg-black/60 hover:bg-black/80 backdrop-blur-sm px-2 py-1 rounded-full transition-all"
                      title={language === 'fr' ? 'Zoom x2' : 'Zoom x2'}
                    >
                      <span className="text-white text-xs font-bold">x2</span>
                    </button>

                    {/* x4 Zoom button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openZoomLightbox(idx, 4);
                      }}
                      className="bg-black/60 hover:bg-black/80 backdrop-blur-sm px-2 py-1 rounded-full transition-all"
                      title={language === 'fr' ? 'Zoom x4' : 'Zoom x4'}
                    >
                      <span className="text-white text-xs font-bold">x4</span>
                    </button>
                  </div>

                  {/* Badge score en bas à gauche */}
                  <div className="absolute bottom-2 left-2 bg-primary/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-primary-foreground/20">
                    <span className="text-white font-bold text-sm">
                      {scoreDisplay.toFixed(1)}/10
                    </span>
                  </div>

                  {/* 🎨 Badge "Score estimé" si fallback */}
                  {(variantData?.is_fallback_score || (variant as any)?.scores?.is_fallback_score) && (
                    <div className="absolute bottom-2 left-24 bg-amber-500/90 backdrop-blur-sm px-2 py-1 rounded-full border border-amber-600/30" title={(variantData?.fallback_reason || (variant as any)?.scores?.fallback_reason) || 'Score estimé - analyse partielle'}>
                      <span className="text-white text-xs font-semibold">
                        ⚠️ Estimé
                      </span>
                    </div>
                  )}

                  {/* Badge amélioration (si meilleur que le score actuel) */}
                  {improvement > 0 && (
                    <div className="absolute top-2 right-12 bg-green-500/90 backdrop-blur-sm px-2 py-1 rounded-full">
                      <span className="text-white text-xs font-bold">
                        +{improvement.toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>

                {/* 🎯 Strategy details */}
                {(() => {
                  const variantStrategy = (variant as any).strategy;
                  const fallbackStrategy = strategies && strategies[idx];
                  const strategySource = variantStrategy || fallbackStrategy;

                  if (!strategySource) return null;

                  return (
                    <StrategyDetailView
                      strategy={{
                        strategyName: variantStrategy?.name || fallbackStrategy?.name || `Combinaison ${idx + 1}`,
                        improvementApproach: variantStrategy?.description || fallbackStrategy?.approach || '',
                        combinedAspects: variantStrategy?.aspects || fallbackStrategy?.aspects || [],
                        weightDistribution: (variantStrategy as any)?.weightDistribution || (fallbackStrategy as any)?.weightDistribution
                      }}
                      variantIndex={idx}
                      variantScore={scoreDisplay}
                      currentScore={currentScore}
                    />
                  );
                })()}

                {/* Bouton sélectionner */}
                <Button
                  onClick={() => onSelect(idx)}
                  className="w-full"
                  disabled={isAnalyzing}
                >
                  {t('enhancement.selectVariant')} {idx + 1}
                </Button>
              </div>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselPrevious className="left-0" />
      <CarouselNext className="right-0" />

      {/* 🔍 ZOOM LIGHTBOX - Pure visual zoom with pan */}
      {lightboxOpen && lightboxVariantIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={closeLightbox}
        >
          {/* Image container with zoom and pan */}
          <div
            ref={imageContainerRef}
            className="relative w-full h-full overflow-hidden flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ cursor: zoomLevel > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
          >
            {/* Zoomed image */}
            <img
              src={variants[lightboxVariantIdx].url}
              alt={`Variant ${lightboxVariantIdx + 1} - Zoom x${zoomLevel}`}
              className="max-w-none select-none"
              style={{
                transform: `scale(${zoomLevel}) translate(${panPosition.x / zoomLevel}px, ${panPosition.y / zoomLevel}px)`,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                maxHeight: '100vh',
                maxWidth: '100vw',
              }}
              draggable={false}
            />
          </div>

          {/* Close button (top right) */}
          <button
            onClick={closeLightbox}
            className="absolute top-4 right-4 z-10 bg-white/20 hover:bg-white/40 backdrop-blur-sm p-3 rounded-full transition-all"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          {/* Info badge (top left) */}
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full">
            <span className="text-white text-sm font-medium">
              Variante {lightboxVariantIdx + 1} • Zoom x{zoomLevel}
            </span>
          </div>

          {/* Zoom controls (bottom center) */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-black/70 backdrop-blur-sm px-4 py-3 rounded-full">
            {/* Zoom out */}
            <button
              onClick={(e) => { e.stopPropagation(); handleZoomOut(); }}
              disabled={zoomLevel <= 1}
              className="p-2 rounded-full hover:bg-white/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              title={language === 'fr' ? 'Dézoomer' : 'Zoom out'}
            >
              <ZoomOut className="w-5 h-5 text-white" />
            </button>

            {/* Zoom level buttons */}
            {[1, 2, 4].map((level) => (
              <button
                key={level}
                onClick={(e) => { e.stopPropagation(); handleSetZoom(level); }}
                className={`px-3 py-1 rounded-full text-sm font-bold transition-all ${
                  zoomLevel === level
                    ? 'bg-primary text-white'
                    : 'bg-white/20 text-white hover:bg-white/40'
                }`}
              >
                x{level}
              </button>
            ))}

            {/* Zoom in */}
            <button
              onClick={(e) => { e.stopPropagation(); handleZoomIn(); }}
              disabled={zoomLevel >= 8}
              className="p-2 rounded-full hover:bg-white/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              title={language === 'fr' ? 'Zoomer' : 'Zoom in'}
            >
              <ZoomIn className="w-5 h-5 text-white" />
            </button>

            {/* Separator */}
            <div className="w-px h-6 bg-white/30 mx-1" />

            {/* Download button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDownload(variants[lightboxVariantIdx].url, lightboxVariantIdx);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold bg-blue-500 text-white hover:bg-blue-600 transition-all"
            >
              <Download className="w-4 h-4" />
              {language === 'fr' ? 'Télécharger' : 'Download'}
            </button>
          </div>

          {/* Pan instruction (when zoomed) */}
          {zoomLevel > 1 && (
            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex items-center gap-2 bg-black/50 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <Move className="w-4 h-4 text-white/70" />
              <span className="text-white/70 text-xs">
                {language === 'fr' ? 'Glissez pour déplacer' : 'Drag to pan'}
              </span>
            </div>
          )}
        </div>
      )}
    </Carousel>
  );
};
