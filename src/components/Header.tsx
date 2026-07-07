import { useState } from 'react';
import { Bell, Search, LogOut, Trash2, User as UserIcon } from 'lucide-react';
import { clearLocalUser } from '../lib/localStore.ts';
import { clearAllTransactions } from '../lib/supabase.ts';

interface HeaderProps {
  user: any;
  onLogout: () => void;
}

export function Header({ user, onLogout }: HeaderProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = () => {
    clearLocalUser();
    onLogout();
  };

  const handleClearData = async () => {
    if (confirm("Are you sure you want to clear all transaction records? This cannot be undone.")) {
      await clearAllTransactions();
      window.location.reload();
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'SO';
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <header className="h-20 flex items-center justify-between px-8 border-b border-white/5 relative z-50">
      <div className="relative w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="Search transactions..." 
          className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-primary/50 transition-colors"
        />
      </div>

      <div className="flex items-center gap-6">
        <div className="relative">
          <button 
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="relative p-2 text-gray-400 hover:text-white transition-colors"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full"></span>
          </button>
          
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 glass-panel border border-white/10 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
              <div className="p-4 border-b border-white/5 bg-surface/80 font-medium text-white">
                Notifications
              </div>
              <div className="max-h-64 overflow-y-auto">
                <div className="p-4 border-b border-white/5 hover:bg-white/5 cursor-pointer">
                  <p className="text-sm text-gray-200">New receipt scanned successfully.</p>
                  <p className="text-xs text-gray-500 mt-1">2 mins ago</p>
                </div>
                <div className="p-4 border-b border-white/5 hover:bg-white/5 cursor-pointer">
                  <p className="text-sm text-gray-200">Monthly insights generated.</p>
                  <p className="text-xs text-gray-500 mt-1">1 hour ago</p>
                </div>
                <div className="p-4 hover:bg-white/5 cursor-pointer">
                  <p className="text-sm text-gray-200">Welcome to AI-CFO!</p>
                  <p className="text-xs text-gray-500 mt-1">Just now</p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        <div className="relative pl-6 border-l border-white/10">
          <button 
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-white line-clamp-1 max-w-[120px]">
                {user?.name || 'SME Owner'}
              </p>
              <p className="text-xs text-gray-400">Admin</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-secondary to-primary p-0.5">
              <div className="w-full h-full bg-surface rounded-full flex items-center justify-center overflow-hidden">
                <span className="text-sm font-bold text-white">
                  {getInitials(user?.name)}
                </span>
              </div>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 glass-panel border border-white/10 rounded-xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
              <div className="p-2">
                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                  <UserIcon className="w-4 h-4" />
                  My Profile
                </button>
                <div className="h-px bg-white/10 my-1"></div>
                <button 
                  onClick={handleClearData}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  Clear Data
                </button>
                <div className="h-px bg-white/10 my-1"></div>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
