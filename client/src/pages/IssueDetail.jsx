import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import MapView from '../components/MapView.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import IssueActions from '../components/IssueActions.jsx';
import { CATEGORY_LABELS, STATUS_LABELS } from '../constants.js';

const REFRESH_MS = 15000;

export default function IssueDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      api(`/issues/${id}`)
        .then((data) => setIssue(data.issue))
        .catch((err) => setError(err.message)),
    [id]
  );

  // Polling keeps the status up to date without needing WebSockets.
  useEffect(() => {
    setIssue(null);
    setError('');
    load();
    const timer = setInterval(load, REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  async function toggleSupport() {
    try {
      await api(`/issues/${id}/support`, { method: 'POST' });
      setError('');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!issue) return <p className={error ? 'error' : ''}>{error || 'Loading…'}</p>;

  const isOpen = !['resolved', 'rejected'].includes(issue.status);
  const canSupport = user?.role === 'citizen' && user.id !== issue.reporter?._id && isOpen;
  const supported = issue.supporters.includes(user?.id);

  return (
    <article>
      <h1>{issue.title}</h1>
      <StatusBadge status={issue.status} />
      <p className="muted">
        {CATEGORY_LABELS[issue.category]} · {issue.department} department · reported by{' '}
        {issue.reporter?.name}
        {issue.officer && ` · officer: ${issue.officer.name}`}
      </p>
      <p>{issue.description}</p>
      {issue.address && <p className="muted">{issue.address}</p>}

      <div className="row">
        <span>{issue.supporters.length} supporting</span>
        {canSupport && (
          <button onClick={toggleSupport}>{supported ? 'Remove my support' : 'I face this too'}</button>
        )}
      </div>
      {error && <p className="error">{error}</p>}

      <div className="row photos">
        {issue.photo && (
          <figure>
            <img src={issue.photo} alt="Reported problem" />
            <figcaption>Reported</figcaption>
          </figure>
        )}
        {issue.afterPhoto && (
          <figure>
            <img src={issue.afterPhoto} alt="After the work" />
            <figcaption>After work</figcaption>
          </figure>
        )}
      </div>

      <IssueActions issue={issue} onChange={setIssue} />

      <MapView issues={[issue]} center={[issue.lat, issue.lng]} />

      <h2>Progress</h2>
      <ol className="timeline">
        {issue.history.map((h) => (
          <li key={h.at}>
            <strong>{STATUS_LABELS[h.status]}</strong> · {new Date(h.at).toLocaleString()}
            {h.by && ` · ${h.by.name}`}
            {h.note && <div className="muted">{h.note}</div>}
          </li>
        ))}
      </ol>
    </article>
  );
}
