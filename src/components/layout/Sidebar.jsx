import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Truck,
  PlusCircle,
  ClipboardCheck,
  BarChart3,
  Shield,
  ChevronLeft,
  Users,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import clsx from "clsx";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/vehicles", icon: Truck, label: "Vehicles" },
  { to: "/vehicles/add", icon: PlusCircle, label: "Add Vehicle" },
];

const adminItems = [
  { to: "/admin/review", icon: ClipboardCheck, label: "Review Queue" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/admin/users", icon: Users, label: "Users" },
];

const linkClass = ({ isActive }) =>
  clsx(
    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
    isActive
      ? "bg-slate-800 text-white shadow-sm"
      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100",
  );

export default function Sidebar({ open, onClose }) {
  const { isAdmin, profile } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={clsx(
          "fixed lg:static z-30 flex flex-col h-full w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-transform duration-300",
          open
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden lg:border-0",
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
            <Shield size={18} className="text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate leading-tight">
              Defence Workshop
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Vehicle Management
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          <p className="px-3 py-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            Main
          </p>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard"}
              className={linkClass}
            >
              <Icon size={16} />
              <span>{label}</span>
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <p className="px-3 py-1.5 mt-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                Admin
              </p>
              {adminItems.map(({ to, icon: Icon, label }) => (
                <NavLink key={to} to={to} className={linkClass}>
                  <Icon size={16} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* User info */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-slate-300 text-sm font-semibold flex-shrink-0">
              {profile?.displayName?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                {profile?.displayName || "User"}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500 capitalize">
                {profile?.role || "user"}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
