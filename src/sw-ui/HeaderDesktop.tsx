import React, { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface HeaderDesktopProps extends React.HTMLAttributes<HTMLElement> {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  sticky?: boolean;
  printHidden?: boolean;
  heightClass?: string;
}

const HeaderDesktop = React.forwardRef<HTMLElement, HeaderDesktopProps>(
  ({ left, center, right, className, sticky = true, printHidden = true, heightClass = 'h-16 sm:h-20', ...props }, ref) => {
    return (
      <header
        ref={ref as any}
        className={cn(
          'bg-slate-950/80 backdrop-blur-md border-b border-white/5 z-50',
          sticky ? 'sticky top-0' : '',
          printHidden ? 'print:hidden' : '',
          className
        )}
        {...props}
      >
        <div className={cn('px-3 sm:px-6 lg:px-[25px] flex items-center justify-between w-full relative min-w-0', heightClass)}>
          <div className="flex items-center gap-3 shrink-0 min-w-0">{left}</div>
          <nav className="hidden lg:flex items-center gap-2">{center}</nav>
          <div className="flex items-center gap-2">{right}</div>
        </div>
      </header>
    );
  }
);
HeaderDesktop.displayName = 'HeaderDesktop';

export { HeaderDesktop };
