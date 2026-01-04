import { useState } from "react";

export function GoalsCard({ goals, onAdd, isLoading }) {
  const [form, setForm] = useState({
    name: "",
    targetAmount: "",
    deadline: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd({
      ...form,
      targetAmount: Number(form.targetAmount),
      deadline: form.deadline ? new Date(form.deadline).toISOString() : null,
    });
    setForm({ name: "", targetAmount: "", deadline: "" });
  };

  return (
    <div className="grid" style={{ gap: 12 }}>
      <div className="stack" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <h3>Savings goals</h3>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <input
          className="input"
          placeholder="Goal name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <input
          className="input"
          placeholder="Target amount"
          type="number"
          step="0.01"
          value={form.targetAmount}
          onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
          required
        />
        <input
          className="input"
          type="date"
          value={form.deadline}
          onChange={(e) => setForm({ ...form, deadline: e.target.value })}
        />
        <button className="button" type="submit">
          Create goal
        </button>
      </form>

      {isLoading ? (
        <div className="muted">Loading...</div>
      ) : (
        <div className="grid" style={{ gap: 8 }}>
          {goals?.map((goal) => (
            <div key={goal.id} className="card" style={{ background: "#0b1224" }}>
              <div className="stack" style={{ justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{goal.name}</div>
                  <div className="muted" style={{ fontSize: 12 }}>
                    Target ${Number(goal.targetAmount).toFixed(2)}
                    {goal.deadline && ` • Due ${new Date(goal.deadline).toLocaleDateString()}`}
                  </div>
                </div>
                <div className="pill">{Math.min((goal.currentAmount / goal.targetAmount) * 100, 100).toFixed(0)}%</div>
              </div>
            </div>
          ))}
          {!goals?.length && <div className="muted">No goals yet.</div>}
        </div>
      )}
    </div>
  );
}
