import React from 'react';
import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  showSubtitle?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  lightText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  showSubtitle = false, 
  size = 'md',
  lightText = false
}) => {
  
  const sizeClasses = {
    sm: {
      circle: 'w-8 h-8',
      svg: 'w-5 h-5',
      title1: 'text-base',
      title2: 'text-sm',
      gap: 'gap-2',
      subtitle: 'text-[9px]'
    },
    md: {
      circle: 'w-10 h-10',
      svg: 'w-6 h-6',
      title1: 'text-xl',
      title2: 'text-base',
      gap: 'gap-3',
      subtitle: 'text-[10px]'
    },
    lg: {
      circle: 'w-14 h-14',
      svg: 'w-8 h-8',
      title1: 'text-3xl',
      title2: 'text-xl',
      gap: 'gap-4',
      subtitle: 'text-xs'
    },
    xl: {
      circle: 'w-20 h-20',
      svg: 'w-12 h-12',
      title1: 'text-4xl',
      title2: 'text-2xl',
      gap: 'gap-5',
      subtitle: 'text-sm'
    }
  };

  const s = sizeClasses[size];

  return (
    <Link to="/" className={`inline-flex items-center ${s.gap} ${className}`}>
      
      {/* Ganesha Icon in Circle */}
      <div className={`${s.circle} rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-500/30 flex-shrink-0`}>
        <svg 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="1.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          className={s.svg}
        >
          {/* Stylized Ganesha outline */}
          <path d="M12 2c-.5 0-1 .5-1 1v2c-2.5.5-4 2.5-4 5v1c-1 0-2 .5-2 1.5s1 1.5 2 1.5v1c0 2 1.5 3.5 3 4v1c0 1 .5 2 1 2s1-1 1-2v-3c0-.5-.5-1-1-1s-1 .5-1 1v2c-1-.5-1.5-1.5-1.5-2.5v-1c1 0 2-.5 2-1.5s-1-1.5-2-1.5v-1c0-1.5 1-3 2.5-3.5H12" />
          <path d="M12 2c.5 0 1 .5 1 1v2c2.5.5 4 2.5 4 5v1c1 0 2 .5 2 1.5s-1 1.5-2 1.5v1c0 2-1.5 3.5-3 4v1c0 1-.5 2-1 2s-1-1-1-2v-3c0-.5.5-1 1-1s1 .5 1 1v2c1-.5 1.5-1.5 1.5-2.5v-1c-1 0-2-.5-2-1.5s1-1.5 2-1.5v-1c0-1.5-1-3-2.5-3.5H12" />
          <circle cx="12" cy="11" r="1" fill="currentColor" stroke="none" />
          <path d="M11 5h2" />
          <path d="M10 3h4" />
        </svg>
      </div>

      {/* Brand Text */}
      <div className="flex flex-col justify-center">
        <div className="leading-none flex flex-col font-sans tracking-tight">
          <span className={`${s.title1} font-extrabold ${lightText ? 'text-white' : 'text-slate-900 dark:text-white'}`}>Bappa</span>
          <span className={`${s.title2} font-bold text-orange-500`}>Fund Manager</span>
        </div>
        
        {showSubtitle && (
          <span className={`${s.subtitle} text-slate-500 dark:text-slate-400 mt-1 font-medium tracking-wide`}>
            Digital Seva, Transparent Prabandh
          </span>
        )}
      </div>

    </Link>
  );
};
