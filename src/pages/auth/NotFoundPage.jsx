import { Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { getHomeRouteForRole, useAuth } from '../../auth/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated, user } = useAuth();
  const target = isAuthenticated ? getHomeRouteForRole(user?.role) : '/login';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="card" style={{ maxWidth: 440, width: '100%' }}>
        <div className="card-body" style={{ textAlign: 'center', padding: '36px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div className="empty-state-icon">
            <FileQuestion size={24} />
          </div>
          <h1 className="page-title" style={{ fontSize: 20 }}>
            Page not found
          </h1>
          <p className="page-subtitle" style={{ marginTop: 0 }}>
            The route you requested does not exist or has moved.
          </p>
          <Link to={target} className="btn btn-primary" style={{ marginTop: 8 }}>
            <ArrowLeft size={15} />
            {isAuthenticated ? 'Back to dashboard' : 'Go to sign in'}
          </Link>
        </div>
      </div>
    </div>
  );
}
