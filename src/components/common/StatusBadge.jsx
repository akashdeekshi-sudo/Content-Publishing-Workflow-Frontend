import { STATUS_META } from '../../utils/constants';

export default function StatusBadge({ status }) {
  const meta = STATUS_META[status] || {
    label: status || 'Unknown',
    tone: 'neutral',
  };

  return (
    <span className={`badge badge-${meta.tone}`} title={meta.description}>
      <span className="badge-dot" aria-hidden="true" />
      {meta.label}
    </span>
  );
}
