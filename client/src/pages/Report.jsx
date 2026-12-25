import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import MapView from '../components/MapView.jsx';
import { CATEGORY_LABELS } from '../constants.js';

export default function Report() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState(null);
  const [center, setCenter] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Look for similar open issues once both category and location are known.
  useEffect(() => {
    setDuplicates([]);
    if (!category || !location) return;
    let ignore = false;
    const params = new URLSearchParams({ category, ...location });
    api(`/issues/nearby?${params}`)
      .then((data) => !ignore && setDuplicates(data.issues))
      .catch(() => {}); // the check is only a hint, so it must not block reporting
    return () => {
      ignore = true;
    };
  }, [category, location]);

  function useMyLocation() {
    if (!navigator.geolocation) return setError('Your browser cannot share location.');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const point = { lat: coords.latitude, lng: coords.longitude };
        setLocation(point);
        setCenter([point.lat, point.lng]);
      },
      () => setError('Could not get your location. Click on the map instead.')
    );
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!location) return setError('Mark the location on the map.');

    const form = new FormData(e.target);
    form.set('lat', location.lat);
    form.set('lng', location.lng);
    if (!form.get('photo')?.size) form.delete('photo');

    setSaving(true);
    try {
      const { issue } = await api('/issues', { method: 'POST', body: form });
      navigate(`/issues/${issue._id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <>
      <h1>Report an issue</h1>
      <form className="form" onSubmit={submit}>
        <label>
          Category
          <select name="category" required value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Choose one</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          Title
          <input name="title" required minLength={5} maxLength={100} />
        </label>
        <label>
          Description
          <textarea name="description" required minLength={10} maxLength={1000} rows={4} />
        </label>
        <label>
          Landmark or address (optional)
          <input name="address" maxLength={200} />
        </label>
        <label>
          Photo (optional, up to 5 MB)
          <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" />
        </label>

        <p>Click the map to mark the exact spot.</p>
        <button type="button" className="secondary" onClick={useMyLocation}>Use my location</button>
        {/* The key re-creates the map so it jumps to the detected position. */}
        <MapView key={String(center)} center={center} picked={location} onPick={setLocation} />

        {duplicates.length > 0 && (
          <div className="notice">
            <strong>Already reported nearby?</strong> Support an existing report instead of adding a new one.
            <ul>
              {duplicates.map((d) => (
                <li key={d._id}>
                  <Link to={`/issues/${d._id}`}>{d.title}</Link> ({d.distance} m away)
                </li>
              ))}
            </ul>
          </div>
        )}
        {error && <p className="error">{error}</p>}
        <button disabled={saving}>{saving ? 'Submitting…' : 'Submit report'}</button>
      </form>
    </>
  );
}
