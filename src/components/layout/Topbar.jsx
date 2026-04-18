import { Menu, Sun, Moon, LogOut, Bell, Settings } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { logoutUser } from "../../services/authService";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { useState, useRef, useEffect } from "react";
import ChangePasswordModal from "../ChangePasswordModal";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/vehicles": "Vehicles",
  "/vehicles/add": "Add Vehicle",
  "/admin/review": "Review Queue",
  "/analytics": "Analytics",
};

export default function Topbar({ onMenuClick }) {
  const { dark, toggle } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const dropdownRef = useRef(null);

  const title =
    pageTitles[location.pathname] ||
    (location.pathname.includes("/edit") ? "Edit Vehicle" : "Vehicle Details");

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleLogout() {
    try {
      await logoutUser();
      navigate("/login");
    } catch {
      toast.error("Failed to log out");
    }
  }

  return (
    <>
      <header className="flex items-center justify-between px-4 h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu size={18} />
          </button>
          <h1 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={toggle}
            className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Settings Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Settings"
            >
              <Settings size={16} />
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-lg z-50">
                <button
                  onClick={() => {
                    setShowPasswordModal(true);
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                >
                  Change Password
                </button>
                <hr className="border-slate-200 dark:border-slate-700" />
                <button
                  onClick={() => {
                    handleLogout();
                    setShowDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  Log Out
                </button>
              </div>
            )}
          </div>

          {/* Standalone Logout button for backward compatibility */}
          <button
            onClick={handleLogout}
            className="p-1.5 rounded-md text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors hidden"
            aria-label="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* Password Change Modal */}
      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />
    </>
  );
}
