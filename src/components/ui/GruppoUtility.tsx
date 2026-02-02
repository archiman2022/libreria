import React from 'react';
import { Bell, CircleHelp, Palette } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GruppoUtilityProps {
  userName?: string;
  userImage?: string; // Base64 or URL
  className?: string;
  onHelpClick?: () => void;
  onNotificationClick?: () => void;
  onUserClick?: () => void;
  onThemeSelect?: (theme: 'blue' | 'olive') => void;
}

export const GruppoUtility: React.FC<GruppoUtilityProps> = ({
  userName = "MARIO ROSSI",
  userImage,
  className,
  onHelpClick,
  onNotificationClick,
  onUserClick,
  onThemeSelect
}) => {
  const [showThemeMenu, setShowThemeMenu] = React.useState(false);

  return (
    <div className={cn("flex items-center gap-6", className)}>
      {/* Theme Icon */}
      <div className="relative flex items-center">
        <button 
          onClick={() => setShowThemeMenu(!showThemeMenu)}
          className="text-white hover:text-gray-300 transition-colors relative group flex items-center justify-center"
          aria-label="Theme"
        >
          <Palette className="w-5 h-5" />
        </button>
        {showThemeMenu && (
          <div className="absolute top-full right-0 mt-2 min-w-[150px] bg-black/90 border border-white/10 rounded-lg p-1 shadow-xl z-50">
            <button 
              onClick={() => { onThemeSelect?.('blue'); setShowThemeMenu(false); }}
              className="w-full text-left px-3 py-2 text-sm text-white hover:bg-white/10 rounded-md"
            >
              Tema Blue
            </button>
            <button 
              onClick={() => { onThemeSelect?.('olive'); setShowThemeMenu(false); }}
              className="w-full text-left px-3 py-2 text-sm text-white hover:bg-white/10 rounded-md"
            >
              Theme Olive
            </button>
          </div>
        )}
      </div>

      {/* Help Icon */}
      <button 
        onClick={onHelpClick}
        className="text-white hover:text-gray-300 transition-colors relative group"
        aria-label="Help"
      >
        <CircleHelp className="w-5 h-5" />
      </button>

      {/* Notification Icon */}
      <button 
        onClick={onNotificationClick}
        className="text-white hover:text-gray-300 transition-colors relative"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center rounded-full bg-[#e30613] text-[8px] font-bold text-white">
          2
        </span>
      </button>

      {/* Divider */}
      <div className="h-8 w-px bg-white/20" />

      {/* User Info */}
      <button 
        onClick={onUserClick}
        className="flex items-center gap-3 text-white hover:text-gray-300 transition-colors"
      >
        <span className="text-sm font-bold tracking-wider hidden sm:block">
          {userName}
        </span>
        
        <div className="relative">
          {userImage ? (
            <img 
              src={userImage} 
              alt={userName} 
              className="w-10 h-10 rounded-full object-cover border border-white/10" 
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-800 border border-white/10 flex items-center justify-center text-xs font-bold">
              {userName.charAt(0)}
            </div>
          )}
          
          {/* Online Status Dot */}
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#3aaa35] border-2 border-[#100f10] rounded-full"></span>
        </div>
      </button>
    </div>
  );
};
