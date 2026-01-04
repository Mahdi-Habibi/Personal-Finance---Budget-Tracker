import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AuthForm from "./components/AuthForm.jsx";
import { Dashboard } from "./components/Dashboard.jsx";
import { useAuth } from "./hooks/useAuth.js";

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="shell muted">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

export default function App() {
  const auth = useAuth();

  if (auth.loading) return <div className="shell muted">Loading...</div>;

  return (
    <Routes>
      <Route
        path="/"
        element={
          <RequireAuth>
            <Dashboard user={auth.user} onLogout={auth.logout} />
          </RequireAuth>
        }
      />
      <Route path="/login" element={<AuthForm mode="login" onSubmit={auth.login} />} />
      <Route path="/signup" element={<AuthForm mode="signup" onSubmit={auth.signup} />} />
    </Routes>
  );
}
