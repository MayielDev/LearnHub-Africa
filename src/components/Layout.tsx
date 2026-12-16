import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/courses', label: 'Courses' },
  { to: '/resources', label: 'Resources' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'text-white bg-blue-700'
        : 'text-slate-100 hover:text-white hover:bg-blue-700/60'
    }`;

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 bg-blue-900 shadow-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white">
              <GraduationCap className="h-6 w-6 text-blue-900" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              LearnHub <span className="text-blue-300">Africa</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
            {user ? (
              <div className="ml-2 flex items-center gap-2">
                <NavLink to="/dashboard" className={linkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </span>
                </NavLink>
                {profile?.role === 'admin' && (
                  <NavLink to="/admin" className={linkClass}>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4" /> Admin
                    </span>
                  </NavLink>
                )}
                <button
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-blue-200 transition-colors hover:bg-blue-700/60 hover:text-white"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            ) : (
              <div className="ml-2 flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-md px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700/60"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-blue-900 shadow-sm transition-colors hover:bg-blue-50"
                >
                  Get started
                </Link>
              </div>
            )}
          </nav>

          <button
            className="rounded-md p-2 text-white hover:bg-blue-700/60 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {open && (
          <nav className="space-y-1 border-t border-blue-800 bg-blue-900 px-4 pb-4 pt-2 md:hidden">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2 text-sm font-medium ${
                    isActive ? 'bg-blue-700 text-white' : 'text-blue-100 hover:bg-blue-700/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <NavLink
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-700/60"
                >
                  Dashboard
                </NavLink>
                {profile?.role === 'admin' && (
                  <NavLink
                    to="/admin"
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-700/60"
                  >
                    Admin
                  </NavLink>
                )}
                <button
                  onClick={handleSignOut}
                  className="block w-full rounded-md px-3 py-2 text-left text-sm font-medium text-blue-200 hover:bg-blue-700/60"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm font-medium text-blue-100 hover:bg-blue-700/60"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="block rounded-md bg-white px-3 py-2 text-sm font-semibold text-blue-900"
                >
                  Get started
                </Link>
              </>
            )}
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-blue-950 text-blue-200">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white">
                <GraduationCap className="h-6 w-6 text-blue-900" />
              </span>
              <div>
                <p className="font-bold text-white">LearnHub Africa</p>
                <p className="text-sm">Accessible digital education for every learner.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Link to="/courses" className="hover:text-white">Courses</Link>
              <Link to="/resources" className="hover:text-white">Resources</Link>
              <Link to="/about" className="hover:text-white">About</Link>
              <Link to="/contact" className="hover:text-white">Contact</Link>
            </div>
          </div>
          <p className="mt-8 border-t border-blue-900 pt-6 text-xs">
            © {new Date().getFullYear()} LearnHub Africa. Empowering African students through
            accessible digital education.
          </p>
        </div>
      </footer>
    </div>
  );
}
