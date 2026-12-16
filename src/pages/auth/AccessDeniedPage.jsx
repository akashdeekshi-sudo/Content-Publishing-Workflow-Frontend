import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { getHomeRouteForRole, useAuth } from '../../auth/AuthContext';

export default function AccessDeniedPage({ allowedRoles = [] }) {
  const { user } = useAuth();
  const homeRoute = getHomeRouteForRole(user?.role);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card" style={{ maxWidth: 460, width: '100%' }}>
        <div className="card-body" style={{ textAlign: 'center', padding: '36px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 12,
              backgroundColor: 'var(--color-danger-bg)',
              color: 'var(--color-danger-text)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <ShieldAlert size={24} />
          </div>
          <h1 className="page-title" style={{ fontSize: 20 }}>
            Access Restricted (403)
          </h1>
          <p className="page-subtitle" style={{ marginTop: 0 }}>
            Your current role (<strong>{user?.role || 'Unknown'}</strong>) does not have permission
            to view this page. Required role: <strong>{allowedRoles.join(' or ')}</strong>.
          </p>
          <Link to={homeRoute} className="btn btn-primary" style={{ marginTop: 8 }}>
            <ArrowLeft size={15} />
            Return to my workspace
          </Link>
        </div>
      </div>
    </div>
  );
}
