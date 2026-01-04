import { useState } from "react";

export function TransactionsTable({ data, isLoading, onAdd }) {
  const [form, setForm] = useState({
    type: "EXPENSE",
    category: "General",
    amount: "",
    occurredAt: new Date().toISOString().slice(0, 10),
    note: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd({
      ...form,
      amount: Number(form.amount),
      occurredAt: new Date(form.occurredAt).toISOString(),
    });
    setForm((prev) => ({ ...prev, amount: "", note: "" }));
  };

  return (
    <div className="grid" style={{ gap: 12 }}>
      <div className="stack" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <h3>Transactions</h3>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <div className="stack" style={{ flexWrap: "wrap" }}>
          <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
          <input
            className="input"
            placeholder="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          />
          <input
            className="input"
            type="number"
            step="0.01"
            placeholder="Amount"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
          />
          <input
            className="input"
            type="date"
            value={form.occurredAt}
            onChange={(e) => setForm({ ...form, occurredAt: e.target.value })}
            required
          />
          <input
            className="input"
            placeholder="Note"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
          />
          <button className="button" type="submit">
            Add
          </button>
        </div>
      </form>

      {isLoading ? (
        <div className="muted">Loading...</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Note</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((tx) => (
              <tr key={tx.id}>
                <td>
                  <span className={`pill ${tx.type === "EXPENSE" ? "status-danger" : "status-success"}`}>
                    {tx.type}
                  </span>
                </td>
                <td>{tx.category}</td>
                <td>${Number(tx.amount).toFixed(2)}</td>
                <td>{new Date(tx.occurredAt).toLocaleDateString()}</td>
                <td className="muted">{tx.note || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
