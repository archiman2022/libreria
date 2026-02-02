import React, { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface FooterBarProps extends React.HTMLAttributes<HTMLElement> {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  printHidden?: boolean;
  variant?: 'dark' | 'light';
}

const FooterBar = React.forwardRef<HTMLElement, FooterBarProps>(
  ({ left, center, right, className, printHidden = true, variant = 'dark', ...props }, ref) => {
    const base =
      variant === 'dark'
        ? 'border-t border-white/5 bg-[#050505] text-white'
        : 'border-t border-black/5 bg-white text-black';
    return (
      <footer
        ref={ref as any}
        className={cn('flex items-baseline justify-center gap-4 p-8', base, printHidden ? 'print:hidden' : '', className)}
        {...props}
      >
        {left}
        {center}
        {right}
      </footer>
    );
  }
);
FooterBar.displayName = 'FooterBar';

export { FooterBar };
