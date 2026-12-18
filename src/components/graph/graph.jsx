import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { todayPeru } from "../../utils/date.js";
import "./graph.css";

const RANGES = [
  { key: "month", label: "Mes actual" },
  { key: "compare", label: "Comparar" },
  { key: "30d", label: "30D" },
  { key: "1y", label: "1A" },
  { key: "4y", label: "4A" },
];

const TITLES = {
  month: "Ventas del mes actual",
  compare: "Comparativa de ganancia",
  "30d": "Últimos 30 días",
  "1y": "Último año",
  "4y": "Últimos 4 años",
};

const MONTH_NAMES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const COMPARE_SERIES = [
  { key: "y0", stroke: "var(--chart-y0)", strokeWidth: 2.5, fill: "url(#colorY0)" },
  { key: "y1", stroke: "var(--chart-y1)", strokeWidth: 1.9, fill: "url(#colorY1)" },
  { key: "y2", stroke: "var(--chart-y2)", strokeWidth: 1.7, fill: "none", dash: "4 4" },
];

const num = (value) => Number(value || 0);
const money = (value) => `S/. ${num(value).toFixed(2)}`;
const dayLabel = (value) => {
  const raw = String(value || "").slice(0, 10);
  const [year, month, day] = raw.split("-");
  return year && month && day ? `${day}/${month}` : raw;
};
const axisValue = (value) => {
  const n = num(value);
  if (Math.abs(n) >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (Math.abs(n) >= 1000) return `${Math.round(n / 1000)}k`;
  return n;
};

export function SalesChart({ urlBase }) {
  const [range, setRange] = useState("month");
  const [salesData, setSalesData] = useState([]);
  const [compareMeta, setCompareMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const requestIdRef = useRef(0);

  const fetchSales = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    try {
      let rows = [];
      let nextCompareMeta = null;

      if (range === "month") {
        const [year, month] = todayPeru().split("-");
        const { data } = await axios.get(
          `${urlBase}/api/v1/summaries/summaryByDay?year=${year}&month=${month}`
        );
        rows = (Array.isArray(data) ? data : []).map((row) => ({
          date: String(row.dia).slice(0, 10),
          label: dayLabel(row.dia),
          ventas: num(row.total_ventas),
          ganancia: num(row.ganancia),
        }));
      } else if (range === "compare") {
        const [yearStr, monthStr, dayStr] = todayPeru().split("-");
        const year = Number(yearStr);
        const month = Number(monthStr);
        const currentDay = Number(dayStr);
        const years = [year, year - 1, year - 2];

        const responses = await Promise.all(
          years.map((y) =>
            axios.get(
              `${urlBase}/api/v1/summaries/summaryByDay?year=${y}&month=${monthStr}`
            )
          )
        );

        const maps = responses.map((res) => {
          const map = new Map();
          const data = Array.isArray(res.data) ? res.data : [];
          for (const row of data) {
            const day = Number(String(row.dia || "").slice(8, 10));
            if (day >= 1 && day <= 31) {
              map.set(day, num(row.ganancia));
            }
          }
          return map;
        });

        const hasData = maps.some((map) => map.size > 0);
        if (hasData) {
          const daysPerYear = years.map((y) => new Date(y, month, 0).getDate());
          const maxDays = Math.max(...daysPerYear);
          rows = Array.from({ length: maxDays }, (_, idx) => {
            const day = idx + 1;
            const entry = {
              date: `${monthStr}-${String(day).padStart(2, "0")}`,
              label: `${String(day).padStart(2, "0")}/${monthStr}`,
            };
            years.forEach((_, yIdx) => {
              const limit = yIdx === 0 ? currentDay : daysPerYear[yIdx];
              entry[`y${yIdx}`] = day > limit ? null : (maps[yIdx].get(day) ?? 0);
            });
            return entry;
          });
        }

        nextCompareMeta = { years, month, currentDay };
      } else {
        const { data } = await axios.get(
          `${urlBase}/api/v1/summaries/salesRange?range=${range}`
        );
        rows = (Array.isArray(data) ? data : []).map((row) => ({
          date: row.date,
          label: row.label,
          ventas: num(row.ventas),
          ganancia: num(row.ganancia),
        }));
      }

      if (requestId === requestIdRef.current) {
        setSalesData(rows);
        setCompareMeta(nextCompareMeta);
      }
    } catch (error) {
      console.error("Error al cargar los datos de ventas:", error);
      if (requestId === requestIdRef.current) {
        setSalesData([]);
        setCompareMeta(null);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [urlBase, range]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  const isCompare = range === "compare";
  const totalVentas = salesData.reduce((acc, row) => acc + num(row.ventas), 0);
  const totalGanancia = salesData.reduce((acc, row) => acc + num(row.ganancia), 0);
  const compareTotals = isCompare
    ? COMPARE_SERIES.map(({ key }) =>
        salesData.reduce((acc, row) => acc + (row[key] == null ? 0 : num(row[key])), 0)
      )
    : [];
  const headerTitle =
    isCompare && compareMeta
      ? `Ganancia de ${MONTH_NAMES[compareMeta.month - 1]} (${compareMeta.years[2]}–${compareMeta.years[0]})`
      : TITLES[range];

  return (
    <div className="sales_chart_card">
      <div className="sales_chart_header">
        <h3>{headerTitle}</h3>
        <div className="chart_ranges">
          {RANGES.map((item) => (
            <button
              key={item.key}
              type="button"
              className={range === item.key ? "active" : ""}
              onClick={() => setRange(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="sales_chart_totals">
          {isCompare && compareMeta
            ? compareMeta.years
                .map((y, idx) =>
                  idx === 0
                    ? `${y} (al día ${compareMeta.currentDay}): ${money(compareTotals[idx])}`
                    : `${y}: ${money(compareTotals[idx])}`
                )
                .join(" · ")
            : `Ventas ${money(totalVentas)} · Ganancia ${money(totalGanancia)}`}
        </p>
      </div>

      {loading ? (
        <div style={{ height: "78%" }} className="chart_state">Cargando...</div>
      ) : salesData.length === 0 ? (
        <div style={{ height: "78%" }} className="chart_state">Sin ventas en este periodo</div>
      ) : (
        <ResponsiveContainer width="100%" height="78%">
          <AreaChart key={range} data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorVentas" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-y1)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--chart-y1)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorGanancia" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-y0)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--chart-y0)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorY0" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-y0)" stopOpacity={0.24} />
                <stop offset="95%" stopColor="var(--chart-y0)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorY1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--chart-y1)" stopOpacity={0.1} />
                <stop offset="95%" stopColor="var(--chart-y1)" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--chart-grid)" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "var(--chart-text)" }}
              interval="preserveStartEnd"
              minTickGap={18}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "var(--chart-text)" }}
              tickFormatter={axisValue}
              width={55}
            />
            <Tooltip
              contentStyle={{ borderRadius: "8px", border: "1px solid var(--chart-grid)", backgroundColor: "var(--card-bg)", color: "var(--card-text)", boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
              labelFormatter={(value) => value}
              formatter={(value, name) => [money(value), name]}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {isCompare && compareMeta ? (
              COMPARE_SERIES.map((series, idx) => (
                <Area
                  key={series.key}
                  type="monotone"
                  dataKey={series.key}
                  name={String(compareMeta.years[idx])}
                  stroke={series.stroke}
                  strokeWidth={series.strokeWidth}
                  strokeDasharray={series.dash}
                  fillOpacity={series.fill === "none" ? 0 : 1}
                  fill={series.fill === "none" ? "transparent" : series.fill}
                  connectNulls={false}
                  animationDuration={800}
                />
              ))
            ) : (
              <>
                <Area
                  type="monotone"
                  dataKey="ventas"
                  name="Ventas"
                  stroke="var(--chart-y1)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorVentas)"
                  animationDuration={800}
                />
                <Area
                  type="monotone"
                  dataKey="ganancia"
                  name="Ganancia"
                  stroke="var(--chart-y0)"
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#colorGanancia)"
                  animationDuration={800}
                />
              </>
            )}
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
