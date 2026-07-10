import { Link } from 'react-router-dom';
import markUrl from '@/assets/brand/glowrate-mark.svg';

interface LogoProps {
  className?: string;
  /** 'lg' = landing-page lockup, slightly larger than the app-wide default. */
  size?: 'default' | 'lg';
}

/**
 * GlowRate lockup — brand refresh 2026-07-09 (V41 "Obsidian & Porcelain").
 * Monogram tile (crisp vector at every size) + native-text wordmark so it stays
 * pixel-perfect and theme-adaptive in both light and dark. The delivered
 * horizontal wordmark vector ships a duplicated/offset layer that ghosts on light
 * backgrounds, so the wordmark is rendered as text (matching SidebarNav) rather
 * than the defective SVG. See docs/reports/BRAND_REFRESH_VISUAL_DIRECTION_*.
 */
const Logo = ({ className = '', size = 'default' }: LogoProps) => (
  <Link
    to="/"
    className={`flex items-center gap-2.5 shrink-0 no-underline hover:opacity-90 transition-opacity ${className}`}
    aria-label="GlowRate Home"
  >
    <img
      src={markUrl}
      alt=""
      aria-hidden="true"
      className={`${size === 'lg' ? 'h-11 w-11 lg:h-12 lg:w-12' : 'h-9 w-9 lg:h-10 lg:w-10'} object-contain rounded-[22%]`}
      draggable={false}
    />
    <span className={`font-heading ${size === 'lg' ? 'text-[26px] lg:text-[30px]' : 'text-[22px] lg:text-[26px]'} leading-none tracking-tight text-foreground`}>
      Glow<span className="text-primary">Rate</span>
    </span>
  </Link>
);

export default Logo;
