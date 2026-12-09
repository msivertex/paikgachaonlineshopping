import React from 'react';
import logoImg from '../assets/92613.png';

interface BrandLogoProps {
  className?: string;
  imgClassName?: string;
  variant?: 'header' | 'sidebar' | 'footer' | 'invoice';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  imgClassName = '',
  variant = 'header',
}) => {
  // Sizing variants tailored for pristine clarity and aspect ratio
  let defaultImgClass = 'h-10 md:h-12 w-auto object-contain';

  if (variant === 'sidebar') {
    defaultImgClass = 'h-10 md:h-12 w-auto object-contain';
  } else if (variant === 'footer') {
    defaultImgClass = 'h-12 md:h-14 w-auto object-contain bg-white p-1 rounded-xl shadow-xs';
  } else if (variant === 'invoice') {
    defaultImgClass = 'h-12 md:h-14 w-auto object-contain';
  }

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        id="pos-official-brand-logo"
        src={logoImg || '/92613.png'}
        alt="Paikgacha Online Shopping (POS)"
        className={`${defaultImgClass} ${imgClassName} transition-transform duration-200 hover:scale-[1.02]`}
        loading="eager"
        decoding="async"
      />
    </div>
  );
};
