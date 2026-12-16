import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileEdit,
  Layers,
  Loader2,
  Lock,
  Send,
} from 'lucide-react';
import { getHomeRouteForRole, useAuth } from '../../auth/AuthContext';
import { useToast } from '../../components/common/ToastContext';
import { extractApiError } from '../../utils/errorUtils';

export default function LoginPage() {
  const { login, isAuthenticated, user, sessionNotice, clearSessionNotice } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user?.role) {
      navigate(getHomeRouteForRole(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const validate = () => {
    const errors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    clearSessionNotice();

    if (!validate()) return;

    setSubmitting(true);
    try {
      const session = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${session.user.name}.`);
      const intendedPath = location.state?.from?.pathname;
      const fallbackPath = getHomeRouteForRole(session.user.role);
      navigate(intendedPath && intendedPath !== '/login' ? intendedPath : fallbackPath, {
        replace: true,
      });
    } catch (err) {
      setApiError(extractApiError(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-showcase" aria-hidden="true">
        <div className="brand-mark">
          <span className="brand-logo">
            <Layers size={16} />
          </span>
          <span>PublishFlow · FSD-28</span>
        </div>

        <div className="auth-showcase-content">
          <h2 className="auth-showcase-title">
            Editorial governance from first draft to immutable publication.
          </h2>
          <p className="auth-showcase-desc">
            A role-based content publishing workflow built on Spring Boot, JWT authentication, and
            MongoDB. Authors draft and submit; editors review, approve, or return with feedback.
          </p>

          <div className="auth-workflow-steps">
            <div className="auth-step-item">
              <FileEdit size={18} className="auth-step-icon" />
              <div>
                <div className="auth-step-title">1. Author Drafts</div>
                <div className="auth-step-text">
                  Create and refine content safely in Draft status before review.
                </div>
              </div>
            </div>

            <div className="auth-step-item">
              <Send size={18} className="auth-step-icon" />
              <div>
                <div className="auth-step-title">2. Editorial Submission</div>
                <div className="auth-step-text">
                  Submit completed articles directly into the editor review queue.
                </div>
              </div>
            </div>

            <div className="auth-step-item">
              <CheckCircle2 size={18} className="auth-step-icon" />
              <div>
                <div className="auth-step-title">3. Publish or Reject</div>
                <div className="auth-step-text">
                  Editors publish approved pieces or return rejections with clear feedback.
                </div>
              </div>
            </div>

            <div className="auth-step-item">
              <Lock size={18} className="auth-step-icon" />
              <div>
                <div className="auth-step-title">4. Published Immutability</div>
                <div className="auth-step-text">
                  Once published, content is locked at both UI and API layers.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12.5, color: '#64748b' }}>
          Content Publishing Workflow System
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Sign in to PublishFlow</h1>
            <p>Enter your account credentials to access your workspace.</p>
          </div>

          {sessionNotice && (
            <div className="alert alert-warning" role="status">
              <AlertCircle size={17} className="alert-icon" />
              <div className="alert-content">{sessionNotice}</div>
            </div>
          )}

          {apiError && (
            <div className="alert alert-danger" role="alert">
              <AlertCircle size={17} className="alert-icon" />
              <div className="alert-content">{apiError}</div>
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="login-email" className="form-label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                className={`input ${fieldErrors.email ? 'has-error' : ''}`}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                disabled={submitting}
              />
              {fieldErrors.email && (
                <div className="field-error">
                  <AlertCircle size={13} />
                  {fieldErrors.email}
                </div>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <div className="input-with-icon">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`input ${fieldErrors.password ? 'has-error' : ''}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                  }}
                  disabled={submitting}
                />
                <button
                  type="button"
                  className="input-icon-action"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <div className="field-error">
                  <AlertCircle size={13} />
                  {fieldErrors.password}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting && <Loader2 size={16} className="spin" />}
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="auth-footer">
            Need an account? <Link to="/register">Create one</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
