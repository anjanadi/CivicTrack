import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { CATEGORY_LABELS, DEPARTMENTS, STATUS_LABELS } from '../constants.js';

function Breakdown({ title, data, labels = {} }) {
  const max = Math.max(...Object.values(data), 1);
  return (
    <section className="card">
      <h2>{title}</h2>
      {Object.entries(data).map(([key, count]) => (
        <div className="bar-row" key={key}>
          <span>{labels[key] || key}</span>
          <div className="bar" style={{ width: `${(count / max) * 100}%` }} />
          <span>{count}</span>
        </div>
      ))}
    </section>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [officers, setOfficers] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const [s, o] = await Promise.all([api('/admin/stats'), api('/admin/officers')]);
      setStats(s);
      setOfficers(o.officers);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addOfficer(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    const form = e.target;
    try {
      await api('/admin/officers', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
      form.reset();
      setMessage('Officer added.');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h1>Dashboard</h1>
      {error && <p className="error">{error}</p>}
      {stats && (
        <>
          <p>
            <strong>{stats.total}</strong> issues · <strong>{stats.resolutionRate}%</strong> resolved ·{' '}
            <Link to="/">review and assign issues</Link>
          </p>
          <Breakdown title="By status" data={stats.byStatus} labels={STATUS_LABELS} />
          <Breakdown title="By category" data={stats.byCategory} labels={CATEGORY_LABELS} />
          <Breakdown title="By department" data={stats.byDepartment} />
        </>
      )}

      <h2>Officers</h2>
      <ul>
        {officers.map((o) => (
          <li key={o.id}>{o.name} · {o.department} · {o.email}</li>
        ))}
      </ul>
      <form className="form" onSubmit={addOfficer}>
        <input name="name" placeholder="Name" aria-label="Name" required />
        <input name="email" type="email" placeholder="Email" aria-label="Email" required />
        <input name="password" type="password" placeholder="Temporary password" aria-label="Temporary password" minLength={8} required />
        <select name="department" aria-label="Department" required>
          <option value="">Department</option>
          {DEPARTMENTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <button>Add officer</button>
        {message && <p>{message}</p>}
      </form>
    </>
  );
}
