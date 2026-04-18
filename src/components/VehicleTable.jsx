import { useRef, useState, useCallback, useEffect } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  Search,
  Filter,
  X,
  SlidersHorizontal,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import clsx from "clsx";

const COLUMNS = [
  { key: "baNumber", label: "BA Number", width: 110, mono: true },
  { key: "model", label: "Model", width: 160 },
  { key: "vehicleGroup", label: "Group", width: 110 },
  { key: "unit", label: "Unit", width: 160 },
  { key: "partsDemandStatus", label: "Parts", width: 130 },
  { key: "inDate", label: "In Date", width: 100 },
  { key: "daysInWorkshop", label: "Days", width: 60, align: "right" },
  { key: "status", label: "Status", width: 120 },
  { key: "approvalStatus", label: "Approval", width: 100 },
];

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

function Badge({ value, map }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap",
        map[value] ||
          "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
      )}
    >
      {value?.replace("_", " ")}
    </span>
  );
}

function SortIcon({ col, sortCol, sortDir }) {
  if (sortCol !== col)
    return (
      <ArrowUpDown size={12} className="text-slate-300 dark:text-slate-600" />
    );
  return sortDir === "asc" ? (
    <ArrowUp size={12} className="text-slate-700" />
  ) : (
    <ArrowDown size={12} className="text-slate-700" />
  );
}

// Helper to format Firestore Timestamp objects
function formatValue(value, key) {
  if (!value) return "—";
  // Handle Firestore Timestamps (have toDate method or {seconds, nanoseconds} structure)
  if (
    key === "inDate" &&
    (typeof value?.toDate === "function" || value?.seconds !== undefined)
  ) {
    try {
      const date =
        typeof value?.toDate === "function"
          ? value.toDate()
          : new Date(value.seconds * 1000);
      if (!(date instanceof Date) || isNaN(date.getTime())) return "—";
      return date.toLocaleDateString("en-GB");
    } catch {
      return "—";
    }
  }
  return value;
}

export default function VehicleTable({ rows, loading, onDelete, isAdmin }) {
  const navigate = useNavigate();

  // ── Search & filter ───────────────────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: "",
    approvalStatus: "",
    vehicleGroup: "",
    partsDemandStatus: "",
  });

  // ── Sort ──────────────────────────────────────────────────────────────────
  const [sortCol, setSortCol] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");

  function toggleSort(col) {
    if (sortCol === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortCol(col);
      setSortDir("asc");
    }
  }

  // ── Derived data ──────────────────────────────────────────────────────────
  const filtered = rows
    .filter((r) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !r.baNumber?.toLowerCase().includes(q) &&
          !r.model?.toLowerCase().includes(q) &&
          !r.unit?.toLowerCase().includes(q) &&
          !r.majorFault?.toLowerCase().includes(q)
        )
          return false;
      }
      if (filters.status && r.status !== filters.status) return false;
      if (filters.approvalStatus && r.approvalStatus !== filters.approvalStatus)
        return false;
      if (filters.vehicleGroup && r.vehicleGroup !== filters.vehicleGroup)
        return false;
      if (
        filters.partsDemandStatus &&
        r.partsDemandStatus !== filters.partsDemandStatus
      )
        return false;
      return true;
    })
    .sort((a, b) => {
      const av = a[sortCol] ?? "";
      const bv = b[sortCol] ?? "";
      const cmp = typeof av === "string" ? av.localeCompare(bv) : av - bv;
      return sortDir === "asc" ? cmp : -cmp;
    });

  // ── Virtual list ──────────────────────────────────────────────────────────
  const parentRef = useRef(null);
  const ROW_HEIGHT = 44;

  const virtualizer = useVirtualizer({
    count: filtered.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const totalHeight = virtualizer.getTotalSize();

  // unique groups for filter dropdown
  const groups = [
    ...new Set(rows.map((r) => r.vehicleGroup).filter(Boolean)),
  ].sort();

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search BA number, model, unit, fault..."
            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent transition"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Filter button */}
        <button
          onClick={() => setFilterOpen((o) => !o)}
          className={clsx(
            "flex items-center gap-1.5 px-3 py-2 text-sm rounded-lg border transition-colors",
            filterOpen || activeFilterCount > 0
              ? "bg-slate-100 dark:bg-slate-900/20 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400",
          )}
        >
          <SlidersHorizontal size={14} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-slate-800 text-white text-xs flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Count */}
        <p className="text-xs text-slate-400 dark:text-slate-500 ml-auto">
          {filtered.length} of {rows.length} records
        </p>
      </div>

      {/* Filter panel */}
      {filterOpen && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-wrap gap-3">
          <div className="flex flex-col gap-1 min-w-36">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters((f) => ({ ...f, status: e.target.value }))
              }
              className="text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">All</option>
              <option value="IN_WORKSHOP">In Workshop</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
          <div className="flex flex-col gap-1 min-w-36">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Approval
            </label>
            <select
              value={filters.approvalStatus}
              onChange={(e) =>
                setFilters((f) => ({ ...f, approvalStatus: e.target.value }))
              }
              className="text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">All</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
          <div className="flex flex-col gap-1 min-w-36">
            <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Parts Status
            </label>
            <select
              value={filters.partsDemandStatus}
              onChange={(e) =>
                setFilters((f) => ({ ...f, partsDemandStatus: e.target.value }))
              }
              className="text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">All</option>
              <option value="NO_DEMAND">No Demand</option>
              <option value="DEMAND_PENDING">Demand Pending</option>
              <option value="RECEIVED">Received</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          {groups.length > 0 && (
            <div className="flex flex-col gap-1 min-w-36">
              <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Vehicle Group
              </label>
              <select
                value={filters.vehicleGroup}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, vehicleGroup: e.target.value }))
                }
                className="text-sm px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
              >
                <option value="">All</option>
                {groups.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          )}
          {activeFilterCount > 0 && (
            <div className="flex items-end">
              <button
                onClick={() =>
                  setFilters({
                    status: "",
                    approvalStatus: "",
                    vehicleGroup: "",
                    partsDemandStatus: "",
                  })
                }
                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 px-2 py-1.5"
              >
                <X size={12} /> Clear filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="overflow-x-auto">
          <div
            style={{
              minWidth: COLUMNS.reduce((s, c) => s + c.width, 56) + "px",
            }}
          >
            <div className="flex items-center border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
              {COLUMNS.map((col) => (
                <div
                  key={col.key}
                  style={{ width: col.width, minWidth: col.width }}
                  className={clsx(
                    "flex items-center gap-1.5 px-3 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider cursor-pointer select-none hover:text-slate-700 dark:hover:text-slate-200 transition-colors",
                    col.align === "right" && "justify-end",
                  )}
                  onClick={() => toggleSort(col.key)}
                >
                  <span>{col.label}</span>
                  <SortIcon col={col.key} sortCol={sortCol} sortDir={sortDir} />
                </div>
              ))}
              {/* Actions column */}
              <div className="flex-1 min-w-[80px] px-3 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Actions
              </div>
            </div>

            {/* Virtual body */}
            {loading ? (
              <div className="flex justify-center py-16">
                <div className="w-7 h-7 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-16 text-center text-sm text-slate-400 dark:text-slate-500">
                {rows.length === 0
                  ? "No vehicle records found. Add the first one!"
                  : "No records match your filters."}
              </div>
            ) : (
              <div
                ref={parentRef}
                style={{
                  height: Math.min(filtered.length * ROW_HEIGHT, 520) + "px",
                  overflowY: "auto",
                  overflowX: "hidden",
                }}
              >
                <div
                  style={{ height: totalHeight + "px", position: "relative" }}
                >
                  {virtualItems.map((vRow) => {
                    const r = filtered[vRow.index];
                    const isEven = vRow.index % 2 === 0;
                    return (
                      <div
                        key={r.id}
                        data-index={vRow.index}
                        ref={virtualizer.measureElement}
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          transform: `translateY(${vRow.start}px)`,
                          height: ROW_HEIGHT + "px",
                        }}
                        className={clsx(
                          "flex items-center border-b border-slate-100 dark:border-slate-800/80 hover:bg-slate-100/60 dark:hover:bg-slate-900/10 group transition-colors cursor-pointer",
                          isEven
                            ? "bg-white dark:bg-slate-900"
                            : "bg-slate-50/50 dark:bg-slate-800/20",
                        )}
                        onClick={() => navigate(`/vehicles/${r.id}`)}
                      >
                        {COLUMNS.map((col) => {
                          let cell;
                          if (col.key === "status") {
                            cell = (
                              <Badge value={r.status} map={STATUS_COLORS} />
                            );
                          } else if (col.key === "approvalStatus") {
                            cell = (
                              <Badge
                                value={r.approvalStatus}
                                map={APPROVAL_COLORS}
                              />
                            );
                          } else if (col.key === "partsDemandStatus") {
                            cell = (
                              <Badge
                                value={r.partsDemandStatus || "NO_DEMAND"}
                                map={PARTS_COLORS}
                              />
                            );
                          } else {
                            cell = (
                              <span
                                className={clsx(
                                  "truncate text-xs",
                                  col.mono &&
                                    "font-mono font-semibold text-slate-700 dark:text-slate-300",
                                  !col.mono &&
                                    "text-slate-600 dark:text-slate-400",
                                  col.align === "right" && "w-full text-right",
                                )}
                              >
                                {formatValue(r[col.key], col.key)}
                              </span>
                            );
                          }
                          return (
                            <div
                              key={col.key}
                              style={{ width: col.width, minWidth: col.width }}
                              className={clsx(
                                "px-3 overflow-hidden",
                                col.align === "right" && "flex justify-end",
                              )}
                            >
                              {cell}
                            </div>
                          );
                        })}

                        {/* Actions */}
                        <div
                          className="flex-1 min-w-[80px] px-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => navigate(`/vehicles/${r.id}`)}
                            className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-900/20 transition-colors"
                            title="View"
                          >
                            <Eye size={13} />
                          </button>
                          <button
                            onClick={() => navigate(`/vehicles/${r.id}/edit`)}
                            className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            title="Edit"
                          >
                            <Pencil size={13} />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => onDelete && onDelete(r)}
                              className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
