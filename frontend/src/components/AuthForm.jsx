import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function AuthForm({ mode = "login", onSubmit }) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      await onSubmit(form);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to authenticate");
    }
  };

  return (
    <div className="shell">
      <div className="card" style={{ maxWidth: 420, margin: "40px auto" }}>
        <h2>{isSignup ? "Create account" : "Welcome back"}</h2>
        <form className="form" onSubmit={handleSubmit}>
          {isSignup && (
            <label>
              Name
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
          )}
          <label>
            Email
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              minLength={8}
              required
            />
          </label>
          {error && <div className="status-danger">{error}</div>}
          <button className="button" type="submit">
            {isSignup ? "Sign up" : "Log in"}
          </button>
          <div className="muted">
            {isSignup ? (
              <>
                Already have an account? <Link to="/login">Log in</Link>
              </>
            ) : (
              <>
                No account? <Link to="/signup">Sign up</Link>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
