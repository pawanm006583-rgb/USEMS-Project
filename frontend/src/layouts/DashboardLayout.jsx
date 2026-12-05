import { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  ClipboardCheck,
  Users,
  MapPin,
  Trophy,
  BarChart3,
  Megaphone,
  Bell,
  FileText,
  UserCircle,
  Shield,
  LogOut,
  Menu,
  X,
  Swords,
  Tag,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const NAV_CONFIG = {
  admin: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/events', label: 'Manage Events', icon: Calendar },
    { to: '/admin/registrations', label: 'Registrations', icon: ClipboardCheck },
    { to: '/admin/teams', label: 'Teams', icon: Users },
    { to: '/admin/venues', label: 'Venues', icon: MapPin },
    { to: '/admin/matches', label: 'Match Schedules', icon: Swords },
    { to: '/admin/results', label: 'Results & Standings', icon: Trophy },
    { to: '/admin/students', label: 'Users & Students', icon: UserCircle },
    { to: '/admin/categories', label: 'Sport Categories', icon: Tag },
    { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/logs', label: 'Activity Logs', icon: Shield },
  ],
  coordinator: [
    { to: '/coordinator', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/coordinator/events', label: 'Assigned Events', icon: Calendar },
    { to: '/coordinator/registrations', label: 'Event Registrations', icon: ClipboardCheck },
    { to: '/coordinator/matches', label: 'Match Schedules', icon: Swords },
    { to: '/coordinator/results', label: 'Submit Results', icon: Trophy },
  ],
  student: [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/events', label: 'Browse Events', icon: Calendar },
    { to: '/student/registrations', label: 'My Registrations', icon: ClipboardCheck },
    { to: '/student/teams', label: 'My Teams', icon: Users },
    { to: '/student/matches', label: 'Match Schedules', icon: Swords },
    { to: '/student/results', label: 'Match Results', icon: Trophy },
    { to: '/student/announcements', label: 'Announcements', icon: Megaphone },
    { to: '/student/notifications', label: 'Notifications', icon: Bell },
    { to: '/student/profile', label: 'My Profile', icon: UserCircle },
  ],
};

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = NAV_CONFIG[user?.role] || [];

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.get('/notifications');
        setUnreadCount(res.data.unreadCount || 0);
      } catch {
        // ignore
      }
    };
    if (user) fetchUnread();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Dark Graphite Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#0D0D10] border-r border-zinc-800/90 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-zinc-800/90 shrink-0">
          <Link to="/">
            <Logo />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3.5 border-b border-zinc-800/90">
          <div className="px-3 py-2.5 bg-[#111114] border border-zinc-800">
            <p className="text-xs font-semibold text-[#FAFAFA] truncate">{user?.name}</p>
            <p className="text-[10px] text-[#A3E635] uppercase tracking-[0.16em] font-bold mt-0.5">
              {user?.role} Portal
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors border-l-2 ${
                    isActive
                      ? 'bg-[#A3E635]/10 text-[#A3E635] border-[#A3E635]'
                      : 'text-zinc-400 hover:text-[#FAFAFA] hover:bg-zinc-900/70 border-transparent'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.to === '/student/notifications' && unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-[#A3E635] text-[#09090B]">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-800/90 space-y-1">
          <Link
            to="/events"
            className="flex items-center gap-3 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-[#FAFAFA] hover:bg-zinc-900/70"
          >
            <FileText className="w-4 h-4" />
            <span>Public Directory</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-[#09090B]/90 backdrop-blur-sm border-b border-zinc-800/90 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 text-zinc-400 hover:text-white hover:bg-zinc-900"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="hidden lg:flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-500">
            <span className="w-2 h-2 bg-[#A3E635]" />
            <span>University Sports Event Management System</span>
          </div>
          <div className="flex items-center gap-3">
            {user?.role === 'student' && (
              <Link
                to="/student/notifications"
                className="relative p-2 text-zinc-400 hover:text-[#A3E635] hover:bg-zinc-900 transition-colors"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#A3E635]" />
                )}
              </Link>
            )}
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-zinc-200">{user?.email}</p>
              <p className="text-[11px] text-zinc-500">{user?.department || 'University Administration'}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
