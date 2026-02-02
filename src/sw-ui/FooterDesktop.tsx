import React, { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface FooterDesktopProps extends React.HTMLAttributes<HTMLElement> {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  printHidden?: boolean;
  heightClass?: string;
}

const FooterDesktop = React.forwardRef<HTMLElement, FooterDesktopProps>(
  ({ left, center, right, className, printHidden = true, heightClass = 'h-16 sm:h-20', ...props }, ref) => {
    return (
      <footer
        ref={ref as any}
        className={cn(
          'bg-black border-t border-white/10 z-50',
          printHidden ? 'print:hidden' : '',
          className
        )}
        {...props}
      >
        <div className={cn('px-3 sm:px-6 lg:px-[25px] flex items-center justify-between w-full relative min-w-0', heightClass)}>
          <div className="flex items-center gap-3 shrink-0 min-w-0">{left}</div>
          <div className="flex items-center gap-2">{center}</div>
          <div className="flex items-center gap-2">{right}</div>
        </div>
      </footer>
    );
  }
);
FooterDesktop.displayName = 'FooterDesktop';

export { FooterDesktop };
