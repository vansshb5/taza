import { useState } from "react";
import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PageHeaderProvider } from "../../context/PageHeaderContext";
import LanguageSwitcher from "./LanguageSwitcher";
import { LogOut, ChevronDown, Menu, X, ArrowUpRight } from "lucide-react";

import { useAppContext } from "../../context/AppContext";
import { dashboardPathForRole } from "../../utils/roles";

export default function AppShell() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { role, user, isAuthenticated, logout } = useAppContext();
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Dashboard points at the signed-in role's page (/role/:role) when one exists.
  const dashboardPath = dashboardPathForRole(role);

  const navItems = [
    { label: t("nav.dashboard"), path: dashboardPath },
    { label: t("nav.inspect"), path: "/analyze" },
    { label: t("nav.batches"), path: "/batches" },
    { label: t("nav.recommendations"), path: "/recommendations" },
    { label: t("nav.traceability"), path: "/traceability" },
    { label: t("nav.agent"), path: "/agent" },
  ];

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold whitespace-nowrap transition-colors ${
      isActive ? "text-brand-700 underline underline-offset-8 decoration-2" : "text-ink hover:text-brand-700"
    }`;

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "OP";

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-bg text-ink">
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur border-b border-border">
        <div className="mx-auto max-w-[1280px] h-[76px] px-5 md:px-9 flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0" aria-label="Taza home">
            <img src="/favicon.jpg" alt="" className="w-9 h-9 rounded-full object-cover" />
            <span className="text-[26px] leading-none font-semibold tracking-tight">Taza</span>
          </Link>

          <nav className="hidden lg:flex items-center justify-center gap-7 flex-1 min-w-0">
            {navItems.map((item) => (
              <NavLink key={item.label} to={item.path} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex-1 lg:hidden" />

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher />

            {isAuthenticated ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="h-11 px-4 rounded-full bg-brand-700 hover:bg-brand-900 text-white font-semibold flex items-center gap-2 transition"
                  title={user?.name || "User Profile"}
                >
                  <span className="text-sm">{initials}</span>
                  <ChevronDown size={14} className="opacity-80" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-pop border border-border py-3 px-4 z-50">
                    <div className="border-b border-border pb-2.5 mb-2">
                      <p className="font-semibold text-sm truncate">{user?.name || "Taza User"}</p>
                      <p className="text-xs text-muted truncate">{user?.email || ""}</p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 text-[10px] font-semibold bg-lime text-brand-900 rounded-full uppercase tracking-wider">
                          {user?.roleLabel || user?.role || "Aggregator"}
                        </span>
                        {user?.organization && (
                          <span className="text-[11px] text-muted truncate">· {user.organization}</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                        navigate("/login");
                      }}
                      className="w-full text-left text-xs font-semibold text-risk-high hover:bg-risk-high/5 py-2 px-2 rounded-xl transition flex items-center gap-2"
                    >
                      <LogOut size={14} />
                      <span>{t("nav.signOut")}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="h-11 px-5 rounded-full bg-brand-700 hover:bg-brand-900 text-white font-semibold text-sm flex items-center gap-1.5 transition"
              >
                {t("nav.signIn")} <ArrowUpRight size={14} />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="lg:hidden w-11 h-11 rounded-full flex items-center justify-center hover:bg-brand-50"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="lg:hidden border-t border-border bg-white px-5 py-4 flex flex-col gap-4">
            {navItems.map((item) => (
              <NavLink key={item.label} to={item.path} className={linkClass} onClick={() => setMenuOpen(false)}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </header>

      <main className="w-full min-w-0">
        <PageHeaderProvider>
          <Outlet />
        </PageHeaderProvider>
      </main>
    </div>
  );
}
