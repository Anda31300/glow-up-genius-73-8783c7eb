import { Link } from 'react-router-dom';
import logoAsset from '@/assets/brand/glowrate-logo-final-coral-true-transparent.png';

interface LogoProps {
  className?: string;
}

const Logo = ({ className = '' }: LogoProps) => (
  <Link
    to="/"
    className={`flex items-center shrink-0 no-underline hover:opacity-90 transition-opacity ${className}`}
    aria-label="GlowRate Home"
  >
    <img
      src={logoAsset}
      alt="GlowRate"
      className="w-[168px] max-h-[54px] lg:w-[196px] lg:max-h-[64px] h-auto object-contain"
      draggable={false}
    />
  </Link>
);

export default Logo;
