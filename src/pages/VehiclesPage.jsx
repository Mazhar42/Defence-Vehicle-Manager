import { useEffect, useState, useMemo } from "react";
import { Plus, Download, Filter, X, Calendar } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { fetchAllVehicles, deleteVehicle } from "../services/vehicleService";
import { useAuth } from "../contexts/AuthContext";
import { useVehicleFilter } from "../hooks/useVehicleFilter";
import VehicleTable from "../components/VehicleTable";
import toast from "react-hot-toast";
import xlsx from "json-as-xlsx";
import clsx from "clsx";

export default function VehiclesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { filters, setFilter, clearFilters, filteredVehicles } =
    useVehicleFilter(rows);

  async function load() {
    setLoading(true);
    try {
      const data = await fetchAllVehicles();
      setRows(data);
    } catch (err) {
      toast.error("Failed to load vehicles");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(vehicle) {
    if (
      !confirm(`Delete record for ${vehicle.baNumber}? This cannot be undone.`)
    )
      return;
    try {
      await deleteVehicle(vehicle.id, vehicle.imageUrl);
      setRows((r) => r.filter((v) => v.id !== vehicle.id));
      toast.success("Record deleted");
    } catch {
      toast.error("Failed to delete record");
    }
  }

  function handleExport() {
    if (filteredVehicles.length === 0) {
      toast.error("No data to export");
      return;
    }

    const data = [
      {
        sheet: "Vehicles",
        columns: [
          { label: "BA Number", value: "baNumber" },
          { label: "Model", value: "model" },
          { label: "Group", value: "vehicleGroup" },
          { label: "Unit", value: "unit" },
          { label: "In Date", value: "inDate" },
          { label: "Major Fault", value: "majorFault" },
          { label: "Days", value: "daysInWorkshop" },
          { label: "Status", value: "status" },
          { label: "Parts Status", value: "partsDemandStatus" },
          { label: "Approval", value: "approvalStatus" },
          { label: "Created By", value: "createdBy" },
          { label: "Remarks", value: "remarks" },
        ],
        content: filteredVehicles.map((v) => ({
          ...v,
          status: v.status?.replace("_", " "),
          partsDemandStatus: v.partsDemandStatus?.replace("_", " "),
        })),
      },
    ];

    const settings = {
      fileName: `Vehicle_Report_${new Date().toISOString().split("T")[0]}`,
      extraLength: 3,
      writeOptions: {},
    };

    xlsx(data, settings);
    toast.success("Excel file generated");
  }

  const activeFilterCount = Object.values(filters).filter((v) =>
    typeof v === "string" ? v !== "" : v.start !== "" || v.end !== "",
  ).length;

  return (
    <div className="space-y-4 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Vehicle Records
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {rows.length} total workshop entries
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Download size={15} />
            Export
          </button>
          <button
            onClick={() => navigate("/vehicles/add")}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            <Plus size={15} />
            Add Vehicle
          </button>
        </div>
      </div>

      {/* Advanced Filter Bar (Requirement 5) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300">
            <Filter size={16} />
            Advanced Search & Analysis
          </div>
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-xs text-rose-500 hover:text-rose-600 font-medium flex items-center gap-1"
            >
              <X size={12} /> Clear All Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Search Keywords
            </label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              placeholder="BA, Model, Fault..."
              className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Date From
            </label>
            <div className="relative">
              <Calendar
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="date"
                value={filters.dateRange.start}
                onChange={(e) =>
                  setFilter("dateRange", {
                    ...filters.dateRange,
                    start: e.target.value,
                  })
                }
                className="w-full text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Date To
            </label>
            <div className="relative">
              <Calendar
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="date"
                value={filters.dateRange.end}
                onChange={(e) =>
                  setFilter("dateRange", {
                    ...filters.dateRange,
                    end: e.target.value,
                  })
                }
                className="w-full text-sm pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Parts Status
            </label>
            <select
              value={filters.partsDemandStatus}
              onChange={(e) => setFilter("partsDemandStatus", e.target.value)}
              className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-500"
            >
              <option value="">All Statuses</option>
              <option value="NO_DEMAND">No Demand</option>
              <option value="DEMAND_PENDING">Demand Pending</option>
              <option value="RECEIVED">Received</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      <VehicleTable
        rows={filteredVehicles}
        loading={loading}
        onDelete={handleDelete}
        isAdmin={isAdmin}
      />
    </div>
  );
}
