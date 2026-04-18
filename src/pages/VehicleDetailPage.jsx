import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Pencil,
  CheckCircle2,
  XCircle,
  Loader2,
  Image as ImageIcon,
  History,
  Plus,
  MessageSquare,
  Clock,
  User,
  Package,
} from "lucide-react";
import {
  getVehicle,
  approveVehicle,
  rejectVehicle,
  getVehicleHistory,
  addFault,
  updatePartsDemandStatus,
} from "../services/vehicleService";
import { useAuth } from "../contexts/AuthContext";
import clsx from "clsx";
import toast from "react-hot-toast";

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wide">
        {label}
      </p>
      <p className="text-sm text-slate-800 dark:text-slate-200 font-medium">
        {value || "—"}
      </p>
    </div>
  );
}

const STATUS_COLORS = {
  IN_WORKSHOP:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  COMPLETED:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};
const APPROVAL_COLORS = {
  PENDING:
    "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  APPROVED:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  REJECTED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const PARTS_COLORS = {
  NO_DEMAND:
    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  DEMAND_PENDING:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  RECEIVED:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  CANCELLED: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
};

const PartsBadge = ({ status }) => (
  <span
    className={clsx(
      "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
      PARTS_COLORS[status] || PARTS_COLORS.NO_DEMAND,
    )}
  >
    {status?.replace("_", " ")}
  </span>
);

export default function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [imgOpen, setImgOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [newFault, setNewFault] = useState("");
  const [addingFault, setAddingFault] = useState(false);

  useEffect(() => {
    loadVehicle();
  }, [id]);

  async function loadVehicle() {
    try {
      const v = await getVehicle(id);
      if (!v) {
        toast.error("Not found");
        navigate("/vehicles");
        return;
      }
      setVehicle(v);
      setLoading(false);
    } catch (err) {
      toast.error("Failed to load vehicle");
    }
  }

  async function fetchHistory() {
    if (history.length > 0) {
      setShowHistory(true);
      return;
    }
    try {
      const h = await getVehicleHistory(vehicle.baNumber);
      setHistory(h);
      setShowHistory(true);
    } catch (err) {
      toast.error("Failed to load history");
    }
  }

  async function doApprove() {
    setActing(true);
    try {
      await approveVehicle(id, user.uid);
      await loadVehicle();
      toast.success("Record approved");
    } catch {
      toast.error("Failed");
    } finally {
      setActing(false);
    }
  }

  async function doReject() {
    const reason = prompt("Rejection reason (optional):") ?? "";
    setActing(true);
    try {
      await rejectVehicle(id, user.uid, reason);
      await loadVehicle();
      toast.success("Record rejected");
    } catch {
      toast.error("Failed");
    } finally {
      setActing(false);
    }
  }

  async function handleAddFault() {
    if (!newFault.trim()) return;
    setAddingFault(true);
    try {
      await addFault(id, { description: newFault }, user.uid);
      await loadVehicle();
      setNewFault("");
      toast.success("Fault added");
    } catch (err) {
      toast.error("Failed to add fault");
    } finally {
      setAddingFault(false);
    }
  }

  async function handlePartsStatusChange(status) {
    try {
      await updatePartsDemandStatus(id, status, user.uid);
      await loadVehicle();
      toast.success("Parts status updated");
    } catch (err) {
      toast.error("Failed to update status");
    }
  }

  if (loading)
    return (
      <div className="flex justify-center py-16">
        <div className="w-7 h-7 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  if (!vehicle) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-10">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {vehicle.baNumber}
            </h2>
            <span
              className={clsx(
                "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                STATUS_COLORS[vehicle.status] || "bg-slate-100 text-slate-600",
              )}
            >
              {vehicle.status?.replace("_", " ")}
            </span>
            <span
              className={clsx(
                "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                APPROVAL_COLORS[vehicle.approvalStatus] ||
                  "bg-slate-100 text-slate-600",
              )}
            >
              {vehicle.approvalStatus}
            </span>
            <PartsBadge status={vehicle.partsDemandStatus} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {vehicle.model} · {vehicle.unit}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchHistory}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <History size={13} /> History
          </button>
          <button
            onClick={() => navigate(`/vehicles/${id}/edit`)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Pencil size={13} /> Edit
          </button>
        </div>
      </div>

      {/* Admin actions */}
      {isAdmin && vehicle.approvalStatus === "PENDING" && (
        <div className="flex items-center gap-3 p-4 bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-xl">
          <p className="flex-1 text-sm text-orange-700 dark:text-orange-400">
            This record is pending your approval.
          </p>
          <button
            onClick={doApprove}
            disabled={acting}
            className="flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
          >
            {acting ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <CheckCircle2 size={13} />
            )}
            Approve
          </button>
          <button
            onClick={doReject}
            disabled={acting}
            className="flex items-center gap-1.5 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
          >
            <XCircle size={13} /> Reject
          </button>
        </div>
      )}

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Details card */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Vehicle Details
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <InfoRow label="BA Number" value={vehicle.baNumber} />
              <InfoRow label="Model" value={vehicle.model} />
              <InfoRow label="Vehicle Group" value={vehicle.vehicleGroup} />
              <InfoRow label="Unit" value={vehicle.unit} />
              <InfoRow
                label="Date In"
                value={
                  vehicle.inDate
                    ? (() => {
                        try {
                          const date =
                            typeof vehicle.inDate?.toDate === "function"
                              ? vehicle.inDate.toDate()
                              : vehicle.inDate instanceof Date
                                ? vehicle.inDate
                                : new Date(vehicle.inDate?.seconds * 1000);
                          return !(date instanceof Date) ||
                            isNaN(date.getTime())
                            ? "—"
                            : date.toLocaleDateString("en-GB");
                        } catch {
                          return "—";
                        }
                      })()
                    : "—"
                }
              />
              <InfoRow label="Demand No." value={vehicle.demandNo} />
              <InfoRow
                label="Days in Workshop"
                value={vehicle.daysInWorkshop}
              />
              <InfoRow
                label="Status"
                value={vehicle.status?.replace("_", " ")}
              />
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <InfoRow label="Major Fault" value={vehicle.majorFault} />
            </div>
            {vehicle.remarks && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <InfoRow label="Remarks" value={vehicle.remarks} />
              </div>
            )}
          </div>

          {/* Faults Logging (Requirement 3) */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <MessageSquare size={14} /> Faults & Work Progress
              </h3>
            </div>

            {/* List existing faults */}
            <div className="space-y-3">
              {vehicle.faults?.length > 0 ? (
                vehicle.faults.map((f, i) => (
                  <div
                    key={f.id || i}
                    className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-700/50"
                  >
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                      {f.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={10} />{" "}
                        {f.timestamp?.toDate
                          ? f.timestamp.toDate().toLocaleString()
                          : new Date(f.timestamp).toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <User size={10} /> {f.addedBy}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 italic text-center py-4">
                  No additional faults logged yet.
                </p>
              )}
            </div>

            {/* Add new fault */}
            {vehicle.status === "IN_WORKSHOP" && (
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newFault}
                  onChange={(e) => setNewFault(e.target.value)}
                  placeholder="Describe a new fault or progress update..."
                  className="flex-1 text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
                  onKeyDown={(e) => e.key === "Enter" && handleAddFault()}
                />
                <button
                  onClick={handleAddFault}
                  disabled={addingFault || !newFault.trim()}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  {addingFault ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Plus size={16} />
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Audit Log (Requirement 3) */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Audit Log
            </h3>
            <div className="space-y-4">
              {vehicle.auditLog
                ?.slice()
                .reverse()
                .map((log, i) => (
                  <div key={i} className="flex gap-3 text-xs">
                    <div className="flex flex-col items-center">
                      <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600 mt-1" />
                      {i !== vehicle.auditLog.length - 1 && (
                        <div className="flex-1 w-px bg-slate-100 dark:bg-slate-800 my-1" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <p className="font-bold text-slate-700 dark:text-slate-300">
                        {log.action.replace("_", " ")}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        {log.details}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {log.timestamp?.toDate
                          ? log.timestamp.toDate().toLocaleString()
                          : new Date(log.timestamp).toLocaleString()}{" "}
                        · {log.userId}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Image */}
          {vehicle.imageUrl ? (
            <div
              className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 cursor-zoom-in shadow-sm bg-white dark:bg-slate-900"
              onClick={() => setImgOpen(true)}
            >
              <img
                src={vehicle.imageUrl}
                alt="Vehicle"
                className="w-full h-56 object-cover"
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-56 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <ImageIcon
                size={32}
                className="text-slate-300 dark:text-slate-600"
              />
            </div>
          )}

          {/* Parts Demand Status (Requirement 4) */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Package size={14} /> Parts Demand State
            </h3>
            <div className="flex flex-col gap-2">
              {["NO_DEMAND", "DEMAND_PENDING", "RECEIVED", "CANCELLED"].map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => handlePartsStatusChange(status)}
                    className={clsx(
                      "w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-all",
                      vehicle.partsDemandStatus === status
                        ? PARTS_COLORS[status] +
                            " border-transparent ring-1 ring-slate-200 dark:ring-slate-700 shadow-inner"
                        : "bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800",
                    )}
                  >
                    {status.replace("_", " ")}
                  </button>
                ),
              )}
            </div>
          </div>

          {/* Metadata */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-sm">
            <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Metadata
            </h3>
            <div className="space-y-3">
              <InfoRow label="Approval Status" value={vehicle.approvalStatus} />
              <InfoRow label="Created By" value={vehicle.createdBy} />
              <InfoRow
                label="Approved By"
                value={vehicle.approvedBy || "N/A"}
              />
              <InfoRow
                label="Created At"
                value={
                  vehicle.createdAt?.toDate
                    ? vehicle.createdAt.toDate().toLocaleDateString()
                    : "—"
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* History Slide-over (Requirement 2) */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowHistory(false)}
          />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  Vehicle History
                </h3>
                <p className="text-xs text-slate-500">{vehicle.baNumber}</p>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors"
              >
                <XCircle size={20} className="text-slate-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {history.length > 0 ? (
                history.map((h, i) => (
                  <div
                    key={h.id}
                    className="relative pl-6 border-l-2 border-slate-100 dark:border-slate-800 pb-2"
                  >
                    <div className="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-slate-500 ring-4 ring-white dark:ring-slate-900" />
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {h.inDate}
                        </span>
                        <span
                          className={clsx(
                            "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                            STATUS_COLORS[h.status] ||
                              "bg-slate-100 text-slate-600",
                          )}
                        >
                          {h.status?.replace("_", " ")}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        {h.majorFault}
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500">
                        <p>Unit: {h.unit}</p>
                        <p>Days: {h.daysInWorkshop}</p>
                      </div>
                      {h.remarks && (
                        <p className="text-xs text-slate-400 italic">
                          "{h.remarks}"
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                  <History size={48} className="opacity-20 mb-4" />
                  <p>No historical records found.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Image lightbox */}
      {imgOpen && vehicle.imageUrl && (
        <div
          className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4"
          onClick={() => setImgOpen(false)}
        >
          <img
            src={vehicle.imageUrl}
            alt="Vehicle"
            className="max-w-full max-h-full rounded-lg shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
