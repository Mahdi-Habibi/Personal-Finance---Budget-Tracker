import { useMemo } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export function SpendingChart({ summary }) {
  const chartData = useMemo(() => {
    if (!summary?.byPeriod) return null;
    const labels = Object.keys(summary.byPeriod);
    const income = labels.map((k) => summary.byPeriod[k].income || 0);
    const expense = labels.map((k) => summary.byPeriod[k].expense || 0);
    return {
      labels,
      datasets: [
        {
          label: "Income",
          data: income,
          borderColor: "#34d399",
          backgroundColor: "rgba(52,211,153,0.1)",
          tension: 0.3,
        },
        {
          label: "Expenses",
          data: expense,
          borderColor: "#f472b6",
          backgroundColor: "rgba(244,114,182,0.1)",
          tension: 0.3,
        },
      ],
    };
  }, [summary]);

  if (!chartData) return <div className="muted">Add transactions to see trends.</div>;

  return (
    <div style={{ height: 360 }}>
      <Line
        data={chartData}
        options={{
          plugins: { legend: { labels: { color: "#e2e8f0" } } },
          scales: {
            x: { ticks: { color: "#94a3b8" }, grid: { color: "#1f2937" } },
            y: { ticks: { color: "#94a3b8" }, grid: { color: "#1f2937" } },
          },
        }}
      />
    </div>
  );
}
