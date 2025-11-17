/**
 * PlasmaBackground Component
 *
 * Multi-layer animated plasma gradient background for GlowRate Clean Plasma theme.
 * Features 4 layers with smooth organic motion and blend modes for depth.
 * Optimized for performance with GPU acceleration and reduced motion support.
 */

import React from 'react';

const PlasmaBackground: React.FC = () => {
  return (
    <div className="plasma-bg">
      {/* Layer 1 - Large Organic Blob */}
      <div className="plasma-layer-1" />

      {/* Layer 2 - Medium Glow */}
      <div className="plasma-layer-2" />

      {/* Layer 3 - Accent Highlight */}
      <div className="plasma-layer-3" />

      {/* Layer 4 - Subtle Accent Glow */}
      <div className="plasma-layer-4" />
    </div>
  );
};

export default PlasmaBackground;
