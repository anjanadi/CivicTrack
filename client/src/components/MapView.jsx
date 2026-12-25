import { CircleMarker, MapContainer, Popup, TileLayer, useMapEvents } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { DEFAULT_CENTER, STATUS_COLORS, STATUS_LABELS } from '../constants.js';

function ClickHandler({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

// Circle markers are used because Leaflet's default icon images break under bundlers.
export default function MapView({ issues = [], center, picked, onPick }) {
  return (
    <MapContainer center={center || DEFAULT_CENTER} zoom={center ? 16 : 13} className="map">
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {onPick && <ClickHandler onPick={onPick} />}
      {picked && <CircleMarker center={[picked.lat, picked.lng]} radius={11} color="#dc2626" />}
      {issues.map((issue) => (
        <CircleMarker
          key={issue._id}
          center={[issue.lat, issue.lng]}
          radius={8}
          color={STATUS_COLORS[issue.status]}
          fillOpacity={0.7}
        >
          <Popup>
            <Link to={`/issues/${issue._id}`}>{issue.title}</Link>
            <br />
            {STATUS_LABELS[issue.status]}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
