import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckSquare,
  Eye,
  EyeOff,
  FileEdit,
  Layers,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { getHomeRouteForRole, useAuth } from '../../auth/AuthContext';
import { useToast } from '../../components/common/ToastContext';
import { CONTENT_LIMITS, ROLES } from '../../utils/constants';
import { extractApiError } from '../../utils/errorUtils';

export default function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.AUTHOR);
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
    if (!name.trim()) {
      errors.name = 'Full name is required.';
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < CONTENT_LIMITS.PASSWORD_MIN) {
      errors.password = `Password must be at least ${CONTENT_LIMITS.PASSWORD_MIN} characters.`;
    }
    if (![ROLES.AUTHOR, ROLES.EDITOR].includes(role)) {
      errors.role = 'Please select a valid role.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const session = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });
      toast.success(`Account created! Welcome, ${session.user.name}.`);
      navigate(getHomeRouteForRole(session.user.role), { replace: true });
    } catch (err) {
      setApiError(extractApiError(err, 'Registration failed. Please check your details.'));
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
            Clear separation between content creation and editorial approval.
          </h2>
          <p className="auth-showcase-desc">
            Choose the role that matches your workflow responsibility. Permissions are enforced both
            in the interface and on every Spring Security endpoint.
          </p>

          <div className="auth-workflow-steps">
            <div className="auth-step-item">
              <FileEdit size={18} className="auth-step-icon" />
              <div>
                <div className="auth-step-title">AUTHOR Role</div>
                <div className="auth-step-text">
                  Create drafts, edit unsubmitted drafts, submit for review, and track feedback.
                </div>
              </div>
            </div>

            <div className="auth-step-item">
              <CheckSquare size={18} className="auth-step-icon" />
              <div>
                <div className="auth-step-title">EDITOR Role</div>
                <div className="auth-step-text">
                  Review submitted manuscripts, publish approved pieces, or reject with reasons.
                </div>
              </div>
            </div>

            <div className="auth-step-item">
              <ShieldCheck size={18} className="auth-step-icon" />
              <div>
                <div className="auth-step-title">JWT Bearer Authentication</div>
                <div className="auth-step-text">
                  Stateless signed tokens issued on registration and login with BCrypt hashing.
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
            <h1>Create your account</h1>
            <p>Register as an Author or Editor to begin using the workflow.</p>
          </div>

          {apiError && (
            <div className="alert alert-danger" role="alert">
              <AlertCircle size={17} className="alert-icon" />
              <div className="alert-content">{apiError}</div>
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="register-name" className="form-label">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                className={`input ${fieldErrors.name ? 'has-error' : ''}`}
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: undefined }));
                }}
                disabled={submitting}
              />
              {fieldErrors.name && (
                <div className="field-error">
                  <AlertCircle size={13} />
                  {fieldErrors.name}
                </div>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="register-email" className="form-label">
                Email address
              </label>
              <input
                id="register-email"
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
              <label htmlFor="register-password" className="form-label">
                Password
              </label>
              <div className="input-with-icon">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`input ${fieldErrors.password ? 'has-error' : ''}`}
                  placeholder={`Minimum ${CONTENT_LIMITS.PASSWORD_MIN} characters`}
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
              {fieldErrors.password ? (
                <div className="field-error">
                  <AlertCircle size={13} />
                  {fieldErrors.password}
                </div>
              ) : (
                <span className="field-hint">
                  Must be at least {CONTENT_LIMITS.PASSWORD_MIN} characters.
                </span>
              )}
            </div>

            <div className="form-field">
              <span className="form-label">Account Role</span>
              <div className="role-selector" role="radiogroup" aria-label="Account role">
                <button
                  type="button"
                  role="radio"
                  aria-checked={role === ROLES.AUTHOR}
                  className={`role-option ${role === ROLES.AUTHOR ? 'selected' : ''}`}
                  onClick={() => setRole(ROLES.AUTHOR)}
                  disabled={submitting}
                >
                  <span className="role-option-title">
                    <FileEdit size={14} />
                    Author
                  </span>
                  <span className="role-option-desc">Draft &amp; submit content</span>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={role === ROLES.EDITOR}
                  className={`role-option ${role === ROLES.EDITOR ? 'selected' : ''}`}
                  onClick={() => setRole(ROLES.EDITOR)}
                  disabled={submitting}
                >
                  <span className="role-option-title">
                    <CheckSquare size={14} />
                    Editor
                  </span>
                  <span className="role-option-desc">Review, publish &amp; reject</span>
                </button>
              </div>
              {fieldErrors.role && (
                <div className="field-error">
                  <AlertCircle size={13} />
                  {fieldErrors.role}
                </div>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              {submitting && <Loader2 size={16} className="spin" />}
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div className="auth-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
