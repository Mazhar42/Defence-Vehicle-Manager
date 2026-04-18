import { useEffect, useState } from "react";
import {
  Truck,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { fetchAllVehicles } from "../services/vehicleService";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import clsx from "clsx";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LabelList,
} from "recharts";
import { useTheme } from "../contexts/ThemeContext";

const COLORS = [
  "#4d7c0f",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
];

const PARTS_STATUS_COLORS = {
  NO_DEMAND: "#64748b",
  DEMAND_PENDING: "#f59e0b",
  RECEIVED: "#10b981",
  CANCELLED: "#f43f5e",
};

const MAX_FAULT_LABEL_LENGTH = 30;

function toTitleCase(value = "") {
  return value.replace(/\b\w/g, (char) => char.toUpperCase());
}

function truncateText(value = "", maxLength = MAX_FAULT_LABEL_LENGTH) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trimEnd()}…`;
}

function wrapLabel(value = "", maxCharsPerLine = 16, maxLines = 2) {
  const words = value.split(/\s+/).filter(Boolean);

  if (!words.length) return [""];

  const lines = [];
  let currentLine = "";

  words.forEach((word) => {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (candidate.length <= maxCharsPerLine) {
      currentLine = candidate;
      return;
    }

    if (currentLine) lines.push(currentLine);
    currentLine = word;
  });

  if (currentLine) lines.push(currentLine);

  if (lines.length <= maxLines) return lines;

  const visibleLines = lines.slice(0, maxLines);
  visibleLines[maxLines - 1] = truncateText(
    visibleLines[maxLines - 1],
    maxCharsPerLine,
  );
  return visibleLines;
}

function FaultAxisTick({ x, y, payload }) {
  const lines = wrapLabel(payload.value);

  return (
    <g transform={`translate(${x},${y})`}>
      <title>{payload.value}</title>
      <text
        x={0}
        y={0}
        dy={4}
        textAnchor="end"
        fill="currentColor"
        className="fill-slate-500 dark:fill-slate-400 text-[11px]"
      >
        {lines.map((line, index) => (
          <tspan
            key={`${payload.value}-${index}`}
            x={0}
            dy={index === 0 ? 0 : 12}
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

function FaultTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="max-w-xs rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
        {label}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Vehicles affected:{" "}
        <span className="font-semibold text-slate-900 dark:text-slate-100">
          {payload[0].value}
        </span>
      </p>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, sub }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 flex items-start gap-4">
      <div
        className={clsx(
          "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
          color,
        )}
      >
        <Icon size={18} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          {value}
        </p>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
          {label}
        </p>
        {sub && (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h3>
      {subtitle && (
        <p className="mt-1 mb-4 text-xs text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
}

function RecentRow({ v, onClick }) {
  const statusColors = {
    IN_WORKSHOP:
      "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    COMPLETED:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    PENDING: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  };
  const approvalColors = {
    PENDING:
      "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    APPROVED:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    REJECTED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };

  return (
    <tr
      onClick={() => onClick(v.id)}
      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
    >
      <td className="py-3 px-4 text-xs font-mono text-slate-700 dark:text-slate-300 font-medium">
        {v.baNumber}
      </td>
      <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">
        {v.model}
      </td>
      <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-500">
        {v.unit}
      </td>
      <td className="py-3 px-4">
        <span
          className={clsx(
            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
            statusColors[v.status] || "bg-slate-100 text-slate-600",
          )}
        >
          {v.status?.replace("_", " ")}
        </span>
      </td>
      <td className="py-3 px-4">
        <span
          className={clsx(
            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
            approvalColors[v.approvalStatus] || "bg-slate-100 text-slate-600",
          )}
        >
          {v.approvalStatus}
        </span>
      </td>
    </tr>
  );
}

export default function Dashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { dark } = useTheme();

  useEffect(() => {
    fetchAllVehicles()
      .then((data) => {
        setVehicles(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const total = vehicles.length;
  const inWorkshop = vehicles.filter((v) => v.status === "IN_WORKSHOP").length;
  const completed = vehicles.filter((v) => v.status === "COMPLETED").length;
  const pending = vehicles.filter((v) => v.approvalStatus === "PENDING").length;
  const approved = vehicles.filter(
    (v) => v.approvalStatus === "APPROVED",
  ).length;
  const rejected = vehicles.filter(
    (v) => v.approvalStatus === "REJECTED",
  ).length;

  const avgDays =
    vehicles.filter((v) => v.daysInWorkshop > 0).length > 0
      ? (
          vehicles.reduce((s, v) => s + (Number(v.daysInWorkshop) || 0), 0) /
          vehicles.filter((v) => v.daysInWorkshop > 0).length
        ).toFixed(1)
      : "—";

  const recent = [...vehicles].slice(0, 8);

  // Chart Data
  const faultFrequency = Object.entries(
    vehicles.reduce((acc, v) => {
      const fault = v.majorFault?.toLowerCase().trim() || "unknown";
      acc[fault] = (acc[fault] || 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name: toTitleCase(name),
      shortName: truncateText(toTitleCase(name)),
      count,
    }));

  const partsDist = Object.entries(
    vehicles.reduce((acc, v) => {
      const status = v.partsDemandStatus || "NO_DEMAND";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {}),
  ).map(([name, value]) => ({ name, value }));

  const tooltipStyle = {
    backgroundColor: dark ? "#1e293b" : "#ffffff",
    border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
    borderRadius: 8,
    color: dark ? "#e2e8f0" : "#1e293b",
    fontSize: 12,
  };

  const axisStyle = { fill: dark ? "#94a3b8" : "#64748b", fontSize: 11 };

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Welcome back, {profile?.displayName?.split(" ")[0] || "User"}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Here's what's happening in the workshop today.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Records"
          value={total}
          icon={Truck}
          color="bg-slate-600"
        />
        <StatCard
          label="In Workshop"
          value={inWorkshop}
          icon={Clock}
          color="bg-yellow-500"
        />
        <StatCard
          label="Completed"
          value={completed}
          icon={CheckCircle2}
          color="bg-green-600"
        />
        <StatCard
          label="Avg. Days"
          value={avgDays}
          icon={TrendingUp}
          color="bg-slate-800"
          sub="in workshop"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="Pending Approval"
          value={pending}
          icon={AlertCircle}
          color="bg-orange-500"
        />
        <StatCard
          label="Approved"
          value={approved}
          icon={CheckCircle2}
          color="bg-emerald-600"
        />
        <StatCard
          label="Rejected"
          value={rejected}
          icon={XCircle}
          color="bg-red-500"
        />
      </div>

      {/* Recent Records */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Recent Records
          </h3>
          <button
            onClick={() => navigate("/vehicles")}
            className="text-xs text-slate-700 dark:text-slate-300 font-medium hover:underline"
          >
            View all →
          </button>
        </div>
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  {["BA Number", "Model", "Unit", "Status", "Approval"].map(
                    (h) => (
                      <th
                        key={h}
                        className="py-2.5 px-4 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-sm text-slate-400"
                    >
                      No records yet
                    </td>
                  </tr>
                ) : (
                  recent.map((v) => (
                    <RecentRow
                      key={v.id}
                      v={v}
                      onClick={(id) => navigate(`/vehicles/${id}`)}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Charts Section */}
      {vehicles.length > 0 && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <BarChart3 size={20} />
                Quick Analytics
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Key metrics and trends at a glance
              </p>
            </div>
            <button
              onClick={() => navigate("/analytics")}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-700 dark:border-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900/20 transition-colors"
            >
              View Full Analytics →
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Common Faults Bar Chart */}
            {faultFrequency.length > 0 && (
              <ChartCard
                title="Top Faults"
                subtitle="Hover over a bar to see the full fault description and affected vehicle count."
              >
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                    data={faultFrequency}
                    layout="vertical"
                    barCategoryGap={14}
                    margin={{ top: 4, left: 90, right: 24, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={dark ? "#334155" : "#f1f5f9"}
                      horizontal={false}
                    />
                    <XAxis
                      type="number"
                      tick={axisStyle}
                      allowDecimals={false}
                    />
                    <YAxis
                      dataKey="shortName"
                      type="category"
                      width={92}
                      interval={0}
                      tickLine={false}
                      axisLine={false}
                      tick={<FaultAxisTick />}
                    />
                    <Tooltip
                      cursor={{
                        fill: dark
                          ? "rgba(139, 92, 246, 0.12)"
                          : "rgba(139, 92, 246, 0.08)",
                      }}
                      content={<FaultTooltip />}
                      labelFormatter={(_, payload) =>
                        payload?.[0]?.payload?.name
                      }
                    />
                    <Bar
                      dataKey="count"
                      fill="#8b5cf6"
                      radius={[0, 8, 8, 0]}
                      activeBar={{ fill: "#7c3aed" }}
                    >
                      <LabelList
                        dataKey="count"
                        position="right"
                        className="fill-slate-500 dark:fill-slate-400"
                        fontSize={11}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            )}

            {/* Parts Distribution Pie Chart */}
            {partsDist.length > 0 && (
              <ChartCard title="Parts Demand Status">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={partsDist}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {partsDist.map((entry, i) => (
                        <Cell
                          key={i}
                          fill={
                            PARTS_STATUS_COLORS[entry.name] ||
                            COLORS[i % COLORS.length]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      formatter={(value) => (
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          {value.replace("_", " ")}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            )}
          </div>
        </>
      )}
    </div>
  );
}
