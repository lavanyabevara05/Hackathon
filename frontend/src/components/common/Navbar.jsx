import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ShieldCheck, LogIn } from 'lucide-react';
import { BRAND } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();

  const portalPath = user?.role === 'admin' ? '/admin/dashboard' : '/volunteer/dashboard';

  return (
    <header className="sticky top-0 z-40 border-b border-sandstone-200 bg-white/95 backdrop-blur">
      <div className="page-container flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src={BRAND.logo}
            alt={BRAND.name}
            className="h-10 w-10 rounded-xl border border-saffron-200 bg-cream-50 p-1"
          />
          <div>
            <p className="text-sm font-extrabold tracking-tight text-godavari-900 sm:text-base">
              {BRAND.name}
            </p>
            <p className="text-[11px] font-medium text-deepteal-700">{BRAND.event}</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `text-sm font-semibold ${isActive ? 'text-deepteal-700' : 'text-stone-700 hover:text-deepteal-700'}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `text-sm font-semibold ${isActive ? 'text-deepteal-700' : 'text-stone-700 hover:text-deepteal-700'}`
            }
          >
            About Us
          </NavLink>
          <NavLink
            to="/emergency"
            className={({ isActive }) =>
              `text-sm font-semibold ${isActive ? 'text-deepteal-700' : 'text-stone-700 hover:text-deepteal-700'}`
            }
          >
            Emergency
          </NavLink>
          <Link
            to={isAuthenticated ? portalPath : '/login'}
            className="btn-teal px-4 py-2 text-xs sm:text-sm"
          >
            {isAuthenticated ? (
              <>
                <ShieldCheck className="h-4 w-4" />
                Open {user?.role === 'admin' ? 'Admin' : 'Volunteer'} Portal
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Login
              </>
            )}
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          aria-label="Toggle menu"
          className="rounded-lg p-2 text-stone-700 hover:bg-sandstone-100 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-sandstone-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setOpen(false)} className="text-sm font-semibold text-stone-800">
              Home
            </Link>
            <Link to="/about" onClick={() => setOpen(false)} className="text-sm font-semibold text-stone-800">
              About Us
            </Link>
            <Link to="/emergency" onClick={() => setOpen(false)} className="text-sm font-semibold text-stone-800">
              Emergency
            </Link>
            <Link
              to={isAuthenticated ? portalPath : '/login'}
              onClick={() => setOpen(false)}
              className="btn-teal w-full text-center"
            >
              {isAuthenticated ? 'Open Portal' : 'Login'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
