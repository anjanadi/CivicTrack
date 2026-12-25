import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';

// Controls for the admin (assign, reject) and the assigned officer (update progress).
export default function IssueActions({ issue, onChange }) {
  const { user } = useAuth();
  const [officers, setOfficers] = useState([]);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin';
  const isAssignedOfficer = user?.role === 'officer' && issue.officer?._id === user.id;
  const isOpen = !['resolved', 'rejected'].includes(issue.status);

  useEffect(() => {
    if (!isAdmin) return;
    api('/admin/officers')
      .then((data) => setOfficers(data.officers))
      .catch((err) => setError(err.message));
  }, [isAdmin]);

  if (!isOpen || (!isAdmin && !isAssignedOfficer)) return null;

  async function send(path, body, form) {
    setError('');
    try {
      const data = await api(`/issues/${issue._id}/${path}`, { method: 'PATCH', body });
      form?.reset();
      onChange(data.issue);
    } catch (err) {
      setError(err.message);
    }
  }

  function assign(e) {
    e.preventDefault();
    send('assign', { officerId: new FormData(e.target).get('officerId') }, e.target);
  }

  function reject(e) {
    e.preventDefault();
    send('status', { status: 'rejected', note: new FormData(e.target).get('note') }, e.target);
  }

  function progress(e) {
    e.preventDefault();
    const form = new FormData(e.target);
    form.set('status', issue.status === 'assigned' ? 'in_progress' : 'resolved');
    if (!form.get('afterPhoto')?.size) form.delete('afterPhoto');
    send('status', form, e.target);
  }

  return (
    <section className="card">
      <h2>Actions</h2>
      {isAdmin && (
        <form className="row" onSubmit={assign}>
          <select name="officerId" required aria-label="Officer">
            <option value="">Choose a {issue.department} officer</option>
            {officers
              .filter((o) => o.department === issue.department)
              .map((o) => (
                <option key={o.id} value={o.id}>{o.name}</option>
              ))}
          </select>
          <button>Assign</button>
        </form>
      )}
      {isAdmin && issue.status === 'reported' && (
        <form className="row" onSubmit={reject}>
          <input name="note" required placeholder="Reason for rejecting" maxLength={500} />
          <button className="secondary">Reject</button>
        </form>
      )}
      {['assigned', 'in_progress'].includes(issue.status) && (
        <form className="form" onSubmit={progress}>
          <input name="note" placeholder="Note (optional)" maxLength={500} />
          {issue.status === 'in_progress' && (
            <label>
              Photo of completed work (optional)
              <input type="file" name="afterPhoto" accept="image/jpeg,image/png,image/webp" />
            </label>
          )}
          <button>{issue.status === 'assigned' ? 'Start work' : 'Mark resolved'}</button>
        </form>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
