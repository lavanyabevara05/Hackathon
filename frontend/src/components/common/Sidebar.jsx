import { NavLink } from 'react-router-dom';
import { LogOut, X } from 'lucide-react';
import { BRAND } from '../../utils/constants';

export default function Sidebar({
  items,
  roleLabel,
  userName,
  onLogout,
  mobileOpen = false,
  onCloseMobile,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-stone-900/40 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sandstone-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-sandstone-200 px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src={BRAND.logo}
              alt={BRAND.name}
              className="h-10 w-10 rounded-xl border border-saffron-200 bg-cream-50 p-1"
            />
            <div>
              <p className="text-sm font-extrabold tracking-tight text-godavari-900">{BRAND.name}</p>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-deepteal-700">
                {roleLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label={roleLabel}>
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-godavari-800 to-deepteal-700 text-white shadow-sm'
                      : 'text-stone-700 hover:bg-sandstone-100 hover:text-stone-900'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge > 0 && (
                  <span className="rounded-full bg-saffron-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-sandstone-200 p-4">
          <div className="mb-3 rounded-xl bg-sandstone-50 px-3 py-2.5">
            <p className="truncate text-xs font-bold text-stone-900">{userName}</p>
            <p className="text-[11px] text-stone-500">{roleLabel}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
