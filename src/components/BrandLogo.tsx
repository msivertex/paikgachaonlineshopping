import React from 'react';

const POS_WEBSITE_LOGO = '/assets/aistudio/pos-website-logo_f8d18de4.png';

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
  // Sizing variants tailored for pristine clarity and undistorted 1:1 aspect ratio
  let defaultImgClass = 'h-12 md:h-14 w-auto object-contain';

  if (variant === 'sidebar') {
    defaultImgClass = 'h-12 md:h-14 w-auto object-contain';
  } else if (variant === 'footer') {
    defaultImgClass = 'h-14 md:h-16 w-auto object-contain bg-white p-1.5 rounded-xl shadow-xs';
  } else if (variant === 'invoice') {
    defaultImgClass = 'h-14 md:h-16 w-auto object-contain';
  }

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        id="pos-official-brand-logo"
        src={POS_WEBSITE_LOGO}
        alt="Paikgacha Online Shopping"
        className={`${defaultImgClass} ${imgClassName} transition-transform duration-200 hover:scale-[1.02]`}
        loading="eager"
        decoding="async"
      />
    </div>
  );
};
