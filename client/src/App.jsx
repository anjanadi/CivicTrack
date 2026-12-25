import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Issues from './pages/Issues.jsx';
import IssueDetail from './pages/IssueDetail.jsx';
import Report from './pages/Report.jsx';
import AuthForm from './pages/AuthForm.jsx';
import Dashboard from './pages/Dashboard.jsx';

// Hides a page from people without the right role. The server enforces this too.
function Protected({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (user.role !== role) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { user, loading, logout } = useAuth();
  if (loading) return <p className="page">Loading…</p>;

  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">CivicTrack</Link>
        <nav>
          <NavLink to="/" end>All issues</NavLink>
          {user?.role === 'citizen' && (
            <>
              <NavLink to="/report">Report</NavLink>
              <NavLink to="/mine">My reports</NavLink>
            </>
          )}
          {user?.role === 'officer' && <NavLink to="/assigned">Assigned to me</NavLink>}
          {user?.role === 'admin' && <NavLink to="/dashboard">Dashboard</NavLink>}
          {user ? (
            <button className="link" onClick={logout}>Log out ({user.name})</button>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/register">Sign up</NavLink>
            </>
          )}
        </nav>
      </header>

      <main className="page">
        <Routes>
          <Route path="/" element={<Issues key="all" title="Reported issues" />} />
          <Route
            path="/mine"
            element={
              <Protected role="citizen">
                <Issues key="mine" title="My reports" ownedBy="reporter" />
              </Protected>
            }
          />
          <Route
            path="/assigned"
            element={
              <Protected role="officer">
                <Issues key="assigned" title="Assigned to me" ownedBy="officer" />
              </Protected>
            }
          />
          <Route path="/issues/:id" element={<IssueDetail />} />
          <Route path="/report" element={<Protected role="citizen"><Report /></Protected>} />
          <Route path="/dashboard" element={<Protected role="admin"><Dashboard /></Protected>} />
          <Route path="/login" element={<AuthForm key="login" mode="login" />} />
          <Route path="/register" element={<AuthForm key="register" mode="register" />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
