import React from 'react';
import { cn } from '@/lib/utils';

export interface StandardPageLayoutProps {
  title: string;
  subtitle?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  titleClassName?: string;
  contentClassName?: string;
  theme?: 'blue' | 'olive';
}

export const StandardPageLayout: React.FC<StandardPageLayoutProps> = ({
  title,
  subtitle,
  header,
  footer,
  children,
  className,
  titleClassName,
  contentClassName,
  theme = 'blue'
}) => {
  return (
    <div className={cn("w-full flex-1 min-h-0 text-white transition-colors duration-500 flex flex-col p-2 sm:p-4", `theme-${theme}`, className)}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Mono:wght@400;700&display=swap');
        .gantt-title { font-family: 'Bebas Neue', sans-serif; letter-spacing: 0.1em; }
        .gantt-body { font-family: 'Space Mono', monospace; }
        .TitoliMobile { font-family: 'Bebas Neue', sans-serif; letter-spacing: 0.1em; }
        .TitoliTablet { font-family: 'Bebas Neue', sans-serif; letter-spacing: 0.1em; font-size: 1.875rem; line-height: 2.25rem; }
        @media (max-width: 639px) {
          .TitoliMobile { font-size: 2.125rem; line-height: 2.55rem; }
        }
        @media (min-width: 640px) and (max-width: 767px) {
          .TitoliMobile { font-size: 2.55rem; line-height: 3.4rem; }
        }
        @media (min-width: 768px) and (max-width: 1023px) {
          .TitoliMobile { font-size: 6.375rem; line-height: 7.65rem; }
        }
      `}</style>
      
      <div className="mb-6 flex-shrink-0 px-[10px] md:px-6">
        <div className="flex items-center gap-4 mb-2">
            {header && (
                <div className="flex-shrink-0">
                    {header}
                </div>
            )}
            <h1 className={cn("gantt-title text-xl sm:text-2xl md:text-6xl text-white tracking-wider uppercase break-words px-0", titleClassName)}>
            {title}
            </h1>
        </div>
        {subtitle && (
          <p className="gantt-body text-[10px] sm:text-xs md:text-sm text-gray-500 uppercase tracking-widest break-words px-0">
            {subtitle}
          </p>
        )}
      </div>

      <div className={cn("flex-grow flex flex-col min-h-0 relative", contentClassName)}>
        {children}
      </div>

      {footer && (
        <div className="mt-4 pt-4 border-t border-white/10 flex-shrink-0">
          {footer}
        </div>
      )}
    </div>
  );
};
