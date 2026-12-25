import { STATUS_COLORS, STATUS_LABELS } from '../constants.js';

export default function StatusBadge({ status }) {
  return (
    <span className="badge" style={{ background: STATUS_COLORS[status] }}>
      {STATUS_LABELS[status]}
    </span>
  );
}
