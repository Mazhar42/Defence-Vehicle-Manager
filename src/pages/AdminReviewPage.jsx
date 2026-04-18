import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, XCircle, Loader2, Eye } from "lucide-react";
import {
  fetchAllVehicles,
  approveVehicle,
  rejectVehicle,
} from "../services/vehicleService";
import { useAuth } from "../contexts/AuthContext";
import clsx from "clsx";
import toast from "react-hot-toast";

export default function AdminReviewPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState({});
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllVehicles()
      .then((data) => {
        setRows(data.filter((v) => v.approvalStatus === "PENDING"));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function approve(id) {
    setActing((a) => ({ ...a, [id]: "approve" }));
    try {
      await approveVehicle(id, user.uid);
      setRows((r) => r.filter((v) => v.id !== id));
      toast.success("Approved");
    } catch {
      toast.error("Failed");
    } finally {
      setActing((a) => {
        const n = { ...a };
        delete n[id];
        return n;
      });
    }
  }

  async function reject(id) {
    const reason = prompt("Rejection reason (optional):") ?? "";
    setActing((a) => ({ ...a, [id]: "reject" }));
    try {
      await rejectVehicle(id, user.uid, reason);
      setRows((r) => r.filter((v) => v.id !== id));
      toast.success("Rejected");
    } catch {
      toast.error("Failed");
    } finally {
      setActing((a) => {
        const n = { ...a };
        delete n[id];
        return n;
      });
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Review Queue
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {loading
            ? "…"
            : `${rows.length} record${rows.length !== 1 ? "s" : ""} awaiting approval`}
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-7 h-7 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-16 text-center">
            <CheckCircle2 size={36} className="mx-auto text-green-400 mb-3" />
            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
              All caught up! No pending records.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                  {[
                    "BA Number",
                    "Model",
                    "Group",
                    "Unit",
                    "In Date",
                    "Major Fault",
                    "Actions",
                  ].map((h) => (
                    <th
                      key={h}
                      className="py-3 px-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((v, i) => (
                  <tr
                    key={v.id}
                    className={clsx(
                      "border-b border-slate-100 dark:border-slate-800/80",
                      i % 2 === 0
                        ? "bg-white dark:bg-slate-900"
                        : "bg-slate-50/50 dark:bg-slate-800/20",
                    )}
                  >
                    <td className="py-3 px-4 text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {v.baNumber}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">
                      {v.model}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-500">
                      {v.vehicleGroup}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-500">
                      {v.unit}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-500 whitespace-nowrap">
                      {v.inDate
                        ? (() => {
                            try {
                              const date =
                                typeof v.inDate?.toDate === "function"
                                  ? v.inDate.toDate()
                                  : v.inDate instanceof Date
                                    ? v.inDate
                                    : new Date(v.inDate?.seconds * 1000);
                              return !(date instanceof Date) ||
                                isNaN(date.getTime())
                                ? "—"
                                : date.toLocaleDateString("en-GB");
                            } catch {
                              return "—";
                            }
                          })()
                        : "—"}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-500 max-w-[200px] truncate">
                      {v.majorFault}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => navigate(`/vehicles/${v.id}`)}
                          className="p-1.5 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-900/20 transition-colors"
                          title="View"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          onClick={() => approve(v.id)}
                          disabled={!!acting[v.id]}
                          className="flex items-center gap-1 px-2.5 py-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-xs font-medium rounded-md transition-colors"
                        >
                          {acting[v.id] === "approve" ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : (
                            <CheckCircle2 size={11} />
                          )}
                          Approve
                        </button>
                        <button
                          onClick={() => reject(v.id)}
                          disabled={!!acting[v.id]}
                          className="flex items-center gap-1 px-2.5 py-1 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white text-xs font-medium rounded-md transition-colors"
                        >
                          <XCircle size={11} /> Reject
                        </button>
                      </div>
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
