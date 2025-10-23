// src/components/Sidebar/Sidebar.tsx
import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  Calendar,
  Bookmark,
  Plus,
  LogOut,
  User,
  Settings,
  Bell,
  X
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  eventStats: {
    total: number;
    rsvped: number;
    upcoming: number;
  };
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onViewChange,
  eventStats,
  isOpen = false,
  onClose = () => {}
}) => {
  const { userData, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const canCreateEvents = userData && (userData.role === 'organizer' || userData.role === 'admin');
  const isAdmin = userData && userData.role === 'admin';

  const getRoleStyles = (role: string) => {
    switch (role) {
      case 'admin':
        return {
          bg: 'bg-red-100/14 text-red-300 border-red-700/40',
          icon: 'text-red-300',
          badge: 'bg-red-600/18 text-red-300 border-red-700/36'
        };
      case 'organizer':
        return {
          bg: 'bg-blue-100/12 text-blue-300 border-blue-700/34',
          icon: 'text-blue-300',
          badge: 'bg-blue-600/14 text-blue-300 border-blue-700/32'
        };
      default:
        return {
          bg: 'bg-slate-100/12 text-slate-300 border-slate-700/32',
          icon: 'text-slate-300',
          badge: 'bg-slate-600/14 text-slate-300 border-slate-700/32'
        };
    }
  };

  const roleStyles = userData ? getRoleStyles(userData.role) : getRoleStyles('student');

  // NavButton accepts any component type for Icon to support Lucide icons
  const NavButton: React.FC<{
    viewKey: string;
    onClick: () => void;
    Icon: React.ComponentType<any>;
    label: string;
    accent: string;
  }> = ({ viewKey, onClick, Icon, label, accent }) => {
    const active = activeView === viewKey;
    const accentMap: Record<string, { activeIcon: string; inactiveIcon: string; activeBg: string }> = {
      blue: { activeIcon: 'text-blue-400', inactiveIcon: 'text-blue-200/70', activeBg: 'bg-gradient-to-r from-blue-700/12 to-blue-600/10' },
      purple: { activeIcon: 'text-violet-400', inactiveIcon: 'text-purple-200/70', activeBg: 'bg-gradient-to-r from-purple-700/12 to-purple-600/10' },
      amber: { activeIcon: 'text-amber-400', inactiveIcon: 'text-amber-200/70', activeBg: 'bg-gradient-to-r from-amber-700/10 to-amber-600/8' },
      green: { activeIcon: 'text-green-400', inactiveIcon: 'text-green-200/70', activeBg: 'bg-gradient-to-r from-green-700/12 to-green-600/10' },
      rose: { activeIcon: 'text-rose-400', inactiveIcon: 'text-rose-200/70', activeBg: 'bg-gradient-to-r from-rose-700/12 to-rose-600/10' }
    };

    const colors = accentMap[accent] || accentMap.blue;
    return (
      <button
        onClick={onClick}
        className={`w-full flex items-center px-4 py-3 text-left rounded-xl transition-all duration-300 backdrop-blur-sm border ${
          active
            ? `text-white border-white/20 shadow-lg ${colors.activeBg}`
            : 'text-white/92 border-white/12 hover:bg-white/6 hover:text-white hover:border-white/20'
        }`}
      >
        <Icon size={18} className={`mr-3 ${active ? colors.activeIcon : colors.inactiveIcon}`} />
        <span>{label}</span>
      </button>
    );
  };

  const sidebarContent = (
    <div className="w-64 bg-gradient-to-br from-[#071226] via-[#122032] to-[#081018] text-white flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-white/14">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Campus Event Hub</h1>
          <button onClick={onClose} className="md:hidden p-1 rounded hover:bg-white/8">
            <X size={18} />
          </button>
        </div>

        {userData && (
          <div className="mt-3">
            <p className="text-sm text-white/95">Welcome, {userData.displayName}!</p>
            <span className={`inline-block mt-2 px-3 py-1 text-xs rounded-full backdrop-blur-sm border ${roleStyles.badge}`}>
              {userData.role?.toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 p-4 overflow-y-auto pb-6">
        <nav className="space-y-2">
          <NavButton
            viewKey="/"
            onClick={() => { onViewChange('/'); onClose(); }}
            Icon={Calendar}
            label="All Events"
            accent="blue"
          />

          <NavButton
            viewKey="/my-events"
            onClick={() => { onViewChange('/my-events'); onClose(); }}
            Icon={Bookmark}
            label="My Events"
            accent="purple"
          />

          <NavButton
            viewKey="/reminders"
            onClick={() => { onViewChange('/reminders'); onClose(); }}
            Icon={Bell}
            label="Reminders"
            accent="amber"
          />

          {canCreateEvents && (
            <NavButton
              viewKey="create-event"
              onClick={() => { onViewChange('create-event'); onClose(); }}
              Icon={Plus}
              label="Create Event"
              accent="green"
            />
          )}

          {isAdmin && (
            <NavButton
              viewKey="admin"
              onClick={() => { onViewChange('admin'); onClose(); }}
              Icon={Settings}
              label="Admin Panel"
              accent="rose"
            />
          )}
        </nav>

        {/* Stats Section */}
        <div className="mt-8 p-4 bg-white/8 backdrop-blur-sm rounded-xl border border-white/14">
          <h3 className="text-sm font-medium text-white mb-3">Event Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-white/88">Total Events</span>
              <span className="font-medium text-white">{eventStats.total}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-white/88">You're Attending</span>
              <span className="font-medium text-green-300">{eventStats.rsvped}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-white/88">Upcoming</span>
              <span className="font-medium text-blue-300">{eventStats.upcoming}</span>
            </div>
          </div>
        </div>
      </div>

      {/* User Section */}
      <div className="p-4 border-t border-white/14 flex-shrink-0">
        {userData ? (
          <div className="space-y-3">
            <div className="flex items-center px-2 py-2">
              <div className={`p-2 rounded-xl backdrop-blur-sm border ${roleStyles.bg}`}>
                <User size={16} className={roleStyles.icon} />
              </div>
              <div className="ml-3">
                <p className="text-sm font-medium text-white">{userData.displayName}</p>
                <p className="text-xs text-white/85">{userData.email}</p>
                <p className="text-xs text-white/60 capitalize">{userData.role}</p>
              </div>
            </div>
            <button
              onClick={() => { handleLogout(); onClose(); }}
              className="w-full flex items-center px-4 py-2 text-white/92 hover:text-white hover:bg-white/8 rounded-xl transition-all duration-300 backdrop-blur-sm border border-white/14 hover:border-white/20"
            >
              <LogOut size={16} className="mr-3 text-white/88" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm text-white/85 mb-2">Sign in to access all features</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="h-full shadow-xl">
            {sidebarContent}
          </div>
          <div className="flex-1 bg-black/40" onClick={onClose} />
        </div>
      )}

      {/* Desktop fixed sidebar */}
      <div className="hidden md:flex md:fixed md:top-0 md:left-0 md:z-40 md:h-screen">
        {sidebarContent}
      </div>
    </>
  );
};

export default Sidebar;
