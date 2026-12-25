import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import MapView from '../components/MapView.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { CATEGORY_LABELS, STATUS_LABELS } from '../constants.js';

// Used for all issues, "My reports" and "Assigned to me".
export default function Issues({ title, ownedBy }) {
  const { user } = useAuth();
  const [filters, setFilters] = useState({ status: '', category: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // drops slow responses for filters that have since changed
    const params = new URLSearchParams({ ...filters, page });
    if (ownedBy) params.set(ownedBy, user.id);
    api(`/issues?${params}`)
      .then((res) => !ignore && (setData(res), setError('')))
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [filters, page, ownedBy, user?.id]);

  const changeFilter = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  return (
    <>
      <h1>{title}</h1>
      <div className="row">
        <select name="status" value={filters.status} onChange={changeFilter} aria-label="Status">
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <select name="category" value={filters.category} onChange={changeFilter} aria-label="Category">
          <option value="">All categories</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {error && <p className="error">{error}</p>}
      {!data && !error && <p>Loading…</p>}
      {data && (
        <>
          <MapView issues={data.issues} />
          {data.issues.length === 0 && <p>No issues found.</p>}
          <ul className="list">
            {data.issues.map((issue) => (
              <li key={issue._id} className="card">
                <Link to={`/issues/${issue._id}`}>{issue.title}</Link>
                <StatusBadge status={issue.status} />
                <p className="muted">
                  {CATEGORY_LABELS[issue.category]} · {issue.department} ·{' '}
                  {new Date(issue.createdAt).toLocaleDateString()} · {issue.supporters.length} supporting
                </p>
              </li>
            ))}
          </ul>
          {data.pages > 1 && (
            <div className="row">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page} of {data.pages}</span>
              <button disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
