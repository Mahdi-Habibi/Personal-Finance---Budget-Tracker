import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/client.js";
import { SpendingChart } from "./SpendingChart.jsx";
import { TransactionsTable } from "./TransactionsTable.jsx";
import { GoalsCard } from "./GoalsCard.jsx";

export function Dashboard({ user, onLogout }) {
  const queryClient = useQueryClient();
  const [period, setPeriod] = useState("monthly");

  const transactionsQuery = useQuery({
    queryKey: ["transactions"],
    queryFn: async () => (await api.get("/transactions")).data.items,
  });

  const goalsQuery = useQuery({
    queryKey: ["goals"],
    queryFn: async () => (await api.get("/goals")).data.items,
  });

  const summaryQuery = useQuery({
    queryKey: ["analytics", period],
    queryFn: async () => (await api.get(`/analytics/summary?period=${period}`)).data,
  });

  const predictionQuery = useQuery({
    queryKey: ["analytics", "prediction"],
    queryFn: async () => (await api.get("/analytics/prediction")).data,
  });

  const addTransaction = useMutation({
    mutationFn: (payload) => api.post("/transactions", payload),
    onSuccess: () => {
      queryClient.invalidateQueries(["transactions"]);
      queryClient.invalidateQueries(["analytics"]);
    },
  });

  const addGoal = useMutation({
    mutationFn: (payload) => api.post("/goals", payload),
    onSuccess: () => queryClient.invalidateQueries(["goals"]),
  });

  const totals = summaryQuery.data?.totals ?? { income: 0, expense: 0, net: 0 };

  const nextMonthPrediction = useMemo(() => {
    if (!predictionQuery.data?.predictedMonthlyExpense) return null;
    return predictionQuery.data.predictedMonthlyExpense;
  }, [predictionQuery.data]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">Budget Tracker</div>
        <div className="stack">
          <span className="muted">Signed in as {user?.email}</span>
          <button className="button outline" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>
      <div className="shell grid" style={{ gap: 20 }}>
        <section className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))" }}>
          <MetricCard label="Income" value={totals.income} />
          <MetricCard label="Expenses" value={totals.expense} danger />
          <MetricCard label="Net" value={totals.net} />
          <MetricCard
            label="Next month (pred.)"
            value={nextMonthPrediction ?? 0}
            subtitle={nextMonthPrediction ? "Based on historical expenses" : "Add more data to unlock prediction"}
          />
        </section>

        <div className="card">
          <div className="stack" style={{ justifyContent: "space-between", alignItems: "center" }}>
            <h3>Spending insights</h3>
            <select className="input" value={period} onChange={(e) => setPeriod(e.target.value)} style={{ maxWidth: 150 }}>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <SpendingChart summary={summaryQuery.data} />
        </div>

        <div className="grid" style={{ gridTemplateColumns: "2fr 1fr", gap: 16 }}>
          <div className="card">
            <TransactionsTable
              data={transactionsQuery.data}
              isLoading={transactionsQuery.isLoading}
              onAdd={async (payload) => {
                await addTransaction.mutateAsync(payload);
              }}
            />
          </div>
          <div className="card">
            <GoalsCard
              goals={goalsQuery.data}
              onAdd={async (payload) => addGoal.mutateAsync(payload)}
              isLoading={goalsQuery.isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value, danger, subtitle }) {
  return (
    <div className="card">
      <div className="muted">{label}</div>
      <div style={{ fontSize: 28, fontWeight: 700, color: danger ? "var(--danger)" : "var(--text)" }}>
        ${Number(value || 0).toFixed(2)}
      </div>
      {subtitle && <div className="muted" style={{ fontSize: 12 }}>{subtitle}</div>}
    </div>
  );
}
