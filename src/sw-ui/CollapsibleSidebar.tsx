import React, { type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type CollapsibleSidebarItem = {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  to?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
};

export interface CollapsibleSidebarProps extends React.HTMLAttributes<HTMLElement> {
  storageKey?: string;
  defaultCollapsed?: boolean;
  autoCollapseBelowPx?: number;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;

  collapsedWidthClass?: string;
  expandedWidthClass?: string;

  header?: ReactNode | ((ctx: { collapsed: boolean }) => ReactNode);
  footer?: ReactNode | ((ctx: { collapsed: boolean }) => ReactNode);

  items: CollapsibleSidebarItem[];
  getIsActive?: (item: CollapsibleSidebarItem) => boolean;
  renderLink?: (ctx: { to: string; className: string; children: ReactNode; item: CollapsibleSidebarItem }) => ReactNode;
}

function ChevronLeftIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function ChevronRightIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

const CollapsibleSidebar = React.forwardRef<HTMLElement, CollapsibleSidebarProps>(
  (
    {
      storageKey,
      defaultCollapsed,
      autoCollapseBelowPx = 1024,
      collapsed,
      onCollapsedChange,
      collapsedWidthClass = 'w-[64px]',
      expandedWidthClass = 'w-[220px]',
      header,
      footer,
      items,
      getIsActive,
      renderLink,
      className,
      ...props
    },
    ref
  ) => {
    const isControlled = typeof collapsed === 'boolean';
    const [internalCollapsed, setInternalCollapsed] = React.useState<boolean>(() => {
      if (typeof window === 'undefined') return defaultCollapsed ?? false;
      if (storageKey) {
        const stored = localStorage.getItem(storageKey);
        if (stored === '1') return true;
        if (stored === '0') return false;
      }
      if (typeof defaultCollapsed === 'boolean') return defaultCollapsed;
      return window.innerWidth < autoCollapseBelowPx;
    });

    const resolvedCollapsed = isControlled ? (collapsed as boolean) : internalCollapsed;

    React.useEffect(() => {
      if (typeof window === 'undefined') return;
      if (!storageKey) return;
      localStorage.setItem(storageKey, resolvedCollapsed ? '1' : '0');
    }, [resolvedCollapsed, storageKey]);

    const setCollapsed = React.useCallback(
      (next: boolean) => {
        if (!isControlled) setInternalCollapsed(next);
        onCollapsedChange?.(next);
        if (typeof window !== 'undefined' && storageKey) {
          localStorage.setItem(storageKey, next ? '1' : '0');
        }
      },
      [isControlled, onCollapsedChange, storageKey]
    );

    const headerNode = typeof header === 'function' ? header({ collapsed: resolvedCollapsed }) : header;
    const footerNode = typeof footer === 'function' ? footer({ collapsed: resolvedCollapsed }) : footer;

    return (
      <aside
        ref={ref as any}
        className={cn(
          'bg-[#2a363b] relative flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.5)] z-40',
          resolvedCollapsed ? collapsedWidthClass : expandedWidthClass,
          className
        )}
        {...props}
      >
        <div
          className="absolute right-0 top-0 h-full w-px pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.15), rgba(255,255,255,0))'
          }}
        />
        <button
          aria-label="Toggle sidebar"
          onClick={() => setCollapsed(!resolvedCollapsed)}
          className="absolute -right-3 top-6 bg-[#1d1d1b] text-white border border-white/10 rounded-full w-6 h-6 flex items-center justify-center shadow-md hover:bg-[#2a363b] transition-colors z-50"
        >
          {resolvedCollapsed ? <ChevronRightIcon className="w-3 h-3" /> : <ChevronLeftIcon className="w-3 h-3" />}
        </button>

        <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 w-full">
          {headerNode ? <div className={cn("mb-4 transition-all duration-300", resolvedCollapsed ? "px-3" : "px-6")}>{headerNode}</div> : null}

          <nav className="space-y-0">
            {items.map((item) => {
              const active = getIsActive ? getIsActive(item) : false;
              const rowBase = cn(
                'w-full min-w-0 flex items-center rounded-none border-l-2 text-[11px] font-bold uppercase tracking-widest transition-all',
                resolvedCollapsed ? 'justify-center px-0 py-3 border-transparent hover:border-white' : 'gap-3 px-6 py-3 border-transparent hover:border-white',
                active ? 'bg-white/10 text-white border-white' : 'text-gray-400 hover:text-white hover:bg-white/5',
                item.disabled ? 'opacity-50 pointer-events-none' : '',
                item.className
              );
              const content = (
                <>
                  {item.icon ? item.icon : null}
                  {!resolvedCollapsed ? <span className="min-w-0 truncate">{item.label}</span> : null}
                </>
              );

              if (item.to) {
                if (renderLink) {
                  return (
                    <React.Fragment key={item.key}>
                      {renderLink({ to: item.to, className: rowBase, children: content, item })}
                    </React.Fragment>
                  );
                }

                return (
                  <a key={item.key} href={item.to} className={rowBase}>
                    {content}
                  </a>
                );
              }

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  className={rowBase}
                  disabled={item.disabled}
                >
                  {content}
                </button>
              );
            })}
          </nav>

          {footerNode ? <div className="mt-4">{footerNode}</div> : null}
        </div>
      </aside>
    );
  }
);

CollapsibleSidebar.displayName = 'CollapsibleSidebar';

export { CollapsibleSidebar };
