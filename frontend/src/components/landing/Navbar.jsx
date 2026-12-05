import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from '../Logo';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { label: 'HOME', to: '/' },
  { label: 'EVENTS', to: '/events' },
  { label: 'SPORTS', to: '/#sports' },
  { label: 'FIXTURES', to: '/#fixtures' },
  { label: 'ANNOUNCEMENTS', to: '/#announcements' },
];

export default function Navbar({ transparentOnTop = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparent = transparentOnTop && !scrolled && !mobileOpen;

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'coordinator' ? '/coordinator' : '/student';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparent
          ? 'bg-gradient-to-b from-[#09090B]/90 to-transparent border-b border-transparent'
          : 'bg-[#09090B]/95 backdrop-blur-md border-b border-zinc-800/90'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        <Link to="/" className="shrink-0">
          <Logo />
        </Link>

        {/* Center Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const isHash = item.to.includes('#');
            const active = !isHash && location.pathname === item.to;
            return isHash ? (
              <a
                key={item.label}
                href={item.to}
                className="relative py-1 text-xs font-bold uppercase tracking-[0.16em] text-zinc-300 hover:text-[#FAFAFA] transition-colors group"
              >
                {item.label}
                <span className="absolute left-0 bottom-0 w-0 h-[2px] bg-[#A3E635] transition-all duration-200 group-hover:w-full" />
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className={`relative py-1 text-xs font-bold uppercase tracking-[0.16em] transition-colors group ${
                  active ? 'text-[#A3E635]' : 'text-zinc-300 hover:text-[#FAFAFA]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 bottom-0 h-[2px] bg-[#A3E635] transition-all duration-200 ${
                    active ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B] text-xs font-bold uppercase tracking-[0.12em] transition-colors"
              >
                <span>Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-zinc-400 hover:text-white transition-colors"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-zinc-200 hover:text-[#A3E635] transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 bg-[#A3E635] hover:bg-[#BEF264] text-[#09090B] text-xs font-bold uppercase tracking-[0.14em] transition-colors"
              >
                Student Registration
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle Menu"
          className="lg:hidden p-2 text-zinc-200 hover:text-[#A3E635] transition-colors"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden bg-[#09090B] border-b border-zinc-800 overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              <div className="flex flex-col space-y-3">
                {NAV_LINKS.map((item) =>
                  item.to.includes('#') ? (
                    <a
                      key={item.label}
                      href={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm font-bold uppercase tracking-[0.16em] text-zinc-200 hover:text-[#A3E635] py-1"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="text-sm font-bold uppercase tracking-[0.16em] text-zinc-200 hover:text-[#A3E635] py-1"
                    >
                      {item.label}
                    </Link>
                  )
                )}
              </div>

              <div className="pt-4 border-t border-zinc-800 flex flex-col gap-2.5">
                {user ? (
                  <Link
                    to={dashboardPath}
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-3 bg-[#A3E635] text-[#09090B] text-xs font-bold uppercase tracking-[0.14em]"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="w-full text-center py-3 border border-zinc-700 text-zinc-200 text-xs font-bold uppercase tracking-[0.14em]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="w-full text-center py-3 bg-[#A3E635] text-[#09090B] text-xs font-bold uppercase tracking-[0.14em]"
                    >
                      Student Registration
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
