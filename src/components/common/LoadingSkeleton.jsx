export function StatsSkeleton({ count = 4 }) {
  return (
    <div className="stats-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="stat-card">
          <div className="skeleton" style={{ width: '55%', height: 14 }} />
          <div className="skeleton" style={{ width: '35%', height: 28, marginTop: 6 }} />
          <div className="skeleton" style={{ width: '70%', height: 12 }} />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="card">
      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr 1fr 120px',
              gap: 16,
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div className="skeleton" style={{ width: '65%', height: 15 }} />
              <div className="skeleton" style={{ width: '90%', height: 12 }} />
            </div>
            <div className="skeleton" style={{ width: 84, height: 24, borderRadius: 999 }} />
            <div className="skeleton" style={{ width: 96, height: 14 }} />
            <div className="skeleton" style={{ width: '100%', height: 30 }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="detail-grid">
      <div className="card">
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="skeleton" style={{ width: '70%', height: 26 }} />
          <div className="skeleton" style={{ width: '100%', height: 14 }} />
          <div className="skeleton" style={{ width: '95%', height: 14 }} />
          <div className="skeleton" style={{ width: '88%', height: 14 }} />
          <div className="skeleton" style={{ width: '60%', height: 14 }} />
        </div>
      </div>
      <div className="card">
        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="skeleton" style={{ width: '50%', height: 16 }} />
          <div className="skeleton" style={{ width: '80%', height: 14 }} />
          <div className="skeleton" style={{ width: '75%', height: 14 }} />
          <div className="skeleton" style={{ width: '65%', height: 14 }} />
        </div>
      </div>
    </div>
  );
}
