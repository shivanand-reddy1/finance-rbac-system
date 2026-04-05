import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const MainLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/dashboard" className="brand">
          Finance Console
        </Link>
        <nav className="nav-links">
          <NavLink to="/dashboard">Dashboard</NavLink>
          {(user?.role === "analyst" || user?.role === "admin") && (
            <NavLink to="/records">Records</NavLink>
          )}
          {user?.role === "admin" && <NavLink to="/users">Users</NavLink>}
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <strong>{user?.name || "User"}</strong>
            <p className="muted">Role: {user?.role || "unknown"}</p>
          </div>
          <button type="button" onClick={onLogout}>
            Logout
          </button>
        </header>

        <section className="page-wrap">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default MainLayout;
