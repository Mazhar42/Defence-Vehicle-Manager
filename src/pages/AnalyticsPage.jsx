import { useEffect, useState } from "react";
import { fetchAllVehicles } from "../services/vehicleService";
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
  LineChart,
  Line,
  AreaChart,
  Area,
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

function Card({ title, children }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
      <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
        {title}
      </h3>
      {children}
    </div>
  );
}

const tooltipStyle = (dark) => ({
  backgroundColor: dark ? "#1e293b" : "#ffffff",
  border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
  borderRadius: 8,
  color: dark ? "#e2e8f0" : "#1e293b",
  fontSize: 12,
});

export default function AnalyticsPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const { dark } = useTheme();

  useEffect(() => {
    fetchAllVehicles()
      .then((d) => {
        setVehicles(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex justify-center py-16">
        <div className="w-7 h-7 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" />
      </div>
    );

  // ── Derived data ──────────────────────────────────────────────────────────

  // 1. Fault Frequency (Requirement 1)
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
      name: name.charAt(0).toUpperCase() + name.slice(1),
      count,
    }));

  // 2. Intake Trend (Requirement 1)
  const intakeTrend = (() => {
    const getDate = (v) => {
      if (v.createdAt?.toDate) return v.createdAt.toDate();
      if (v.inDate?.toDate) return v.inDate.toDate();
      if (v.inDate instanceof Date) return v.inDate;
      return new Date();
    };

    const sorted = [...vehicles].sort((a, b) => {
      const da = getDate(a);
      const db = getDate(b);
      return da - db;
    });

    let cumulative = 0;
    const map = {};
    sorted.forEach((v) => {
      try {
        const d = getDate(v);
        if (isNaN(d.getTime())) return; // Skip invalid dates
        const key = d.toISOString().split("T")[0]; // YYYY-MM-DD
        cumulative += 1;
        map[key] = cumulative;
      } catch (e) {
        // Skip records with invalid dates
      }
    });

    return Object.entries(map).map(([date, count]) => ({ date, count }));
  })();

  // 3. Parts Status Distribution (Requirement 1)
  const partsDist = Object.entries(
    vehicles.reduce((acc, v) => {
      const status = v.partsDemandStatus || "NO_DEMAND";
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {}),
  ).map(([name, value]) => ({ name, value }));

  // Existing derived data
  const modelFaults = Object.entries(
    vehicles.reduce((acc, v) => {
      acc[v.model] = (acc[v.model] || 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  const axisStyle = { fill: dark ? "#94a3b8" : "#64748b", fontSize: 11 };

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Advanced Analytics
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Real-time workshop performance and diagnostic trends —{" "}
          {vehicles.length} records analyzed
        </p>
      </div>

      {vehicles.length === 0 ? (
        <div className="py-24 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800">
          No vehicle records found. Analytics will appear once data is
          populated.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Intake Trend (Requirement 1) */}
          <Card title="Cumulative Vehicle Intake Trend">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart
                data={intakeTrend}
                margin={{ left: 0, right: 20, top: 10 }}
              >
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4d7c0f" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4d7c0f" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={dark ? "#334155" : "#f1f5f9"}
                  vertical={false}
                />
                <XAxis dataKey="date" tick={axisStyle} hide />
                <YAxis tick={axisStyle} />
                <Tooltip contentStyle={tooltipStyle(dark)} />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#4d7c0f"
                  fillOpacity={1}
                  fill="url(#colorCount)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Fault Frequency (Requirement 1) */}
          <Card title="Top 5 Common Faults">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={faultFrequency}
                layout="vertical"
                margin={{ left: 8, right: 30 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={dark ? "#334155" : "#f1f5f9"}
                  horizontal={false}
                />
                <XAxis type="number" tick={axisStyle} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={140}
                  tick={{ ...axisStyle, fontSize: 10 }}
                />
                <Tooltip contentStyle={tooltipStyle(dark)} />
                <Bar
                  dataKey="count"
                  fill="#8b5cf6"
                  radius={[0, 4, 4, 0]}
                  barSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Parts Status Distribution (Requirement 1) */}
          <Card title="Parts Demand Distribution">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={partsDist}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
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
                <Tooltip contentStyle={tooltipStyle(dark)} />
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
          </Card>

          {/* Most Frequently Repaired Models */}
          <Card title="Repairs by Vehicle Model">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={modelFaults}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={dark ? "#334155" : "#f1f5f9"}
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ ...axisStyle, fontSize: 9 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={50}
                />
                <YAxis tick={axisStyle} />
                <Tooltip contentStyle={tooltipStyle(dark)} />
                <Bar
                  dataKey="count"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}
    </div>
  );
}
