import { useEffect, useState } from "react";
import { fetchAllUsers, updateUserRole } from "../services/authService";
import { useAuth } from "../contexts/AuthContext";
import { Loader2, Shield, User } from "lucide-react";
import clsx from "clsx";
import toast from "react-hot-toast";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const { profile } = useAuth();

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      setLoading(true);
      const allUsers = await fetchAllUsers();
      // Sort by creation date, newest first
      allUsers.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB - dateA;
      });
      setUsers(allUsers);
    } catch (err) {
      console.error("Failed to load users:", err);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  async function handlePromoteToAdmin(userId, userName) {
    if (!confirm(`Are you sure you want to make "${userName}" an admin?`)) {
      return;
    }

    setUpdating((prev) => ({ ...prev, [userId]: true }));
    try {
      await updateUserRole(userId, "admin");
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: "admin" } : u)),
      );
      toast.success(`${userName} is now an admin`);
    } catch (err) {
      console.error("Failed to promote user:", err);
      toast.error("Failed to promote user");
    } finally {
      setUpdating((prev) => ({ ...prev, [userId]: false }));
    }
  }

  async function handleDemoteToUser(userId, userName) {
    if (userId === profile?.uid) {
      toast.error("You cannot demote yourself");
      return;
    }
    if (
      !confirm(`Are you sure you want to remove admin role from "${userName}"?`)
    ) {
      return;
    }

    setUpdating((prev) => ({ ...prev, [userId]: true }));
    try {
      await updateUserRole(userId, "user");
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: "user" } : u)),
      );
      toast.success(`${userName} is no longer an admin`);
    } catch (err) {
      console.error("Failed to demote user:", err);
      toast.error("Failed to demote user");
    } finally {
      setUpdating((prev) => ({ ...prev, [userId]: false }));
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Users Management
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {loading
            ? "…"
            : `${users.length} user${users.length !== 1 ? "s" : ""} total`}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2
              size={28}
              className="animate-spin text-slate-800 dark:text-slate-200"
            />
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <User
              size={36}
              className="mx-auto text-slate-300 dark:text-slate-700 mb-3"
            />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              No users found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Email
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Role
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Joined
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-4 py-3 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-300 text-xs font-semibold">
                          {user.displayName?.[0]?.toUpperCase() || "U"}
                        </div>
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {user.displayName || "Unknown"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                      {user.email}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div
                        className={clsx(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold",
                          user.role === "admin"
                            ? "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
                        )}
                      >
                        {user.role === "admin" && <Shield size={12} />}
                        {user.role === "admin" ? "Admin" : "User"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                      {user.createdAt
                        ? new Date(
                            user.createdAt.toDate?.() || user.createdAt,
                          ).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {user.id === profile?.uid ? (
                        <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                          (You)
                        </span>
                      ) : (
                        <button
                          onClick={() =>
                            user.role === "admin"
                              ? handleDemoteToUser(user.id, user.displayName)
                              : handlePromoteToAdmin(user.id, user.displayName)
                          }
                          disabled={updating[user.id]}
                          className={clsx(
                            "px-3 py-1.5 text-xs font-medium rounded transition-colors",
                            user.role === "admin"
                              ? "bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300"
                              : "bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300",
                            updating[user.id] &&
                              "opacity-50 cursor-not-allowed",
                          )}
                        >
                          {updating[user.id] ? (
                            <Loader2
                              size={12}
                              className="inline animate-spin mr-1"
                            />
                          ) : null}
                          {user.role === "admin"
                            ? "Remove Admin"
                            : "Make Admin"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
