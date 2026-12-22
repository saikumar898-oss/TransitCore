import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BusFront, Eye, EyeOff } from 'lucide-react';
import { Alert } from '../../components/feedback';
import { Button, IconButton, Input } from '../../components/ui';
import { AnimatedGridBeam } from '../../components/visuals';
import { useAuth } from '../../context/AuthContext';
import { isMockApiEnabled } from '../../services/apiClient';
import type { UserRole } from '../../types/auth';

const DEV_ROLE_TARGETS: { role: UserRole; label: string; to: string }[] = [
  { role: 'student', label: 'Student', to: '/student/dashboard' },
  { role: 'driver', label: 'Driver', to: '/driver/dashboard' },
  { role: 'incharge', label: 'Bus Incharge', to: '/incharge/dashboard' },
  { role: 'admin', label: 'Transport Admin', to: '/admin/dashboard' },
];

export const Login: React.FC = () => {
  const [institutionalId, setInstitutionalId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ institutionalId?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showDevMenu, setShowDevMenu] = useState(false);

  const navigate = useNavigate();
  const {
    isAuthenticated,
    portalRedirect,
    authError,
    signIn,
    setDevPreviewRole,
    clearAuthError,
  } = useAuth();

  const canShowDevPreview = import.meta.env.DEV && isMockApiEnabled();

  useEffect(() => {
    if (isAuthenticated && portalRedirect) {
      navigate(portalRedirect, { replace: true });
    }
  }, [isAuthenticated, portalRedirect, navigate]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { institutionalId?: string; password?: string } = {};

    if (!institutionalId.trim()) {
      nextErrors.institutionalId = 'Institutional ID is required.';
    }

    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError(null);
    clearAuthError();

    try {
      const result = await signIn(institutionalId, password);
      setPassword('');
      navigate(result.portalRedirect, { replace: true });
    } catch (err) {
      setPassword('');
      setSubmitError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDevPreviewSelect = (role: UserRole, to: string) => {
    if (!canShowDevPreview) return;
    setDevPreviewRole(role);
    navigate(to);
  };

  const displayedError = submitError ?? authError;

  return (
    <main className="tc-login-page">
      <AnimatedGridBeam />
      <div className="tc-login-content">
        {/* Centered TransitCore Branding */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            marginBottom: '24px',
          }}
        >
          <span
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: 'var(--color-primary-navy)',
              color: 'var(--color-white)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
            aria-hidden="true"
          >
            <BusFront size={20} />
          </span>
          <span
            style={{
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: 'var(--color-primary-navy)',
            }}
          >
            TransitCore
          </span>
        </div>

        {/* White Login Panel */}
        <div
          style={{
            backgroundColor: 'var(--color-white)',
            border: '1px solid var(--color-border-default)',
            borderRadius: '16px',
            boxShadow: 'var(--shadow-sm)',
            padding: '28px',
          }}
        >
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 600,
              color: 'var(--color-text-primary)',
              marginBottom: '20px',
              textAlign: 'center',
            }}
          >
            Welcome back
          </h1>

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            <Input
              label="Institutional ID"
              type="text"
              value={institutionalId}
              onChange={(e) => {
                setInstitutionalId(e.target.value);
                setSubmitError(null);
              }}
              placeholder="Enter your institutional ID"
              error={errors.institutionalId}
              required
              autoComplete="username"
              disabled={submitting}
            />

            <div>
              <div style={{ position: 'relative' }}>
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setSubmitError(null);
                  }}
                  placeholder="Enter your password"
                  error={errors.password}
                  required
                  autoComplete="current-password"
                  disabled={submitting}
                />
                <div style={{ position: 'absolute', right: '4px', top: '28px' }}>
                  <IconButton
                    size="sm"
                    variant="ghost"
                    label={showPassword ? 'Hide password' : 'Show password'}
                    icon={showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    onClick={() => setShowPassword((prev) => !prev)}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
                <Link
                  to="/forgot-password"
                  style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-primary-navy)' }}
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            {displayedError && <Alert variant="danger">{displayedError}</Alert>}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              isLoading={submitting}
              rightIcon={<ArrowRight size={16} />}
            >
              Sign in
            </Button>
          </form>
        </div>

        {/* Footer Links */}
        <div
          style={{
            marginTop: '18px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13.5px',
              fontWeight: 500,
              color: 'var(--color-text-secondary)',
            }}
          >
            <ArrowLeft size={14} />
            <span>Back to home</span>
          </Link>

          {canShowDevPreview && (
            <button
              type="button"
              onClick={() => setShowDevMenu((prev) => !prev)}
              aria-expanded={showDevMenu}
              style={{
                background: 'none',
                border: 0,
                padding: 0,
                fontSize: '12.5px',
                fontWeight: 500,
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Developer Preview
            </button>
          )}
        </div>

        {canShowDevPreview && showDevMenu && (
          <div
            role="region"
            aria-label="Developer Preview role selection"
            style={{
              marginTop: '12px',
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            {DEV_ROLE_TARGETS.map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => handleDevPreviewSelect(item.role, item.to)}
                style={{
                  padding: '5px 10px',
                  fontSize: '12px',
                  fontWeight: 500,
                  borderRadius: '6px',
                  border: '1px solid var(--color-border-default)',
                  backgroundColor: 'var(--color-white)',
                  color: 'var(--color-primary-navy)',
                  cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default Login;
