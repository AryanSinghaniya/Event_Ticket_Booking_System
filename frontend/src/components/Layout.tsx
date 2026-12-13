import { LogOut, Menu, Moon, Sun, Ticket, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import { FOCUS_RING } from '../utils/styles';

const CURRENT_YEAR = new Date().getFullYear();

export function Layout() {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [openMenuPath, setOpenMenuPath] = useState<string | null>(null);
  const mobileMenuOpen = openMenuPath === location.pathname;

  const navLinks = [
    { to: '/', label: 'Events', end: true },
    ...(isAuthenticated ? [{ to: '/bookings', label: 'My Bookings', end: false }] : []),
    ...(isAdmin ? [{ to: '/admin', label: 'Admin', end: false }] : []),
  ];

  const closeMobileMenu = () => setOpenMenuPath(null);
  const toggleMobileMenu = () =>
    setOpenMenuPath((prev) => (prev === location.pathname ? null : location.pathname));

  const handleLogout = () => {
    closeMobileMenu();
    logout();
    navigate('/login');
  };

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuPath(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          <Link
            to="/"
            className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-xl px-1 font-bold tracking-tight ${FOCUS_RING}`}
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">TicketNest</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold transition-colors duration-150 ${FOCUS_RING} ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Moon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <div className="hidden items-center gap-2 md:flex">
              {isAuthenticated && user ? (
                <>
                  <div className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                    <span>{user.name}</span>
                    {isAdmin && (
                      <span className="rounded-full bg-fuchsia-100 px-2 py-0.5 text-xs font-semibold text-fuchsia-700 dark:bg-fuchsia-950/70 dark:text-fuchsia-300">
                        Admin
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                  >
                    <User className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    <span>Sign in</span>
                  </Link>
                  <Link
                    to="/register"
                    className={`inline-flex min-h-[44px] items-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 ${FOCUS_RING}`}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors duration-150 hover:bg-slate-100 md:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-slate-200/80 bg-white/95 px-4 py-3 backdrop-blur-md md:hidden dark:border-slate-800/80 dark:bg-slate-950/95"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    `inline-flex min-h-[44px] items-center rounded-xl px-3.5 text-sm font-semibold transition-colors duration-150 ${FOCUS_RING} ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="mt-3 flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              {isAuthenticated && user ? (
                <>
                  <div className="inline-flex min-h-[44px] items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    <span className="inline-flex items-center gap-2">
                      <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                      <span>{user.name}</span>
                    </span>
                    {isAdmin && (
                      <span className="rounded-full bg-fuchsia-100 px-2 py-0.5 text-xs font-semibold text-fuchsia-700 dark:bg-fuchsia-950/70 dark:text-fuchsia-300">
                        Admin
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Log out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>Sign in</span>
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 text-sm font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 ${FOCUS_RING}`}
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-slate-950/70">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-10 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
              <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              TicketNest
            </span>
            <span>&copy; {CURRENT_YEAR}</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className={`rounded-md px-1 py-1 transition-colors duration-150 hover:text-slate-900 dark:hover:text-white ${FOCUS_RING}`}
            >
              Events
            </Link>
            {isAuthenticated && (
              <Link
                to="/bookings"
                className={`rounded-md px-1 py-1 transition-colors duration-150 hover:text-slate-900 dark:hover:text-white ${FOCUS_RING}`}
              >
                My Bookings
              </Link>
            )}
            {!isAuthenticated && (
              <Link
                to="/login"
                className={`rounded-md px-1 py-1 transition-colors duration-150 hover:text-slate-900 dark:hover:text-white ${FOCUS_RING}`}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
