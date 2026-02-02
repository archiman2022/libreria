import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface BadgeMenuItem {
  label: string;
  key: string;
  content?: React.ReactNode; // Content of the submenu (list of links, etc.)
  onClick?: () => void;
}

interface BadgeMenuProps {
  items: BadgeMenuItem[];
  className?: string;
}

export const BadgeMenu: React.FC<BadgeMenuProps> = ({ items, className }) => {
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setActiveKey(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div ref={menuRef} className={cn("inline-flex flex-wrap gap-2 p-1.5 rounded-2xl bg-transparent", className)}>
      {items.map((item) => {
        const isActive = activeKey === item.key;
        return (
          <div key={item.key} className="relative">
            <button
              onClick={() => {
                if (item.content) {
                   setActiveKey(isActive ? null : item.key);
                } else {
                   item.onClick?.();
                   setActiveKey(null);
                }
              }}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wide transition-all duration-200 border",
                isActive 
                  ? "bg-white text-black border-white shadow-lg scale-105" 
                  : "bg-transparent text-white border-white/20 hover:bg-white/10 hover:border-white/40"
              )}
            >
              {item.label}
              {item.content && (
                <ChevronDown className={cn("w-3 h-3 transition-transform duration-200", isActive ? "rotate-180" : "")} />
              )}
            </button>

            <AnimatePresence>
              {isActive && item.content && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute top-full left-0 mt-2 min-w-[220px] z-50 origin-top-left"
                >
                  <div className="bg-white/40 backdrop-blur-xl border border-white rounded-xl p-1.5 shadow-2xl flex flex-col gap-0.5 overflow-hidden">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

export const BadgeMenuLink: React.FC<{ children: React.ReactNode; onClick?: () => void; active?: boolean }> = ({ children, onClick, active }) => {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2",
                active 
                    ? "bg-white/10 text-white" 
                    : "text-white hover:bg-black"
            )}
        >
            {children}
        </button>
    )
}
